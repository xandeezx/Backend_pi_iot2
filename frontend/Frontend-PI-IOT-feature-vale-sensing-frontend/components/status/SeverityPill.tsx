import { Pill } from "@/components/ui/Pill";
import { TONE_VAR } from "@/lib/status";
import type { AlertRaw } from "@/lib/types";

export function SeverityPill({ alert, className }: { alert: Pick<AlertRaw, "severity" | "tone">; className?: string }) {
  return <Pill tone={TONE_VAR[alert.tone]} className={className}>{alert.severity}</Pill>;
}
