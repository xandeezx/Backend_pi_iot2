/* Visão analítica DEMONSTRATIVA: séries derivadas por fórmula; mercado/logística SIMULADOS (sem fonte real). */
import { buildHistory, type Period, type Variable } from "@/lib/history";
import { isOpen } from "@/lib/alertMachine";
import { freshnessOf } from "@/lib/status";
import {
  CULTURE_LABEL, CULTURES, PERIOD_DAYS, PERIOD_LABEL, type Culture, type DataContext, type Envelope, type PeriodKey, type Series,
} from "../contracts/common";
import type {
  Anomaly, AnalyticsOverview, ComparisonRow, CultureComparison, DataQuality, DemandEntry, HistoricalAnalysis, HistoricalQuery,
  LogisticsRoute, MarketOverview, QualitySource,
} from "../contracts/analytics";
import { respond, MOCK_NOTE } from "../scenario";
import { addDays, addSeconds, dayLabel } from "./clock";
import { dailySeries, currentValue } from "./climateModel";
import { harvestFor } from "./harvest";
import {
  ALERTS_RAW, avg, DEVICES, devicesOf, devicesOfProperty, healthOf, parseSensors, propertiesOf, propertyOfDevice, round1, roleOf,
} from "./fixtures";


const LEGACY_VAR: Record<HistoricalQuery["variable"], Variable> = { temperatura: "Temperatura", "umidade-ar": "Umidade", luminosidade: "Luminosidade" };
const culturesOf = (ctx: DataContext): Culture[] => (ctx.culture ? [ctx.culture] : [...CULTURES]);
const periodOf = (ctx: DataContext): PeriodKey => ctx.period ?? "30d";

export function getAnalyticsOverview(ctx: DataContext): Promise<Envelope<AnalyticsOverview>> {
  const build = (): AnalyticsOverview => {
    const devs = devicesOf(ctx.culture);
    const h = healthOf(devs);
    return {
      deviceCount: devs.length,
      connectivity: { ...h, onlinePercent: h.total ? Math.round((h.online / h.total) * 100) : 0 },
      perProperty: propertiesOf(ctx.culture).map((p) => {
        const field = devicesOfProperty(p).filter((d) => roleOf(d.id) === "campo");
        return { propertyId: p.id, name: p.name, culture: p.culture, devices: p.deviceIds.length, avgTemperature: avg(field.map((d) => d.temp)), avgHumidity: avg(field.map((d) => d.hum)) };
      }),
      perCulture: culturesOf(ctx).map((c) => ({
        culture: c, label: CULTURE_LABEL[c], properties: propertiesOf(c).length, devices: devicesOf(c).length,
        avgTemperature: currentValue("temperatura", c), avgHumidity: currentValue("umidade-ar", c),
      })),
    };
  };
  return respond(ctx, build, () => ({
    deviceCount: 0, connectivity: { total: 0, online: 0, atencao: 0, offline: 0, desatualizados: 0, onlinePercent: 0 }, perProperty: [], perCulture: [],
  }));
}

export function getHistoricalAnalysis(ctx: DataContext, query: HistoricalQuery = { variable: "temperatura" }): Promise<Envelope<HistoricalAnalysis>> {
  const period = periodOf(ctx);
  return respond(ctx, () => {
    const now = ctx.now();
    const cultures = culturesOf(ctx);
    const series = cultures.map((c) => dailySeries(c, query.variable, period, now));
    // Anomalias: eventos do mock (HIST_EVENTS via buildHistory), atribuídos à cultura do dispositivo.
    const events = buildHistory(PERIOD_LABEL[period] as Period, LEGACY_VAR[query.variable], "Todos").events;
    const anomalies: Anomaly[] = events.flatMap((e) => {
      const culture = propertyOfDevice(e.device).culture;
      const s = series.find((x, i) => cultures[i] === culture);
      const p = s?.points[e.idx];
      if (!s || !p) return [];
      return [{ id: `an-${culture}-${query.variable}-${period}-${e.idx}`, culture, seriesId: s.id, index: e.idx, t: p.t, value: p.v, reason: e.label, severity: e.tone === "crit" ? "critico" as const : "informativo" as const }];
    });
    const first = series[0]!;
    const n = first.points.length;
    const xLabels = [first.points[0]!.label, first.points[Math.floor((n - 1) / 2)]!.label, first.points[n - 1]!.label];
    return { period, variable: query.variable, series, anomalies, xLabels };
  }, () => ({ period, variable: query.variable, series: [], anomalies: [], xLabels: [] }));
}

