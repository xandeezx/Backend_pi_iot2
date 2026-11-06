import type { CSSProperties } from "react";

export interface Segment { value: number; tone: string; shape: "dot" | "tri" | "sq"; label?: string }

/** Barra 100% segmentada; legenda por forma + número (não depende de cor). */
export function CompositionBar({ segments, loading }: { segments: Segment[]; loading?: boolean }) {
  if (loading) return <div className="vs-comp"><div className="vs-comp__bar vs-skeleton" /></div>;
  const vis = segments.filter((s) => s.value > 0);
  return (
    <div className="vs-comp">
      <div className="vs-comp__bar" role="img" aria-label={segments.map((s) => `${s.value} ${s.label ?? ""}`).join(", ")}>
        {vis.map((s, i) => (
          <span key={i} className="vs-comp__seg" style={{ flex: s.value, background: s.tone, borderRadius: `${i === 0 ? 2 : 0}px ${i === vis.length - 1 ? 2 : 0}px ${i === vis.length - 1 ? 2 : 0}px ${i === 0 ? 2 : 0}px`, minWidth: s.value > 0 && vis.length > 1 ? 6 : undefined } as CSSProperties} />
        ))}
      </div>
      <div className="vs-comp__legend">
        {segments.map((s, i) => (
          <span key={i}><span className={`vs-shape vs-shape--${s.shape}`} style={{ background: s.tone }} aria-hidden="true" />{s.value}<span className="vs-sr"> {s.label}</span></span>
        ))}
      </div>
    </div>
  );
}
