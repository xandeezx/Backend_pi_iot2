/* Adaptadores Series (contrato) -> props dos gráficos compartilhados. Puro. */
import { CULTURE_LABEL, type Anomaly, type Culture, type Series } from "@/lib/data";
import type { LineAnomaly, LineSeries } from "@/components/data/MultiLineChart";
import type { Tone } from "@/components/data/Legend";

export const CULTURE_TONE: Record<Culture, Tone> = { manga: "accent", uva: "info" };
const unionTimes = (series: Series[]) => [...new Set(series.flatMap(s => s.points.map(p => p.t)))].sort();
export const seriesLabels = (series: Series[]) => unionTimes(series).map(t => series.flatMap(s => s.points).find(p => p.t === t)!.label);

export function toLineSeries(series: Series[], cultures: Culture[]): LineSeries[] {
  const times = unionTimes(series);
  return series.map((s, i) => {
    const c = cultures[i] ?? "manga";
    const points = new Map(s.points.map(p => [p.t, p.v]));
    return { id: s.id, label: CULTURE_LABEL[c], tone: CULTURE_TONE[c], data: times.map(t => points.get(t) ?? null) };
  });
}
export const unionDomain = (series: Series[]): [number, number] => {
  const lo = Math.min(...series.map((s) => s.domain[0])), hi = Math.max(...series.map((s) => s.domain[1]));
  return Number.isFinite(lo) && Number.isFinite(hi) ? [lo, hi] : [0, 1];
};
export const toLineAnomalies = (an: Anomaly[]): LineAnomaly[] => an.map((a) => ({ seriesId: a.seriesId, index: a.index, label: `${CULTURE_LABEL[a.culture]}: ${a.reason}` }));
export const hasPoints = (series: Series[]) => series.some((s) => s.points.length > 0);
export function summarize(s: Series): { min: number; mean: number; max: number } | null {
  const v = s.points.map((p) => p.v).filter(Number.isFinite);
  if (!v.length) return null;
  return { min: Math.min(...v), max: Math.max(...v), mean: v.reduce((a, b) => a + b, 0) / v.length };
}
