/* Modelo de séries climáticas do mock: DERIVADO POR FÓRMULA, determinístico (sem Math.random).
   Parte das séries de lib/history.ts (buildHistory) e desloca-as para a média atual dos dispositivos
   da cultura, com uma pequena modulação própria por cultura. NÃO são leituras reais. */
import { buildHistory, type Period, type Variable } from "@/lib/history";
import { PERIOD_DAYS, PERIOD_LABEL, type Culture, type PeriodKey, type Series, type TimePoint } from "../contracts/common";
import type { ClimateVariableId, HistoricalVariable } from "../contracts/climate";
import { addDays, dayLabel } from "./clock";
import { avg, clampN, fieldDevicesOf, luxOf, round1, soilFromDevices } from "./fixtures";

export const DERIVATION = "Valores calculados por fórmula para a demonstração; não são medições reais";
const LEGACY_VAR: Record<HistoricalVariable, Variable> = { temperatura: "Temperatura", "umidade-ar": "Umidade", luminosidade: "Luminosidade" };
export const VARIABLE_LABEL: Record<ClimateVariableId, string> = {
  temperatura: "Temperatura", "umidade-ar": "Umidade do ar", "umidade-solo": "Umidade do solo", luminosidade: "Luminosidade",
};

/** Valor atual (média dos dispositivos de campo da cultura; undefined = todas). */
export function currentValue(variable: ClimateVariableId, culture?: Culture): number | null {
  const devs = fieldDevicesOf(culture);
  switch (variable) {
    case "temperatura": return avg(devs.map((d) => d.temp));
    case "umidade-ar": return avg(devs.map((d) => d.hum));
    case "luminosidade": return luxOf(devs);
    case "umidade-solo": return soilFromDevices(devs);
  }
}

const AMP: Record<Culture | "todas", number> = { manga: 0.5, uva: 0.9, todas: 0.7 };
const PHASE: Record<Culture | "todas", number> = { manga: 0.4, uva: 2.1, todas: 1.2 };

function dailyRaw(period: PeriodKey, variable: HistoricalVariable, previous: boolean) {
  const h = buildHistory(PERIOD_LABEL[period] as Period, LEGACY_VAR[variable], "Todos");
  if (!previous) return { vals: h.vals, domain: h.domain, unit: h.unit };
  // Período anterior: mesma extensão, imediatamente antes. Só existe enquanto couber nos 120 dias do mock.
  const n = PERIOD_DAYS[period];
  const wider = period === "7d" ? "30d" : period === "30d" ? "safra" : null;
  if (!wider) return null;
  const hw = buildHistory(PERIOD_LABEL[wider] as Period, LEGACY_VAR[variable], "Todos");
  return { vals: hw.vals.slice(hw.vals.length - 2 * n, hw.vals.length - n), domain: hw.domain, unit: hw.unit };
}

function build(culture: Culture | undefined, variable: HistoricalVariable, period: PeriodKey, now: Date, previous: boolean): Series | null {
  const raw = dailyRaw(period, variable, previous);
  if (!raw) return null;
  const key = culture ?? "todas";
  const last = dailyRaw(period, variable, false)!.vals.slice(-1)[0];
  const target = currentValue(variable, culture);
  const delta = target == null ? 0 : target - last;
  const [lo, hi] = raw.domain;
  const scale = (hi - lo) * 0.02 * AMP[key];
  const m = (d: number) => scale * Math.sin(-d / 2.7 + PHASE[key]);
  const n = raw.vals.length;
  const points: TimePoint[] = raw.vals.map((v, i) => {
    const d = n - 1 - i + (previous ? n : 0); // dias antes de "hoje"
    const t = addDays(now, -d);
    return { t: t.toISOString(), label: dayLabel(t), v: round1(clampN(v + delta + m(d) - m(0), lo, hi)) };
  });
  const suffix = culture ? ` · ${culture}` : "";
  return {
    id: `${variable}-${key}-${period}${previous ? "-anterior" : ""}`,
    label: `${VARIABLE_LABEL[variable]}${suffix}${previous ? " (período anterior)" : ""}`,
    unit: raw.unit, domain: raw.domain, points, derivation: DERIVATION,
  };
}

export const dailySeries = (culture: Culture | undefined, variable: HistoricalVariable, period: PeriodKey, now: Date) =>
  build(culture, variable, period, now, false)!;
export const previousSeries = (culture: Culture | undefined, variable: HistoricalVariable, period: PeriodKey, now: Date) =>
  build(culture, variable, period, now, true);

/** Série de solo derivada da umidade do ar (fórmula idêntica a fixtures.soilOfDevice). */
export function soilSeries(from: Series | null, id: string, label: string): Series | null {
  if (!from) return null;
  return {
    id, label, unit: "%", domain: [0, 100], derivation: "Derivado por fórmula a partir da umidade do ar (demonstração; não é leitura de um ponto de medição de solo)",
    points: from.points.map((p) => ({ ...p, v: round1(clampN(0.5 * p.v + 12, 0, 100)) })),
  };
}
