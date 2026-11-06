import type { ConnectionState, FreshnessKey } from "@/lib/data";

const DT = new Intl.DateTimeFormat("pt-BR", { day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit", timeZone: "America/Sao_Paulo" });
const D = new Intl.DateTimeFormat("pt-BR", { day: "2-digit", month: "short", year: "numeric", timeZone: "America/Sao_Paulo" });
export const fmtDateTime = (iso: string | null | undefined): string => (iso ? DT.format(new Date(iso)) : "—");
export const fmtDate = (iso: string | null | undefined): string => (iso ? D.format(new Date(iso)) : "—");

/** Situação de conexão: rótulo + glifo (forma) + token de cor. A cor nunca é o único canal. */
export const CONNECTION_META: Record<ConnectionState, { label: string; glyph: string; tone: string }> = {
  online: { label: "Online", glyph: "●", tone: "var(--vs-ok)" },
  atencao: { label: "Atenção", glyph: "▲", tone: "var(--vs-warn)" },
  offline: { label: "Sem comunicação", glyph: "■", tone: "var(--vs-crit)" },
};
export const FRESHNESS_LABEL: Record<FreshnessKey, string> = { atualizado: "Atualizado", desatualizado: "Desatualizado", "sem-comunicacao": "Sem comunicação" };
export const PROFILE_LABEL = { produtor: "Produtor", analista: "Analista", administrador: "Administrador" } as const;
export const STATUS_LABEL = { ativo: "Ativo", inativo: "Inativo", pendente: "Pendente" } as const;
export const ROLE_LABEL = { campo: "Campo", packing: "Packing house" } as const;
export const EVENT_KIND_LABEL = { acesso: process.env.NEXT_PUBLIC_DATA_SOURCE === 'api' ? 'Acesso' : 'Acesso (simulado)', dispositivo: "Dispositivo", alerta: "Alerta", sistema: "Sistema", usuario: "Usuário" } as const;
export const SEVERITY_META = {
  info: { label: "Informação", glyph: "●", tone: "var(--vs-info)" },
  atencao: { label: "Atenção", glyph: "▲", tone: "var(--vs-warn)" },
  critico: { label: "Crítico", glyph: "■", tone: "var(--vs-crit)" },
} as const;
