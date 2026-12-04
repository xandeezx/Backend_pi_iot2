import { FRESHNESS_META } from "@/lib/status";
import type { Freshness } from "@/lib/types";

export function ReliabilityTag({ freshness, suffix, className }: { freshness: Freshness; suffix?: string; className?: string }) {
  const m = FRESHNESS_META[freshness];
  return <span className={`vs-reliab ${className ?? ""}`} style={{ color: m.tone }}>{m.label}{suffix ? ` · ${suffix}` : ""}</span>;
}
