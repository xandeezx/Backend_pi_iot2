"use client";
import { PageHeader } from "@/components/shell/PageHeader";
import { StateView } from "@/components/status/StateView";

/** Mensagem única para falha de uma tela inteira (error.tsx). Erro de bloco usa `DATA_ERROR_MESSAGE`. */
export const ROUTE_ERROR_MESSAGE = "Não foi possível carregar esta tela agora. Tente novamente em instantes.";

/**
 * error.tsx de uma rota: cabeçalho + mensagem + "Tentar novamente". Os painéis têm wrappers finos
 * (Produtor, Analista, Administrador) que só escolhem a classe de layout da página.
 */
export function PanelRouteError({ title, subtitle, reset, pageClass = "vs-page", innerClass }: { title: string; subtitle?: string; reset: () => void; pageClass?: string; innerClass?: string }) {
  return (
    <>
      <PageHeader title={title} subtitle={subtitle} />
      <div className={pageClass}>
        <div className={innerClass}>
          <StateView kind="error" message={ROUTE_ERROR_MESSAGE} action={{ label: "Tentar novamente", onClick: reset }} />
        </div>
      </div>
    </>
  );
}
