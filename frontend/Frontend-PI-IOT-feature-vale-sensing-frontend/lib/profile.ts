/** Perfil DEMONSTRATIVO: só decide navegação e conteúdo exibido. Não é autenticação nem permissão. */
export type Profile = "produtor" | "analista" | "admin";

export interface ProfileMeta {
  label: string;
  /** Rótulo curto para espaços estreitos (header mobile). */
  short: string;
  description: string;
  home: string;
  /** Título da seção da navegação lateral. */
  panelTitle: string;
}

export const PROFILES: readonly Profile[] = ["produtor", "analista", "admin"];

export const PROFILE_META: Record<Profile, ProfileMeta> = {
  produtor: {
    label: "Produtor",
    short: "Produtor",
    description: "Decisões do dia: clima, colheita e alertas da lavoura.",
    home: "/produtor",
    panelTitle: "Painel do Produtor",
  },
  analista: {
    label: "Analista",
    short: "Analista",
    description: "Séries históricas, culturas, mercado e qualidade dos dados.",
    home: "/analista",
    panelTitle: "Painel do Analista",
  },
  admin: {
    label: "Administrador",
    short: "Admin",
    description: "Dispositivos, usuários, perfis e relatórios do sistema.",
    home: "/admin",
    panelTitle: "Painel do Administrador",
  },
};

export const PROFILE_NOTICE =
  "Perfil demonstrativo: não há login nem permissões reais. Trocar de perfil só muda a navegação e o conteúdo exibido.";

/** Telas de operação anteriores aos painéis (dados de `lib/mock.ts`): `/`, `/monitoramento`, `/dispositivos`, `/historico`, `/alertas`. */
export const OPERATION_NOTICE =
  "Dados demonstrativos · dispositivos, locais e indicadores são simulados e não representam uma operação real";
/** Telas de preferências e perfil demonstrativos (`/configuracoes`, `/perfil`). */
export const ACCOUNT_NOTICE =
  process.env.NEXT_PUBLIC_DATA_SOURCE === 'api' ? 'Conta e permissões verificadas no servidor · aparência salva somente neste navegador' : "Preferências e perfil demonstrativos · sem conta real; nada é enviado nem salvo em servidor";
export function isOperationPath(pathname: string): boolean {
  if (pathname === "/") return true;
  return ["/monitoramento", "/dispositivos", "/historico", "/alertas"].some((r) => pathname === r || pathname.startsWith(r + "/"));
}

export function isProfile(v: unknown): v is Profile {
  return v === "produtor" || v === "analista" || v === "admin";
}

/** `/produtor`, `/analista`, `/admin` e subrotas → perfil; qualquer outra rota → null. */
export function profileFromPathname(pathname: string): Profile | null {
  for (const p of PROFILES) {
    const home = PROFILE_META[p].home;
    if (pathname === home || pathname.startsWith(home + "/")) return p;
  }
  return null;
}
