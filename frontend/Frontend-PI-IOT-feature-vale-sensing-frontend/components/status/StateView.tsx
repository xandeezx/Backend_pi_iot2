import type { ReactNode } from "react";
import { Button } from "@/components/ui/Button";

/** Mensagem única para falha ao carregar dados (bloco ou tela). */
export const DATA_ERROR_MESSAGE = "Não foi possível carregar os dados agora. Tente novamente em instantes.";

type Kind = "loading" | "empty" | "error" | "offline";
const DEFAULT_MSG: Record<Kind, string> = {
  loading: "Carregando dados…",
  empty: "Nenhum dado disponível para o período",
  error: DATA_ERROR_MESSAGE,
  offline: "Dispositivo sem comunicação",
};

/** Estado de bloco de dado. loading = skeleton com geometria final (nunca spinner de tela cheia). */
export function StateView({ kind, message, action, height = 120, children }: {
  kind: Kind; message?: string; action?: { label: string; onClick: () => void }; height?: number; children?: ReactNode;
}) {
  if (kind === "loading") {
    return <div className="vs-skeleton" style={{ height }} role="status" aria-label="Carregando dados" aria-busy="true" />;
  }
  return (
    <div className="vs-stateview" style={{ minHeight: height }} role={kind === "error" ? "alert" : "status"}>
      <span className="vs-stateview__msg" data-kind={kind}>{message ?? DEFAULT_MSG[kind]}</span>
      {children}
      {kind === "error" && action && <Button variant="secondary" onClick={action.onClick}>{action.label}</Button>}
    </div>
  );
}
