import type { DeviceState, Freshness, SeverityTone } from "./types";

export const STATUS_LABEL: Record<DeviceState, string> = { ok: "Online", warn: "Atenção", down: "Offline" };
/** Cor semântica (token) por tom — usada por pills, pontos e marcadores. */
export const TONE_VAR: Record<DeviceState | SeverityTone, string> = {
  ok: "var(--vs-ok)", warn: "var(--vs-warn)", down: "var(--vs-crit)", info: "var(--vs-info)",
};

export function freshnessOf(state: DeviceState, lastSeenSec: number): Freshness {
  if (state === "down") return "sem-comunicacao";
  if (lastSeenSec >= 3600) return "desatualizado";
  return "atualizado";
}
export const FRESHNESS_META: Record<Freshness, { label: string; tone: string }> = {
  atualizado: { label: "Atualizado", tone: "var(--vs-ok)" },
  desatualizado: { label: "Desatualizado", tone: "var(--vs-warn)" },
  "sem-comunicacao": { label: "Sem comunicação", tone: "var(--vs-crit)" },
};
