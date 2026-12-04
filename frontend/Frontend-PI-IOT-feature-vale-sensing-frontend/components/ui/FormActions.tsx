import type { ReactNode } from "react";

/** Barra de ações de formulário (botões alinhados à direita; empilhados e com alvo ≥44px no mobile). */
export function FormActions({ children }: { children: ReactNode }) {
  return <div className="vs-fa">{children}</div>;
}
