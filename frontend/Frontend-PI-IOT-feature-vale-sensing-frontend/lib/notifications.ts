import type { Profile } from "./profile";

/** Notificação DEMONSTRATIVA. Não vem de monitoramento, de servidor nem do navegador: é conteúdo fixo da interface. */
export interface DemoNotification {
  id: string;
  profile: Profile;
  category: string;
  title: string;
  body: string;
  /** Horário relativo FIXO, só para a demonstração (não é um relógio). */
  timeText: string;
  /** Tela relacionada. */
  href: string;
}

export const NOTIFICATIONS_DISCLAIMER =
  process.env.NEXT_PUBLIC_DATA_SOURCE === 'api'
    ? 'Entrega de notificações não integrada. Consulte os alertas do painel para ocorrências registradas.'
    : "Notificações demonstrativas: nada é monitorado em segundo plano nem enviado ao navegador.";

export const NOTIFICATIONS: readonly DemoNotification[] = [
  { id: "n-prod-clima", profile: "produtor", category: "Clima", title: "Condição climática fora da faixa de referência", body: "A temperatura de uma área passou da faixa de referência usada nesta demonstração.", timeText: "há 12 min", href: "/produtor/clima" },
  { id: "n-prod-umidade", profile: "produtor", category: "Clima", title: "Alteração demonstrativa na umidade", body: "A umidade do ar variou em relação ao período anterior (valor simulado).", timeText: "há 1 h", href: "/produtor/clima" },
  { id: "n-prod-colheita", profile: "produtor", category: "Colheita", title: "Acompanhamento da janela de colheita", body: "Veja a janela demonstrativa na tela Colheita. Não é recomendação de colheita.", timeText: "ontem", href: "/produtor/colheita" },

  { id: "n-ana-dados", profile: "analista", category: "Dados", title: "Dados climáticos disponíveis para análise", body: "Novas séries simuladas estão disponíveis no histórico.", timeText: "há 20 min", href: "/analista/historico" },
  { id: "n-ana-qualidade", profile: "analista", category: "Qualidade", title: "Indicador demonstrativo de qualidade", body: "A cobertura simulada dos dados foi atualizada. Confira a tela de qualidade.", timeText: "há 2 h", href: "/analista/qualidade" },
  { id: "n-ana-historico", profile: "analista", category: "Histórico", title: "Atualização do histórico simulado", body: "O histórico simulado recebeu um novo ponto de referência.", timeText: "ontem", href: "/analista/historico" },

  { id: "n-adm-dispositivo", profile: "admin", category: "Dispositivos", title: "Dispositivo demonstrativo sem comunicação", body: "Um dispositivo da lista de demonstração aparece sem comunicação.", timeText: "há 8 min", href: "/admin/dispositivos" },
  { id: "n-adm-relatorio", profile: "admin", category: "Relatórios", title: "Relatório demonstrativo disponível", body: "O relatório simulado de operação está pronto para consulta.", timeText: "há 3 h", href: "/admin/relatorios" },
  { id: "n-adm-usuario", profile: "admin", category: "Usuários", title: "Alteração em registro de usuário de demonstração", body: "Um registro de usuário fictício foi alterado na lista de demonstração.", timeText: "ontem", href: "/admin/usuarios" },
];

export const notificationsFor = (profile: Profile): DemoNotification[] => NOTIFICATIONS.filter((n) => n.profile === profile);
export const categoriesOf = (list: readonly DemoNotification[]): string[] => [...new Set(list.map((n) => n.category))];