export function getCultureComparison(ctx: DataContext): Promise<Envelope<CultureComparison>> {
  return respond(ctx, () => {
    const now = ctx.now();
    const per = <T,>(f: (c: Culture) => T) => ({ manga: f("manga"), uva: f("uva") });
    const openAlerts = (c: Culture) => ALERTS_RAW.filter((a) => propertyOfDevice(a.device).culture === c && isOpen(a.status)).length;
    const daysToWindow = (c: Culture) => {
      const tl = harvestFor(c, now).timeline;
      return tl.findIndex((d) => d.kind === "janela") - tl.findIndex((d) => d.kind === "hoje");
    };
    const price = (c: Culture) => marketSeries(c, "30d", now).points.slice(-1)[0]!.v;
    const row = (id: string, label: string, unit: string, f: (c: Culture) => number | null, note?: string): ComparisonRow => ({ id, label, unit, ...per(f), ...(note ? { note } : {}) });
    return {
      rows: [
        row("dispositivos", "Dispositivos", "un", (c) => devicesOf(c).length),
        row("temperatura", "Temperatura média atual", "°C", (c) => currentValue("temperatura", c)),
        row("umidade-ar", "Umidade do ar média atual", "%", (c) => currentValue("umidade-ar", c)),
        row("luminosidade", "Luminosidade média atual", "%", (c) => currentValue("luminosidade", c)),
        row("alertas-abertos", "Alertas abertos", "un", openAlerts),
        row("sem-comunicacao", "Pontos de medição sem comunicação", "un", (c) => healthOf(devicesOf(c)).offline),
        row("preco", "Preço (R$/kg, simulado)", "R$/kg", price, "Valor simulado, sem fonte real."),
        row("dias-ate-janela", "Dias até a janela demonstrativa", "dias", daysToWindow, "Janela demonstrativa; não é previsão."),
      ],
      note: "Comparação entre culturas com dados simulados. O filtro de cultura não se aplica a esta tela.",
    };
  }, () => ({ rows: [], note: "Sem dados para comparar." }));
}

/* ---- Mercado e logística (SIMULADOS) ---- */
const PRICE_BASE: Record<Culture, { base: number; amp: number; trend: number; phase: number }> = {
  manga: { base: 6.8, amp: 0.45, trend: 0.3, phase: 0.5 },
  uva: { base: 14.2, amp: 1.1, trend: -0.6, phase: 2.0 },
};
function marketSeries(c: Culture, period: PeriodKey, now: Date): Series {
  const n = PERIOD_DAYS[period];
  const b = PRICE_BASE[c];
  const points = Array.from({ length: n }, (_, i) => {
    const t = addDays(now, -(n - 1 - i));
    const v = b.base + b.amp * Math.sin(i / 6 + b.phase) + (b.trend * i) / n;
    return { t: t.toISOString(), label: dayLabel(t), v: Math.round(v * 100) / 100 };
  });
  const vs = points.map((p) => p.v);
  return {
    id: `preco-${c}-${period}`, label: `Preço ${CULTURE_LABEL[c]} (simulado)`, unit: "R$/kg",
    domain: [Math.floor(Math.min(...vs) * 0.9), Math.ceil(Math.max(...vs) * 1.1)],
    points, derivation: "Derivado por fórmula (dados simulados; sem fonte de mercado real)",
  };
}
const DEMAND: DemandEntry[] = [
  { destination: "Europa", culture: "manga", tons: 420 }, { destination: "América do Norte", culture: "manga", tons: 310 },
  { destination: "Oriente Médio", culture: "manga", tons: 95 }, { destination: "Mercado interno", culture: "manga", tons: 180 },
  { destination: "Europa", culture: "uva", tons: 260 }, { destination: "América do Norte", culture: "uva", tons: 150 },
  { destination: "Oriente Médio", culture: "uva", tons: 40 }, { destination: "Mercado interno", culture: "uva", tons: 210 },
];
const ROUTES: LogisticsRoute[] = [
  { id: "rota-demo-1", label: "Rota Demo 1 (rodoviária até o porto)", transitDays: 2, coldChainOccupancyPct: 78, delayPct: 6 },
  { id: "rota-demo-2", label: "Rota Demo 2 (aérea)", transitDays: 1, coldChainOccupancyPct: 64, delayPct: 3 },
  { id: "rota-demo-3", label: "Rota Demo 3 (marítima)", transitDays: 14, coldChainOccupancyPct: 88, delayPct: 11 },
];

