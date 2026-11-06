"use client";
import { PanelRouteError } from "@/components/status/PanelRouteError";

/** Conteúdo padrão de error.tsx das rotas do Administrador (falha total da página). */
export function AdminError({ title, reset }: { title: string; reset: () => void }) {
  return <PanelRouteError title={title} reset={reset} pageClass="vs-page vs-adm" innerClass="vs-adm-band" />;
}
