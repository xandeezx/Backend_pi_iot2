import Link from "next/link";
import { StatusPill } from "@/components/status/StatusPill";
import { ReliabilityTag } from "@/components/status/ReliabilityTag";
import { fmtAgo, fmtTemp } from "@/lib/format";
import { freshnessOf } from "@/lib/status";
import type { Device } from "@/lib/types";
import { tempTone } from "./DeviceRow";

/** Card de lista (mobile). */
export function DeviceCard({ d }: { d: Device }) {
  return (
    <li className="vs-devcard">
      <Link href={`/dispositivos/${d.id}`} className="vs-devcard__link" aria-label={`${d.id}, ${d.place}`}>
        <span className="vs-devcard__row"><span className="vs-mono" style={{ fontSize: 12.5 }}>{d.id}</span><StatusPill state={d.state} /></span>
        <span className="vs-devcard__row"><span style={{ fontSize: 11.5, color: "var(--vs-text-3)" }}>{d.place}</span><span className="vs-mono" style={{ fontSize: 11, color: tempTone(d) }}>{fmtTemp(d.temp)}</span></span>
        <ReliabilityTag freshness={freshnessOf(d.state, d.lastSeenSec)} suffix={fmtAgo(d.lastSeenSec)} />
      </Link>
    </li>
  );
}
