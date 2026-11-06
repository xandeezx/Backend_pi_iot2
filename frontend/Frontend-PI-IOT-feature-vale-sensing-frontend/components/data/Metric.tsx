import Link from "next/link";
import type { ReactNode } from "react";
import { cx } from "@/lib/cx";

export type MetricState = "default" | "loading" | "stale" | "no-data";

/** Indicador: label + delta, valor mono, viz (sparkline | composition) e caption/link de origem. */
export function Metric({ label, shortLabel, value, delta, tone, viz, caption, href, state = "default", staleLabel }: {
  label: string; shortLabel?: string; value: string; delta?: string; tone: string; viz?: ReactNode; caption?: string; href?: string; state?: MetricState; staleLabel?: string;
}) {
  if (state === "loading") {
    return (
      <div className="vs-metric" aria-busy="true">
        <div className="vs-metric__head"><span className="vs-metric__label vs-skeleton" style={{ width: 90, height: 10 }} /></div>
        <span className="vs-skeleton vs-metric__skvalue" />
        <span className="vs-skeleton vs-spark" />
      </div>
    );
  }
  const stale = state === "stale";
  return (
    <div className="vs-metric">
      <div className="vs-metric__head">
        <span className="vs-metric__label"><span className="vs-metric__long">{label}</span><span className="vs-metric__short">{shortLabel ?? label}</span></span>
        {delta && <span className="vs-metric__delta">{delta}</span>}
      </div>
      <span className="vs-metric__value" style={{ color: stale || state === "no-data" ? "var(--vs-text-3)" : tone }}>{state === "no-data" ? "—" : value}</span>
      {viz}
      {stale && staleLabel && <span className="vs-metric__caption" style={{ color: "var(--vs-warn)" }}>{staleLabel}</span>}
      {caption && !stale && (href
        ? <Link href={href} className={cx("vs-metric__caption", "vs-metric__link")}>{caption} →</Link>
        : <span className="vs-metric__caption">{caption}</span>)}
    </div>
  );
}
