import { Pill } from "@/components/ui/Pill";
import type { Severity } from "@/lib/types";

const META: Record<Severity, { tone: string; glyph: string }> = {
  "Crítico": { tone: "var(--vs-crit)", glyph: "■" },
  "Atenção": { tone: "var(--vs-warn)", glyph: "▲" },
  "Informativo": { tone: "var(--vs-info)", glyph: "●" },
};
/** Severidade com forma + texto (nunca só cor). */
export function SeverityBadge({ severity }: { severity: Severity }) {
  const m = META[severity];
  return <Pill tone={m.tone}><span aria-hidden="true">{m.glyph}</span> {severity}</Pill>;
}
