import type { Profile } from "./profile";

/** Chave do ícone (components/shell/icons.tsx). Definida aqui para a configuração não depender de componentes. */
export type NavIconKey =
  | "overview" | "monitor" | "devices" | "history" | "alerts" | "settings" | "profile" | "more"
  | "home" | "weather" | "harvest" | "crops" | "market" | "quality" | "users" | "roles" | "reports";

export interface NavItem {
  /** Identificador estável dentro do grupo; `alerts` marca o item que recebe o badge de alertas não vistos. */
  key: string;
  label: string;
  /** Rótulo curto da barra inferior (mobile). */
  short: string;
  href: string;
  icon: NavIconKey;
  /** `exact`: ativo só na rota exata (home de painel e `/`). `prefix`: a rota ou subrotas. */
  match: "exact" | "prefix";
}

export const PANEL_NAV: Record<Profile, readonly NavItem[]> = {
  produtor: [
    { key: "home", label: "Início", short: "Início", href: "/produtor", icon: "home", match: "exact" },
    { key: "weather", label: "Clima", short: "Clima", href: "/produtor/clima", icon: "weather", match: "prefix" },
    { key: "harvest", label: "Colheita", short: "Colheita", href: "/produtor/colheita", icon: "harvest", match: "prefix" },
    { key: "alerts", label: "Avisos", short: "Avisos", href: "/produtor/alertas", icon: "alerts", match: "prefix" },
  ],
  analista: [
    { key: "home", label: "Visão geral", short: "Visão", href: "/analista", icon: "home", match: "exact" },
    { key: "history", label: "Histórico", short: "Histórico", href: "/analista/historico", icon: "history", match: "prefix" },
    { key: "crops", label: "Manga × Uva", short: "Culturas", href: "/analista/culturas", icon: "crops", match: "prefix" },
    { key: "market", label: "Mercado e logística", short: "Mercado", href: "/analista/mercado", icon: "market", match: "prefix" },
    { key: "quality", label: "Qualidade dos dados", short: "Qualidade", href: "/analista/qualidade", icon: "quality", match: "prefix" },
  ],
  admin: [
    { key: "home", label: "Painel", short: "Painel", href: "/admin", icon: "home", match: "exact" },
    { key: "devices", label: "Dispositivos", short: "Dispositivos", href: "/admin/dispositivos", icon: "devices", match: "prefix" },
    { key: "users", label: "Usuários", short: "Usuários", href: "/admin/usuarios", icon: "users", match: "prefix" },
    { key: "roles", label: "Perfis", short: "Perfis", href: "/admin/perfis", icon: "roles", match: "prefix" },
    { key: "reports", label: "Relatórios", short: "Relatórios", href: "/admin/relatorios", icon: "reports", match: "prefix" },
  ],
};

/** Grupo "Operação": as telas originais, iguais para todos os perfis. */
export const OPERATION_NAV: readonly NavItem[] = [
  { key: "overview", label: "Visão Geral", short: "Visão", href: "/", icon: "overview", match: "exact" },
  { key: "monitor", label: "Monitoramento", short: "Monitor", href: "/monitoramento", icon: "monitor", match: "prefix" },
  { key: "devices", label: "Dispositivos", short: "Dispositivos", href: "/dispositivos", icon: "devices", match: "prefix" },
  { key: "history", label: "Histórico", short: "Histórico", href: "/historico", icon: "history", match: "prefix" },
  { key: "alerts", label: "Alertas", short: "Alertas", href: "/alertas", icon: "alerts", match: "prefix" },
];

export const ALERTS_BADGE_KEY = "alerts";
/** Barra inferior: até 4 itens do perfil + "Mais" = 5 slots. */
export const MOBILE_BAR_MAX = 4;

export function isNavActive(pathname: string, item: Pick<NavItem, "href" | "match">): boolean {
  if (pathname === item.href) return true;
  return item.match === "prefix" && pathname.startsWith(item.href + "/");
}

export interface MobileNav {
  /** Itens da barra (≤ 4); o botão "Mais" é o quinto slot. */
  bar: readonly NavItem[];
  /** Itens do perfil que não couberam na barra. */
  overflow: readonly NavItem[];
  operation: readonly NavItem[];
}

export function getMobileNav(profile: Profile): MobileNav {
  const items = PANEL_NAV[profile];
  return { bar: items.slice(0, MOBILE_BAR_MAX), overflow: items.slice(MOBILE_BAR_MAX), operation: OPERATION_NAV };
}

/** "Mais" fica ativo quando a rota atual não pertence a nenhum item da barra. */
export function isMoreActive(pathname: string, bar: readonly NavItem[]): boolean {
  return !bar.some((i) => isNavActive(pathname, i));
}

/** Rotas de alertas (Operação e Produtor): abrir qualquer uma marca os alertas como vistos. */
export function isAlertsRoute(pathname: string): boolean {
  return [OPERATION_NAV.find((i) => i.key === "alerts")!, PANEL_NAV.produtor.find((i) => i.key === "alerts")!].some((i) => isNavActive(pathname, i));
}

/** Rodapé do menu: preferências e perfil DEMONSTRATIVOS (não há conta real). */
export const FOOTER_NAV: readonly NavItem[] = [
  { key: "settings", label: "Configurações", short: "Config.", href: "/configuracoes", icon: "settings", match: "prefix" },
  { key: "profile", label: "Perfil", short: "Perfil", href: "/perfil", icon: "profile", match: "prefix" },
];

export function isAccountPath(pathname: string): boolean {
  return FOOTER_NAV.some((i) => isNavActive(pathname, i));
}
