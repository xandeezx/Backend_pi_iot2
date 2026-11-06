"use client";
import { useRef, useState, type CSSProperties, type KeyboardEvent, type PointerEvent } from "react";
import { clamp, isNum, isValidDomain, linePath, lonePoints, validCount, xFrac, yFrac } from "@/lib/chart";
import { StateView } from "@/components/status/StateView";
import { Legend, toneVar, type LegendItem, type LegendShape, type Tone } from "@/components/data/Legend";

export interface LineSeries {
  /** identificador estável (usado por `anomalies`) */
  id: string;
  label: string;
  tone: Tone;
  /** valores por ponto; null/NaN/undefined = lacuna (a linha é interrompida) */
  data: (number | null)[];
  /** traço tracejado na série inteira */
  dashed?: boolean;
}
export interface LineAnomaly { seriesId: string; index: number; label: string }
export interface MultiLineChartProps {
  series: LineSeries[];
  /** rótulo de cada ponto (tooltip e leitores de tela); falta de rótulo vira "Ponto N" */
  xLabels: string[];
  /** rótulos do eixo X (poucos, distribuídos igualmente) */
  xTicks?: string[];
  /** [mín, máx] do eixo Y; inválido (não finito, mín > máx) => estado vazio */
  domain: [number, number];
  /** unidade anexada a cada valor (ex.: "°C", "mm") */
  unit: string;
  /** formata o número (sem unidade). Padrão: pt-BR, até 1 casa */
  formatValue?: (v: number) => string;
  yTicks?: { value: number; label: string }[];
  /** faixa de referência (ex.: faixa ideal) */
  band?: [number, number];
  bandLabel?: string;
  /** linha-limite tracejada */
  threshold?: number;
  thresholdLabel?: string;
  /** ocorrências (losango + rótulo acessível) sobre pontos de uma série */
  anomalies?: LineAnomaly[];
  /** a partir deste índice (inclusive) a linha é tracejada e há faixa "projeção demonstrativa" */
  forecastFromIndex?: number;
  height?: "sm" | "md" | "lg";
  ariaLabel: string;
  state?: "default" | "loading" | "empty" | "error";
  onRetry?: () => void;
}

const W = 1000;
const H = 1000;
const NF = new Intl.NumberFormat("pt-BR", { maximumFractionDigits: 1 });
const defaultFormat = (v: number) => NF.format(v);
const MARKERS = ["line", "dot", "square", "triangle", "diamond"] as const;

/** Forma da série: tracejada se `dashed`, senão alterna traço contínuo, pontilhado e marcadores (quadrado, triângulo). */
function shapesFor(series: LineSeries[]): LegendShape[] {
  let k = 0;
  return series.map((s) => (s.dashed ? "dashed" : MARKERS[k++ % MARKERS.length]));
}

/**
 * Gráfico de várias linhas em SVG (sem biblioteca). Lacunas para null/NaN; tooltip por hover/toque/teclado
 * (← → Home End Esc) listando todas as séries do ponto; anomalias com losango e rótulo; projeção demonstrativa;
 * tabela alternativa oculta (.vs-sr). Nunca emite NaN; domínio inválido ou sem dados => estado vazio.
 */
