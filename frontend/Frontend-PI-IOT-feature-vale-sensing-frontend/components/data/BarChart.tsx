import type { CSSProperties } from "react";
import { isNum } from "@/lib/chart";
import { StateView } from "@/components/status/StateView";
import { Legend, type LegendItem, type LegendPattern, type Tone } from "@/components/data/Legend";

export interface BarSeries { id: string; label: string; tone: Tone }
export interface BarItem {
  id: string;
  /** categoria (ex.: destino) */
  label: string;
  /** um valor por série; value null/ausente/NaN = "sem dado" */
  values: { seriesId: string; value: number | null }[];
}
export interface BarChartProps {
  items: BarItem[];
  series: BarSeries[];
  unit: string;
  orientation?: "horizontal" | "vertical";
  formatValue?: (v: number) => string;
  ariaLabel: string;
  /** mostra o valor ao lado/acima de cada barra (padrão true). A tabela oculta sempre traz os valores. */
  showValues?: boolean;
  state?: "default" | "loading" | "empty" | "error";
  onRetry?: () => void;
}

const NF = new Intl.NumberFormat("pt-BR", { maximumFractionDigits: 1 });
const PATTERNS: LegendPattern[] = ["solid", "hatch", "outline"];

/**
 * Barras agrupadas (uma barra por série dentro de cada item), em HTML/CSS. Valores ≥ 0 (negativo vira barra
 * mínima, mas o texto mostra o valor). A escala vai de 0 ao maior valor. Ordem de itens/séries = ordem recebida.
 * Cada série tem preenchimento próprio (sólido/hachurado/contorno), além da cor; null mostra "sem dado".
 * O desenho é aria-hidden; leitores de tela usam a tabela `.vs-sr` equivalente. Funciona em Server Components.
 */
export function BarChart({ items, series, unit, orientation = "horizontal", formatValue, ariaLabel, showValues = true, state, onRetry }: BarChartProps) {
  const fmt = formatValue ?? ((v: number) => NF.format(v));
  const valueOf = (it: BarItem, sid: string): number | null => {
    const v = it.values.find((x) => x.seriesId === sid)?.value;
    return isNum(v) ? v : null;
  };
  let top = 0;
  let any = false;
  for (const it of items) for (const s of series) { const v = valueOf(it, s.id); if (v !== null) { any = true; top = Math.max(top, v); } }
  const kind = state === "loading" || state === "error" ? state : state === "empty" || items.length === 0 || series.length === 0 || !any ? "empty" : null;
  if (kind) {
    return <div className="vs-bars" role="group" aria-label={ariaLabel}><StateView kind={kind} height={120} action={onRetry ? { label: "Tentar novamente", onClick: onRetry } : undefined} /></div>;
  }
  const pct = (v: number) => (top > 0 ? Math.max(0, Math.min(100, (v / top) * 100)) : 0);
  const legend: LegendItem[] = series.map((s, i) => ({ label: s.label, tone: s.tone, shape: "square", pattern: PATTERNS[i % PATTERNS.length] }));
  const multi = series.length > 1;

  return (
    <div className="vs-bars" data-orientation={orientation}>
      <div className="vs-bars__plot" aria-hidden="true">
        {items.map((it) => (
          <div key={it.id} className="vs-bars__group">
            <span className="vs-bars__cat">{it.label}</span>
            <div className="vs-bars__set">
              {series.map((s, si) => {
                const v = valueOf(it, s.id);
                return (
                  <div key={s.id} className="vs-bars__row">
                    {multi && <span className="vs-bars__ser">{s.label}</span>}
                    <span className="vs-bars__track">
                      {v !== null && <span className="vs-bars__fill vs-tn" data-tone={s.tone} data-pattern={PATTERNS[si % PATTERNS.length]} style={{ "--p": `${pct(v)}%` } as CSSProperties} />}
                    </span>
                    {(showValues || v === null) && <span className="vs-bars__val">{v === null ? "sem dado" : `${fmt(v)} ${unit}`}</span>}
                  </div>
                );
              })}
            </div>
          </div>
        ))}
      </div>
      <Legend items={legend} />
      <table className="vs-sr">
        <caption>{ariaLabel}</caption>
        <thead><tr><th scope="col">Item</th>{series.map((s) => <th key={s.id} scope="col">{s.label} ({unit})</th>)}</tr></thead>
        <tbody>
          {items.map((it) => (
            <tr key={it.id}>
              <th scope="row">{it.label}</th>
              {series.map((s) => { const v = valueOf(it, s.id); return <td key={s.id}>{v === null ? "sem dado" : `${fmt(v)} ${unit}`}</td>; })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