export function getMarketOverview(ctx: DataContext): Promise<Envelope<MarketOverview>> {
  const period = periodOf(ctx);
  const cultures = culturesOf(ctx);
  return respond(ctx, () => {
    const priceSeries = cultures.map((c) => marketSeries(c, period, ctx.now()));
    const prices = priceSeries.map((s, i) => {
      const first = s.points[0]!.v, last = s.points[s.points.length - 1]!.v;
      return { culture: cultures[i]!, pricePerKg: last, changePct: round1(((last - first) / first) * 100) };
    });
    const rs = ROUTES;
    const mean = (f: (r: LogisticsRoute) => number) => Math.round(rs.reduce((s, r) => s + f(r), 0) / rs.length);
    return {
      sourceNote: MOCK_NOTE.toLowerCase(), currency: "BRL" as const, prices, priceSeries,
      demand: DEMAND.filter((d) => cultures.includes(d.culture)),
      logistics: { summary: { transitDays: mean((r) => r.transitDays), coldChainOccupancyPct: mean((r) => r.coldChainOccupancyPct), delayPct: mean((r) => r.delayPct) }, routes: rs },
      period,
    };
  }, () => ({
    sourceNote: MOCK_NOTE.toLowerCase(), currency: "BRL" as const, prices: [], priceSeries: [], demand: [], period,
    logistics: { summary: { transitDays: 0, coldChainOccupancyPct: 0, delayPct: 0 }, routes: [] },
  }));
}

/* ---- Qualidade dos dados ---- */
const COMPLETENESS: Record<string, number> = { "ESP32-001": 99, "ESP32-002": 98, "ESP32-003": 96, "ESP32-004": 62, "ESP32-005": 97, "ESP32-006": 100, "ESP32-007": 81 };
const ABSENT_SOURCES: { id: string; name: string; origin: string }[] = [
  { id: "fonte-sensores", name: "Canal de pontos de medição (ThingSpeak)", origin: "Não integrado nesta fase; os valores vêm do mock" },
  { id: "fonte-mercado", name: "Dados de mercado (fonte real)", origin: "Fonte a definir; os valores exibidos são simulados" },
  { id: "fonte-previsao", name: "Previsão de safra (Data Science)", origin: "Não integrado nesta fase" },
  { id: "fonte-embrapa", name: "Dados externos de clima e satélite", origin: "Não integrado nesta fase" },
];

export function getDataQuality(ctx: DataContext): Promise<Envelope<DataQuality>> {
  const sum = (sources: QualitySource[]): DataQuality => {
    const comps = sources.map((s) => s.completenessPct).filter((x): x is number => x != null);
    return {
      sources,
      summary: {
        available: sources.filter((s) => s.availability === "disponivel").length,
        stale: sources.filter((s) => s.availability === "desatualizada").length,
        absent: sources.filter((s) => s.availability === "ausente").length,
        completenessPct: comps.length ? Math.round(comps.reduce((a, b) => a + b, 0) / comps.length) : null,
      },
    };
  };
  return respond(ctx, () => {
    const now = ctx.now();
    const devs = DEVICES.map((d): QualitySource => {
      const fr = freshnessOf(d.state, d.lastSeenSec);
      return {
        id: d.id, name: `${d.id} · ${d.place}`, kind: "dispositivo",
        availability: fr === "sem-comunicacao" ? "ausente" : fr === "desatualizado" ? "desatualizada" : "disponivel",
        lastUpdate: addSeconds(now, -d.lastSeenSec).toISOString(),
        origin: `Dispositivo simulado (mock) · sensores: ${parseSensors(d.sensors).join(", ")}`,
        completenessPct: COMPLETENESS[d.id] ?? null,
      };
    });
    const fonts = ABSENT_SOURCES.map((s): QualitySource => ({ ...s, kind: "fonte", availability: "ausente", lastUpdate: null, completenessPct: null }));
    return sum([...devs, ...fonts]);
  }, () => sum([]));
}

