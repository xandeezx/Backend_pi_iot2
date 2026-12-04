import { fmt1 } from "@/lib/format";
import { CULTURE_LABEL, type DataContext, type Envelope, type PeriodKey } from "../contracts/common";
import type { ClimateVariable, ProducerClimate, RecentDay } from "../contracts/climate";
import type { CurrentIndicator, HealthCounts, ProducerHome, PropertySummary } from "../contracts/property";
import { respond } from "../scenario";
import { avg, roleOf, devicesOf, devicesOfProperty, fieldDevicesOf, healthOf, hasSoilSensor, propertiesOf, SOIL_UNAVAILABLE_REASON } from "./fixtures";
import { currentValue, dailySeries, previousSeries, soilSeries, VARIABLE_LABEL } from "./climateModel";

const DISCLAIMER = "Dados simulados para demonstração. Não representam leituras reais.";
const MEASURED = "medido (mock)";
const DERIVED = "derivado por fórmula (demonstração)";
const ZERO: HealthCounts = { total: 0, online: 0, atencao: 0, offline: 0, desatualizados: 0 };

function indicators(ctx: DataContext): CurrentIndicator[] {
  const c = ctx.culture;
  const soil = currentValue("umidade-solo", c);
  const hasSoil = fieldDevicesOf(c).some(hasSoilSensor);
  return [
    { id: "temperatura", label: "Temperatura", value: currentValue("temperatura", c), unit: "°C", derivation: MEASURED },
    { id: "umidade-ar", label: "Umidade do ar", value: currentValue("umidade-ar", c), unit: "%", derivation: MEASURED },
    {
      id: "umidade-solo", label: "Umidade do solo", value: hasSoil ? soil : null, unit: "%", derivation: DERIVED,
      ...(hasSoil && soil != null ? {} : { unavailableReason: SOIL_UNAVAILABLE_REASON }),
    },
    { id: "luminosidade", label: "Luminosidade", value: currentValue("luminosidade", c), unit: "%", derivation: MEASURED },
  ];
}

function summaryOf(culture: string, health: HealthCounts, temp: number | null, hum: number | null) {
  const lines = [
    `${health.online} de ${health.total} pontos de medição com comunicação normal.`,
    ...(health.offline > 0 ? [`${health.offline} ${health.offline === 1 ? "ponto de medição sem comunicação" : "pontos de medição sem comunicação"}.`] : []),
    ...(health.atencao > 0 ? [`${health.atencao} ${health.atencao === 1 ? "ponto de medição em atenção" : "pontos de medição em atenção"}.`] : []),
    ...(temp != null && hum != null ? [`Média atual: ${fmt1(temp)} °C e ${Math.round(hum)}% de umidade do ar (simulado).`] : []),
  ];
  return { headline: `${culture}: situação geral dos pontos de medição (simulada)`, lines };
}

export function propertySummaries(ctx: DataContext): PropertySummary[] {
  return propertiesOf(ctx.culture).map((p) => {
    const devs = devicesOfProperty(p);
    const field = devs.filter((d) => roleOf(d.id) === "campo");
    return {
      id: p.id, name: p.name, culture: p.culture, cultureLabel: CULTURE_LABEL[p.culture],
      places: devs.map((d) => d.place), deviceIds: p.deviceIds, health: healthOf(devs),
      avgTemperature: avg(field.map((d) => d.temp)), avgHumidity: avg(field.map((d) => d.hum)),
    };
  });
}

export function getProducerHome(ctx: DataContext): Promise<Envelope<ProducerHome>> {
  return respond(ctx, () => {
    const devs = devicesOf(ctx.culture);
    const health = healthOf(devs);
    const ind = indicators(ctx);
    const label = ctx.culture ? CULTURE_LABEL[ctx.culture] : "Todas as culturas";
    return {
      culture: ctx.culture ?? null, properties: propertySummaries(ctx), sensorHealth: health, indicators: ind,
      summary: summaryOf(label, health, ind[0]!.value, ind[1]!.value), disclaimer: DISCLAIMER,
    };
  }, () => ({
    culture: ctx.culture ?? null, properties: [], sensorHealth: ZERO,
    indicators: indicators(ctx).map((i) => ({ ...i, value: null, unavailableReason: "Sem dados." })),
    summary: { headline: "Sem dados para exibir", lines: ["Nenhuma propriedade cadastrada para esta seleção."] }, disclaimer: DISCLAIMER,
  }));
}

export function getProducerClimate(ctx: DataContext): Promise<Envelope<ProducerClimate>> {
  const period: PeriodKey = ctx.period ?? "7d";
  const culture = ctx.culture;
  return respond(ctx, () => {
    const now = ctx.now();
    const mk = (id: "temperatura" | "umidade-ar" | "luminosidade"): ClimateVariable => {
      const s = dailySeries(culture, id, period, now);
      const prev = previousSeries(culture, id, period, now);
      return {
        id, label: VARIABLE_LABEL[id], unit: s.unit, domain: s.domain, current: currentValue(id, culture),
        series: s, previousSeries: prev, ...(prev ? {} : { previousNote: "Sem período anterior disponível para esta janela." }),
      };
    };
    const temp = mk("temperatura"), hum = mk("umidade-ar"), lux = mk("luminosidade");
    const hasSoil = fieldDevicesOf(culture).some(hasSoilSensor);
    const soilCur = hasSoil ? currentValue("umidade-solo", culture) : null;
    const soil: ClimateVariable = {
      id: "umidade-solo", label: VARIABLE_LABEL["umidade-solo"], unit: "%", domain: [0, 100], current: soilCur,
      ...(soilCur == null ? { unavailableReason: SOIL_UNAVAILABLE_REASON } : {}),
      series: soilCur == null ? null : soilSeries(hum.series, `umidade-solo-${culture ?? "todas"}-${period}`, "Umidade do solo"),
      previousSeries: soilCur == null ? null : soilSeries(hum.previousSeries, `umidade-solo-${culture ?? "todas"}-${period}-anterior`, "Umidade do solo (período anterior)"),
      ...(soilCur == null || hum.previousSeries ? {} : { previousNote: "Sem período anterior disponível para esta janela." }),
    };
    const t7 = dailySeries(culture, "temperatura", "7d", now), h7 = dailySeries(culture, "umidade-ar", "7d", now), l7 = dailySeries(culture, "luminosidade", "7d", now);
    const recent: RecentDay[] = t7.points.map((p, i) => ({
      t: p.t, label: p.label, temperatura: p.v, umidadeAr: h7.points[i]!.v, luminosidade: l7.points[i]!.v,
    }));
    return { culture: culture ?? null, period, variables: [temp, hum, soil, lux], recent, disclaimer: DISCLAIMER };
  }, () => ({
    culture: culture ?? null, period, recent: [], disclaimer: DISCLAIMER,
    variables: (["temperatura", "umidade-ar", "umidade-solo", "luminosidade"] as const).map((id) => ({
      id, label: VARIABLE_LABEL[id], unit: id === "temperatura" ? "°C" : "%", domain: (id === "temperatura" ? [18, 36] : [0, 100]) as [number, number],
      current: null, unavailableReason: "Sem dados.", series: null, previousSeries: null,
    })),
  }));
}

