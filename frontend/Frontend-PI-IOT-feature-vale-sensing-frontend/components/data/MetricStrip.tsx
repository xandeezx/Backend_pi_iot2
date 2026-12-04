import type { CSSProperties, ReactNode } from "react";

/**
 * Faixa de métricas com número de colunas variável (2–5). Acomoda `Metric` existentes como filhos
 * (bordas verticais no desktop; grade de 2 colunas com divisórias no mobile). Use ≤ `columns` filhos por faixa.
 */
export function MetricStrip({ children, columns = 4 }: { children: ReactNode; columns?: 2 | 3 | 4 | 5 }) {
  return <div className="vs-mstrip" style={{ "--cols": columns } as CSSProperties}>{children}</div>;
}
