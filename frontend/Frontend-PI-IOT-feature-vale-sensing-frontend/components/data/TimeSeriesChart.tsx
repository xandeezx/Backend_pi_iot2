"use client";
import { useRef, useState, type CSSProperties, type KeyboardEvent, type PointerEvent } from "react";
import { clamp, isValidDomain, linePath, lonePoints, validCount, xFrac, yFrac } from "@/lib/chart";
import { StateView } from "@/components/status/StateView";

export interface ChartEvent { idx: number; label: string; tone: "crit" | "info" }
export interface TipData { time: string; timeCompact?: string; value: string; context?: string }
export interface Props {
  data: number[];
  domain: [number, number];
  /** altura/estilo responsivo definido em CSS ([data-size]) */
  size: "overview" | "detail" | "history";
  ariaLabel: string;
  yTicks?: { value: number; label: string }[];
  /** fração (0–1, do topo) das gridlines quando não há yTicks */
  grid?: number[];
  xLabels?: string[];
  xLabelsCompact?: string[];
  band?: [number, number];
  threshold?: number;
  exceed?: [number, number][];
  exceedLabel?: string;
  bars?: { lo: number; hi: number; tone: "crit" | "accent" }[];
  events?: ChartEvent[];
  /** fração inferior da altura reservada (a série ocupa o resto) */
  padBottom?: number;
  nowDot?: boolean;
  /** tooltip por ponto; omitir desliga hover de ponto */
  tip?: (i: number) => TipData;
  state?: "default" | "loading" | "empty" | "error";
  onRetry?: () => void;
}

const W = 1000;
const H = 1000;

