"use client";
import { usePathname } from "next/navigation";
import { isAccountPath } from "@/lib/nav";
import { ACCOUNT_NOTICE, OPERATION_NOTICE, PROFILE_META, isOperationPath, profileFromPathname } from "@/lib/profile";

/** Faixa de aviso: nas rotas de painel (perfil demonstrativo) e nas telas de operação antigas (dados simulados). */
export function PanelNotice() {
  const pathname = usePathname();
  const profile = profileFromPathname(pathname);
  if (profile && process.env.NEXT_PUBLIC_DATA_SOURCE === 'api') return <div role="note" className="vs-panel-notice">Dados do backend · fontes e simulações identificadas por consulta · previsões meteorológicas separadas das observações IoT.</div>;
  if (!profile) {
    if (isAccountPath(pathname)) return <div role="note" className="vs-panel-notice">{ACCOUNT_NOTICE}</div>;
    if (!isOperationPath(pathname)) return null;
    return <div role="note" className="vs-panel-notice">{OPERATION_NOTICE}</div>;
  }
  return (
    <div role="note" className="vs-panel-notice">
      Perfil demonstrativo ({PROFILE_META[profile].label}) · dados simulados · sem autenticação real
    </div>
  );
}
