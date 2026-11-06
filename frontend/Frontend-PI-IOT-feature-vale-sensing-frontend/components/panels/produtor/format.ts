import type { Envelope, Series } from "@/lib/data";

const NF = new Intl.NumberFormat("pt-BR", { maximumFractionDigits: 1 });
export const fmtNum = (v: number) => NF.format(v);
export const fmtWithUnit = (v: number | null, unit: string) => (v === null ? "—" : unit === "%" ? `${NF.format(Math.round(v))}%` : `${NF.format(v)} ${unit}`);

const DT = new Intl.DateTimeFormat("pt-BR", { timeZone: "America/Sao_Paulo", day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });
export const fmtDateTime = (iso: string) => DT.format(new Date(iso)).replace(".", "");

/** "há 6 h" entre dois instantes ISO (arredonda para horas; abaixo de 1 h usa minutos). */
export function agoText(fromIso: string, toIso: string): string {
  const min = Math.max(0, Math.round((new Date(toIso).getTime() - new Date(fromIso).getTime()) / 60000));
  return min < 60 ? `há ${min} min` : `há ${Math.round(min / 60)} h`;
}
export const isStale = (env: Envelope<unknown>) => env.provenance.status === "stale";
export const staleText = (env: Envelope<unknown>) => `Dados desatualizados: atualizados ${agoText(env.asOf, env.provenance.fetchedAt)}. Podem estar defasados.`;

export function seriesStats(s: Series | null): { avg: number; min: number; max: number; minLabel: string; maxLabel: string } | null {
  if (!s || s.points.length === 0) return null;
  const pts = s.points.filter((p) => Number.isFinite(p.v));
  if (pts.length === 0) return null;
  const lo = pts.reduce((a, b) => (b.v < a.v ? b : a));
  const hi = pts.reduce((a, b) => (b.v > a.v ? b : a));
  return { avg: pts.reduce((a, p) => a + p.v, 0) / pts.length, min: lo.v, max: hi.v, minLabel: lo.label, maxLabel: hi.label };
}

/** Diferença de médias em palavras. `more`/`less` descrevem a variável (ex.: "mais quente"/"mais fria"). */
export function compareText(cur: Series | null, prev: Series | null, more: string, less: string): string {
  const a = seriesStats(cur), b = seriesStats(prev);
  if (!a || !b) return "Sem período anterior para comparar.";
  const d = a.avg - b.avg;
  if (Math.abs(d) < 0.05) return "Parecido com o período anterior.";
  return `${d > 0 ? "▲" : "▼"} ${fmtNum(Math.abs(d))} ${cur?.unit === "%" ? (Math.abs(Math.round(Math.abs(d) * 10) / 10) === 1 ? "ponto" : "pontos") : cur?.unit} ${d > 0 ? more : less} que o período anterior`;
}
