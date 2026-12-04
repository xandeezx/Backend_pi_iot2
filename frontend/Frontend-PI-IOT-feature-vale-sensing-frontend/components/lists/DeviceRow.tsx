import Link from "next/link";
import { StatusPill } from "@/components/status/StatusPill";
import { ReliabilityTag } from "@/components/status/ReliabilityTag";
import { fmtAgo, fmtTemp } from "@/lib/format";
import { freshnessOf } from "@/lib/status";
import type { Device } from "@/lib/types";

export function tempTone(d: Device) {
  if (d.state === "warn") return "var(--vs-crit)";
  if (d.state === "down" || freshnessOf(d.state, d.lastSeenSec) === "desatualizado") return d.state === "down" ? "var(--vs-text-muted)" : "var(--vs-text-3)";
  return "var(--vs-text)";
}

/** Linha da tabela (desktop/tablet). */
export function DeviceRow({ d }: { d: Device }) {
  return (
    <div className="vs-devrow vs-devgrid" role="row">
      <span className="vs-devrow__id" role="cell">
        <Link href={`/dispositivos/${d.id}`} className="vs-devrow__idlink">{d.id}</Link>
        <span className="vs-devrow__model">ESP32-WROOM-32</span>
      </span>
      <span className="vs-devrow__place" role="cell">
        <span>{d.place}</span>
        <Link href={`/monitoramento?device=${d.id}`} className="vs-link-sm">Ver no mapa →</Link>
      </span>
      <span role="cell"><StatusPill state={d.state} /></span>
      <span role="cell" className="vs-mono" style={{ fontSize: 12.5, color: tempTone(d) }}>{fmtTemp(d.temp)}</span>
      <span className="vs-devrow__seen" role="cell">
        <span className="vs-mono" style={{ fontSize: 11.5, color: "var(--vs-text-3)" }}>{fmtAgo(d.lastSeenSec)}</span>
        <ReliabilityTag freshness={freshnessOf(d.state, d.lastSeenSec)} />
      </span>
      <span role="cell" style={{ fontSize: 11.5, color: "var(--vs-text-3)" }}>{d.sensors}</span>
    </div>
  );
}