/** Série temporal SVG responsiva (sem lib): faixa, limite, trechos acima do limite, barras, eventos, tooltip por hover/toque/teclado. */
export function TimeSeriesChart(p: Props) {
  const { data, domain: [min, max], padBottom = 0 } = p;
  const n = data.length;
  const ph = (1 - padBottom) * H;
  const [hi, setHi] = useState<number | null>(null);
  const [hev, setHev] = useState<number | null>(null);
  const plotRef = useRef<HTMLDivElement>(null);

  // série sem nenhum ponto válido (vazia, só NaN/null...) cai no estado vazio já existente
  const kind = p.state === "loading" || p.state === "error" ? p.state : p.state === "empty" || validCount(data) === 0 || !isValidDomain(min, max) ? "empty" : null;
  if (kind) {
    return (
      <div className="vs-chart" data-size={p.size}>
        <div className="vs-chart__state">
          <StateView kind={kind} height={0} action={p.onRetry ? { label: "Tentar novamente", onClick: p.onRetry } : undefined} />
        </div>
      </div>
    );
  }

  const xs = (i: number) => xFrac(i, n) * W;
  // null = valor/domínio inválido: o elemento correspondente simplesmente não é desenhado
  const ys = (v: number) => { const f = yFrac(v, min, max); return f === null ? null : ph * f; };
  const fracY = (v: number) => { const f = yFrac(v, min, max); return f === null ? null : (1 - padBottom) * f; };
  const gridYs = (p.yTicks ? p.yTicks.map((t) => fracY(t.value)) : p.grid ?? []).filter((f): f is number => f !== null && Number.isFinite(f));
  const bandY = p.band ? [ys(p.band[1]), ys(p.band[0])] : null;
  const thrY = p.threshold != null ? ys(p.threshold) : null;
  const lone = lonePoints(data);
  // "agora" só com série de ≥2 pontos: se o último ponto é isolado, o ponto isolado já o representa
  const nowY = p.nowDot && !lone.includes(n - 1) ? fracY(data[n - 1]) : null;
  // ponto sob hover/teclado inválido: sem tooltip, crosshair nem dot
  const hoverY = hi != null ? fracY(data[hi]) : null;

  const idxFromEvent = (e: PointerEvent) => {
    const r = plotRef.current!.getBoundingClientRect();
    const f = r.width > 0 ? (e.clientX - r.left) / r.width : 0;
    return clamp(Math.round(f * (n - 1)), 0, n - 1);
  };
  const onMove = (e: PointerEvent) => { if (p.tip) setHi(idxFromEvent(e)); };
  const onLeave = (e: PointerEvent) => { if (e.pointerType === "mouse") setHi(null); };
  const onKey = (e: KeyboardEvent) => {
    if (!p.tip) return;
    const cur = hi ?? n - 1;
    if (e.key === "ArrowLeft") { setHi(Math.max(0, cur - 1)); e.preventDefault(); }
    else if (e.key === "ArrowRight") { setHi(Math.min(n - 1, cur + 1)); e.preventDefault(); }
    else if (e.key === "Home") { setHi(0); e.preventDefault(); }
    else if (e.key === "End") { setHi(n - 1); e.preventDefault(); }
    else if (e.key === "Escape") setHi(null);
  };

  const tip = hi != null && p.tip && hoverY !== null ? p.tip(hi) : null;
  const barW = Math.max(3, (W / n) * 0.34);

  return (
    <div className="vs-chart" data-size={p.size}>
      <div className="vs-chart__row">
        {p.yTicks && (
          <div className="vs-chart__yaxis" aria-hidden="true">
            {p.yTicks.map((t) => { const f = fracY(t.value); return f === null ? null : <span key={t.value} style={{ top: `${f * 100}%` }}>{t.label}</span>; })}
          </div>
        )}
        <div
          ref={plotRef}
          className="vs-chart__plot"
          role="group"
          aria-label={p.ariaLabel}
          tabIndex={p.tip ? 0 : undefined}
          onPointerMove={onMove}
          onPointerDown={onMove}
          onPointerLeave={onLeave}
          onKeyDown={onKey}
          onBlur={() => setHi(null)}
        >
          <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" aria-hidden="true">
            {bandY && bandY[0] !== null && bandY[1] !== null && <rect x="0" y={bandY[0]} width={W} height={bandY[1] - bandY[0]} fill="var(--vs-raised)" />}
            {gridYs.map((f, i) => <line key={i} x1="0" y1={f * H} x2={W} y2={f * H} stroke="var(--vs-divider)" vectorEffect="non-scaling-stroke" />)}
            {p.exceed?.map(([a, b], i) => <rect key={i} className="vs-chart__exceedrect" x={xs(a)} y="0" width={xs(b) - xs(a)} height={H} fill="var(--vs-crit)" opacity="0.08" />)}
            {p.bars?.map((b, i) => {
              const y1 = ys(b.hi), y2 = ys(b.lo);
              if (y1 === null || y2 === null) return null;
              return <rect key={i} x={clamp(xs(i) - barW / 2, 0, W - barW)} y={y1} width={barW} height={Math.max(2 * (H / 210), y2 - y1)} rx="6" fill={b.tone === "crit" ? "var(--vs-crit)" : "var(--vs-accent)"} opacity="0.28" />;
            })}
            {!p.bars && <path d={linePath(data, W, ph, min, max, true)} fill="var(--vs-accent)" opacity={p.size === "detail" ? 0.12 : 0.1} />}
            {thrY !== null && <line x1="0" y1={thrY} x2={W} y2={thrY} stroke="var(--vs-crit)" strokeWidth="1.4" strokeDasharray="5 5" vectorEffect="non-scaling-stroke" />}
            <path d={linePath(data, W, ph, min, max)} fill="none" stroke="var(--vs-accent)" strokeWidth="2" strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
            {p.events?.map((e) => fracY(data[e.idx]) === null ? null : <line key={e.idx} x1={xs(e.idx)} y1="0" x2={xs(e.idx)} y2={H} stroke={e.tone === "crit" ? "var(--vs-crit)" : "var(--vs-info)"} strokeDasharray="2 4" opacity="0.5" vectorEffect="non-scaling-stroke" />)}
            {hi != null && p.tip && hoverY !== null && <line x1={xs(hi)} y1="0" x2={xs(hi)} y2={H} stroke="var(--vs-text-muted)" strokeDasharray="2 3" vectorEffect="non-scaling-stroke" />}
          </svg>

          {p.exceedLabel && p.exceed?.[0] && <span className="vs-chart__exceed" style={{ left: `${xFrac(p.exceed[0][0], n) * 100}%` }}>{p.exceedLabel}</span>}
          {nowY !== null && <span className="vs-chart__dot is-now" style={{ left: "100%", top: `${nowY * 100}%` }} />}
          {hi != null && p.tip && hoverY !== null && <span className="vs-chart__dot is-hover" style={{ left: `${xFrac(hi, n) * 100}%`, top: `${hoverY * 100}%` }} />}
          {lone.map((i) => { const f = fracY(data[i]); return f === null ? null : <span key={`lone${i}`} className="vs-chart__dot is-now" style={{ left: `${xFrac(i, n) * 100}%`, top: `${f * 100}%` }} />; })}

          {p.events?.map((e) => {
            const fy = fracY(data[e.idx]);
            if (fy === null) return null;
            const left = xFrac(e.idx, n) * 100;
            const top = fy * 100;
            return (
              <button key={e.idx} type="button" className="vs-chart__event" data-tone={e.tone} style={{ left: `${left}%`, top: `${top}%` }}
                aria-label={e.label} onPointerEnter={() => setHev(e.idx)} onPointerLeave={(ev) => ev.pointerType === "mouse" && setHev(null)} onPointerDown={() => setHev(e.idx)} onFocus={() => setHev(e.idx)} onBlur={() => setHev(null)}>
                <span className="vs-chart__event-halo" /><span className="vs-chart__event-core" />
              </button>
            );
          })}
          {p.events?.map((e) => hev === e.idx && (
            <div key={e.idx} className="vs-chart__evtip" role="status" style={{ left: `${clamp(xFrac(e.idx, n) * 100, 12, 88)}%` }}>{e.label}</div>
          ))}

          {tip && hi != null && (
            <div className="vs-tooltip" role="status" style={{ left: `${clamp(xFrac(hi, n) * 100, 15, 85)}%`, "--tip-y": `${hoverY}` } as CSSProperties}>
              <span className="vs-tooltip__time"><span className="vs-d">{tip.time}</span><span className="vs-m">{tip.timeCompact ?? tip.time}</span></span>
              <span className="vs-tooltip__value">{tip.value}</span>
              {tip.context && <span className="vs-tooltip__ctx">{tip.context}</span>}
            </div>
          )}
        </div>
      </div>
      {(p.xLabels || p.xLabelsCompact) && (
        <>
          {p.xLabels && <div className="vs-chart__xaxis is-full" aria-hidden="true">{p.xLabels.map((x) => <span key={x}>{x}</span>)}</div>}
          {p.xLabelsCompact && <div className="vs-chart__xaxis is-compact" aria-hidden="true">{p.xLabelsCompact.map((x) => <span key={x}>{x}</span>)}</div>}
        </>
      )}
    </div>
  );
}
