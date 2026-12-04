/* Formatação pt-BR: "28,4 °C", "67%", "há 6 min" */
export const fmt1 = (v: number) => v.toFixed(1).replace(".", ",");
export const fmtTemp = (v: number | null) => (v == null ? "—" : `${fmt1(v)}\u00A0°C`);
export const fmtPct = (v: number | null) => (v == null ? "—" : `${Math.round(v)}%`);

export function fmtAgo(sec: number): string {
  if (sec < 60) return `há ${sec} s`;
  if (sec < 3600) return `há ${Math.round(sec / 60)} min`;
  return `há ${Math.round(sec / 3600)} h`;
}