export function MultiLineChart(p: MultiLineChartProps) {
  const { series, xLabels, domain: [min, max], unit, height = "md" } = p;
  const fmt = p.formatValue ?? defaultFormat;
  const n = series.reduce((m, s) => Math.max(m, s.data.length), 0);
  const [hi, setHi] = useState<number | null>(null);
  const plotRef = useRef<HTMLDivElement>(null);

  const vals = series.map((s) => Array.from({ length: n }, (_, i) => (isNum(s.data[i]) ? (s.data[i] as number) : NaN)));
  const hasData = vals.some((v) => validCount(v) > 0);
  const kind = p.state === "loading" || p.state === "error" ? p.state : p.state === "empty" || !hasData || !isValidDomain(min, max) || min > max ? "empty" : null;
  if (kind) {
    return (
      <div className="vs-vchart" data-size={height}>
        <div className="vs-vchart__state" role="group" aria-label={p.ariaLabel}>
          <StateView kind={kind} height={0} action={p.onRetry ? { label: "Tentar novamente", onClick: p.onRetry } : undefined} />
        </div>
      </div>
    );
  }

  const shapes = shapesFor(series);
  const labelAt = (i: number) => xLabels[i] ?? `Ponto ${i + 1}`;
  const fy = (v: number) => yFrac(v, min, max);
  const f0 = p.forecastFromIndex;
  const fc = typeof f0 === "number" && Number.isInteger(f0) && f0 >= 0 && f0 < n ? f0 : null;
  // Sem marcas informadas, mostra mínimo, meio e máximo do domínio para o gráfico ter escala de valores.
  const yTicks = p.yTicks ?? [min, (min + max) / 2, max].map((value) => ({ value, label: fmt(value) }));
  const gridFr = yTicks.map((t) => fy(t.value)).filter((f): f is number => f !== null && f >= 0 && f <= 1);
  const bandY = p.band ? [fy(p.band[1]), fy(p.band[0])] : null;
  const thrY = p.threshold != null ? fy(p.threshold) : null;
  const xPct = (i: number) => xFrac(i, n) * 100;

  const anomalies = (p.anomalies ?? []).flatMap((a) => {
    const si = series.findIndex((s) => s.id === a.seriesId);
    const v = si >= 0 ? vals[si][a.index] : NaN;
    const f = isNum(v) ? fy(v) : null;
    return si >= 0 && f !== null ? [{ ...a, si, f }] : [];
  });

  const idxFromEvent = (e: PointerEvent) => {
    const r = plotRef.current?.getBoundingClientRect();
    const f = r && r.width > 0 ? (e.clientX - r.left) / r.width : 0;
    return clamp(Math.round(f * (n - 1)), 0, n - 1);
  };
  const onMove = (e: PointerEvent) => setHi(idxFromEvent(e));
  const onLeave = (e: PointerEvent) => { if (e.pointerType === "mouse") setHi(null); };
  const onKey = (e: KeyboardEvent) => {
    const cur = hi ?? n - 1;
    if (e.key === "ArrowLeft") { setHi(Math.max(0, cur - 1)); e.preventDefault(); }
    else if (e.key === "ArrowRight") { setHi(Math.min(n - 1, cur + 1)); e.preventDefault(); }
    else if (e.key === "Home") { setHi(0); e.preventDefault(); }
    else if (e.key === "End") { setHi(n - 1); e.preventDefault(); }
    else if (e.key === "Escape") setHi(null);
  };

  const legend: LegendItem[] = [
    ...series.map((s, i) => ({ label: s.label, tone: s.tone, shape: shapes[i] })),
    ...(p.band && p.bandLabel ? [{ label: p.bandLabel, tone: "muted" as Tone, shape: "square" as LegendShape, pattern: "outline" as const }] : []),
    ...(p.threshold != null && p.thresholdLabel ? [{ label: p.thresholdLabel, tone: "crit" as Tone, shape: "dashed" as LegendShape }] : []),
    ...(anomalies.length ? [{ label: "Ocorrência", tone: "crit" as Tone, shape: "diamond" as LegendShape }] : []),
  ];

  const tipItems = hi === null ? [] : series.flatMap((s, i) => (isNum(vals[i][hi]) ? [{ s, i, v: vals[i][hi] }] : []));
  const tipAnoms = hi === null ? [] : anomalies.filter((a) => a.index === hi);

  return (
    <div className="vs-vchart" data-size={height}>
      <div className="vs-vchart__row">
        {yTicks.length > 0 && (
          <div className="vs-vchart__yaxis" aria-hidden="true">
            {yTicks.map((t) => { const f = fy(t.value); return f === null ? null : <span key={t.value} style={{ top: `${f * 100}%` }}>{t.label}</span>; })}
          </div>
        )}
        <div ref={plotRef} className="vs-vchart__plot" role="group" tabIndex={0} aria-label={`${p.ariaLabel}. Use as setas para percorrer os pontos.`}
          onPointerMove={onMove} onPointerDown={onMove} onPointerLeave={onLeave} onKeyDown={onKey} onBlur={() => setHi(null)}>
          <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" aria-hidden="true">
            {bandY && bandY[0] !== null && bandY[1] !== null && <rect x="0" y={bandY[0] * H} width={W} height={Math.max(0, (bandY[1] - bandY[0]) * H)} fill="var(--vs-raised)" />}
            {gridFr.map((f, i) => <line key={i} x1="0" y1={f * H} x2={W} y2={f * H} stroke="var(--vs-divider)" vectorEffect="non-scaling-stroke" />)}
            {fc !== null && <rect x={xFrac(Math.max(fc - 1, 0), n) * W} y="0" width={W - xFrac(Math.max(fc - 1, 0), n) * W} height={H} fill="var(--vs-info)" opacity="0.07" />}
            {thrY !== null && <line x1="0" y1={thrY * H} x2={W} y2={thrY * H} stroke="var(--vs-crit)" strokeWidth="1.4" strokeDasharray="5 5" vectorEffect="non-scaling-stroke" />}
            {series.map((s, si) => {
              const v = vals[si];
              const solid = fc === null ? v : v.map((x, i) => (i < fc ? x : NaN));
              const proj = fc === null ? null : v.map((x, i) => (i >= fc - 1 ? x : NaN));
              const dash = shapes[si] === "dashed" ? "7 5" : shapes[si] === "dot" ? "1 6" : undefined;
              const common = { fill: "none", stroke: toneVar(s.tone), strokeWidth: 2.2, strokeLinejoin: "round" as const, strokeLinecap: (shapes[si] === "dot" ? "round" : "butt") as "round" | "butt", vectorEffect: "non-scaling-stroke" as const };
              const d1 = linePath(solid, W, H, min, max);
              const d2 = proj ? linePath(proj, W, H, min, max) : "";
              return (
                <g key={s.id}>
                  {d1 && <path d={d1} {...common} strokeDasharray={dash} />}
                  {d2 && <path d={d2} {...common} strokeDasharray="7 5" strokeLinecap="butt" />}
                </g>
              );
            })}
            {hi !== null && <line x1={xFrac(hi, n) * W} y1="0" x2={xFrac(hi, n) * W} y2={H} stroke="var(--vs-text-muted)" strokeDasharray="2 3" vectorEffect="non-scaling-stroke" />}
          </svg>

          {fc !== null && <span className="vs-vchart__fc" style={{ left: `${xPct(Math.max(fc - 1, 0))}%` }}>projeção demonstrativa</span>}

          {series.flatMap((s, si) => lonePoints(vals[si]).map((i) => {
            const f = fy(vals[si][i]);
            return f === null ? null : <span key={`${s.id}-lone-${i}`} className="vs-vchart__pt vs-tn" data-tone={s.tone} data-shape="dot" style={{ left: `${xPct(i)}%`, top: `${f * 100}%` }} />;
          }))}

          {series.map((s, si) => {
            const m = shapes[si] === "square" || shapes[si] === "triangle" || shapes[si] === "diamond" ? shapes[si] : "dot";
            const last = vals[si].reduce((a, v, i) => (isNum(v) ? i : a), -1);
            const f = last >= 0 ? fy(vals[si][last]) : null;
            return f === null ? null : <span key={`${s.id}-end`} className="vs-vchart__pt vs-tn" data-tone={s.tone} data-shape={m} style={{ left: `${xPct(last)}%`, top: `${f * 100}%` }} />;
          })}

          {hi !== null && tipItems.map(({ s, i, v }) => {
            const f = fy(v);
            return f === null ? null : <span key={`${s.id}-hov`} className="vs-vchart__pt is-hover vs-tn" data-tone={s.tone} data-shape={shapes[i] === "square" || shapes[i] === "triangle" ? shapes[i] : "dot"} style={{ left: `${xPct(hi)}%`, top: `${f * 100}%` }} />;
          })}

          {anomalies.map((a) => (
            <span key={`${a.seriesId}-${a.index}`} role="img" aria-label={`Ocorrência: ${a.label}`} className="vs-vchart__anom vs-tn" data-tone={series[a.si].tone} style={{ left: `${xPct(a.index)}%`, top: `${a.f * 100}%` }} />
          ))}

          {hi !== null && (
            <div className="vs-vchart__tip" role="status" style={{ "--x": `${xPct(hi)}%` } as CSSProperties}>
              <span className="vs-vchart__tipt">{labelAt(hi)}{fc !== null && hi >= fc ? " · projeção demonstrativa" : ""}</span>
              {tipItems.length === 0 && <span className="vs-vchart__tipv">Sem dados neste ponto</span>}
              {tipItems.map(({ s, i, v }) => (
                <span key={s.id} className="vs-vchart__tipr">
                  <span className="vs-lg__sw vs-tn" data-tone={s.tone} data-shape={shapes[i]} aria-hidden="true" />
                  <span className="vs-vchart__tipl">{s.label}</span>
                  <span className="vs-vchart__tipv">{fmt(v)} {unit}</span>
                </span>
              ))}
              {tipAnoms.map((a) => <span key={a.label} className="vs-vchart__tipa"><span aria-hidden="true">◆ </span>{a.label}</span>)}
            </div>
          )}
        </div>
      </div>
      {p.xTicks && p.xTicks.length > 0 && <div className="vs-vchart__xaxis" aria-hidden="true">{p.xTicks.map((x, i) => <span key={`${x}-${i}`}>{x}</span>)}</div>}
      <Legend items={legend} className="vs-vchart__legend" />
      <table className="vs-sr">
        <caption>{p.ariaLabel} — valores por ponto</caption>
        <thead><tr><th scope="col">Ponto</th>{series.map((s) => <th key={s.id} scope="col">{s.label} ({unit})</th>)}</tr></thead>
        <tbody>
          {Array.from({ length: n }, (_, i) => (
            <tr key={i}>
              <th scope="row">{labelAt(i)}</th>
              {series.map((s, si) => <td key={s.id}>{isNum(vals[si][i]) ? `${fmt(vals[si][i])} ${unit}` : "sem dado"}</td>)}
            </tr>
          ))}
        </tbody>
      </table>
      {anomalies.length > 0 && <ul className="vs-sr" aria-label="Ocorrências">{anomalies.map((a) => <li key={`${a.seriesId}-${a.index}`}>{series[a.si].label}, {labelAt(a.index)}: {a.label}</li>)}</ul>}
    </div>
  );
}
