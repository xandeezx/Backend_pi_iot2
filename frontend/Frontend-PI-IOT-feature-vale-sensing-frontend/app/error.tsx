"use client";
import { PanelRouteError } from "@/components/status/PanelRouteError";

/** Última barreira de erro de rota (telas de operação, login, configurações, perfil e qualquer rota sem error.tsx próprio). */
export default function Error({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return <PanelRouteError title="Algo deu errado" subtitle="Esta tela não pôde ser carregada" reset={reset} />;
}
