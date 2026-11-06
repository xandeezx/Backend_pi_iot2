import { cx } from "@/lib/cx";

/** Tons semânticos disponíveis para séries/legendas (todos mapeados para tokens --vs-*). */
export type Tone = "accent" | "info" | "warn" | "ok" | "crit" | "muted";
/** Forma do marcador: nunca dependa só da cor. line = traço contínuo; dashed = tracejado; dot = pontilhado. */
export type LegendShape = "line" | "dashed" | "dot" | "diamond" | "square" | "triangle";
/** Preenchimento alternativo para shape="square" (barras): sólido, hachurado ou só contorno. */
export type LegendPattern = "solid" | "hatch" | "outline";

export interface LegendItem {
  label: string;
  tone: Tone;
  shape: LegendShape;
  /** só para square (barras agrupadas); padrão "solid" */
  pattern?: LegendPattern;
  /** texto/ícone curto (ex.: "✓") que substitui o desenho da forma */
  glyph?: string;
}

/** Variável CSS do token de cor de um tom (para usar em SVG/estilos inline). */
export const toneVar = (t: Tone): string => (t === "muted" ? "var(--vs-text-muted)" : `var(--vs-${t})`);

/**
 * Legenda compartilhada. Lista semântica; o marcador é decorativo (aria-hidden) e o rótulo é texto.
 * Combine sempre forma + rótulo: a cor sozinha não identifica a série.
 */
export function Legend({ items, label = "Legenda", className }: { items: LegendItem[]; label?: string; className?: string }) {
  if (items.length === 0) return null;
  return (
    <ul className={cx("vs-lg", className)} aria-label={label}>
      {items.map((it, i) => (
        <li key={`${it.label}-${i}`} className="vs-lg__item">
          <span className="vs-lg__sw vs-tn" data-tone={it.tone} data-shape={it.glyph ? "glyph" : it.shape} data-pattern={it.shape === "square" ? it.pattern ?? "solid" : undefined} aria-hidden="true">{it.glyph}</span>
          <span>{it.label}</span>
        </li>
      ))}
    </ul>
  );
}
