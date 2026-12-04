/* Administração DEMONSTRATIVA: usuários, perfis, dispositivos, eventos e relatórios simulados.
   Nomes e e-mails fictícios (domínio reservado .invalid). Perfis NÃO implicam permissões reais. */
import { isOpen } from "@/lib/alertMachine";
import { freshnessOf } from "@/lib/status";
import type { DataContext, Envelope } from "../contracts/common";
import type {
  AdminDevice, AdminDeviceSummary, AdminEvent, AdminOverview, ProfileInfo, Report, ReportCatalogItem, UserRecord,
} from "../contracts/admin";
import { fail, respond } from "../scenario";
import { addDays, addHours, addSeconds, parseMockTime } from "./clock";
import { ALERTS_RAW, connectionOf, DEVICE_DETAILS, DEVICES, healthOf, parseSensors, propertyOfDevice, roleOf } from "./fixtures";

const USERS_SEED: Omit<UserRecord, "createdAt" | "lastAccess">[] = [
  { id: "usr-demo-1", name: "Usuário Demo 1", email: "usuario.demo1@exemplo.invalid", profile: "produtor", status: "ativo" },
  { id: "usr-demo-2", name: "Usuário Demo 2", email: "usuario.demo2@exemplo.invalid", profile: "produtor", status: "ativo" },
  { id: "usr-demo-3", name: "Usuário Demo 3", email: "usuario.demo3@exemplo.invalid", profile: "analista", status: "ativo" },
  { id: "usr-demo-4", name: "Usuário Demo 4", email: "usuario.demo4@exemplo.invalid", profile: "analista", status: "pendente" },
  { id: "usr-demo-5", name: "Usuário Demo 5", email: "usuario.demo5@exemplo.invalid", profile: "administrador", status: "ativo" },
  { id: "usr-demo-6", name: "Usuário Demo 6", email: "usuario.demo6@exemplo.invalid", profile: "produtor", status: "inativo" },
];
const users = (now: Date): UserRecord[] => USERS_SEED.map((u, i) => ({
  ...u, createdAt: addDays(now, -(200 - i * 20)).toISOString(), lastAccess: u.status === "ativo" ? addHours(now, -(i * 7 + 2)).toISOString() : null,
}));

export function listUsers(ctx: DataContext): Promise<Envelope<UserRecord[]>> {
  return respond(ctx, () => users(ctx.now()), () => []);
}

const PROFILES: ProfileInfo[] = [
  { id: "produtor", label: "Produtor", description: "Acompanha propriedade, clima, condições de colheita e alertas da própria operação.", note: "Descrição demonstrativa; permissões reais serão definidas pela Segurança." },
  { id: "analista", label: "Analista", description: "Analisa séries históricas, compara culturas e avalia a qualidade dos dados.", note: "Descrição demonstrativa; o escopo de acesso do analista está em aberto." },
  { id: "administrador", label: "Administrador", description: "Gerencia usuários, dispositivos e relatórios do sistema.", note: "Descrição demonstrativa; não há controle de acesso real nesta fase." },
];
export function getProfiles(ctx: DataContext): Promise<Envelope<ProfileInfo[]>> {
  return respond(ctx, () => PROFILES, () => []);
}

function summaryOf(d: (typeof DEVICES)[number], now: Date): AdminDeviceSummary {
  const p = propertyOfDevice(d.id);
  return {
    id: d.id, place: d.place, propertyId: p.id, propertyName: p.name, culture: p.culture, role: roleOf(d.id),
    connection: connectionOf(d), freshness: freshnessOf(d.state, d.lastSeenSec), lastSeenAt: addSeconds(now, -d.lastSeenSec).toISOString(),
    sensors: parseSensors(d.sensors),
  };
}
export function listAdminDevices(ctx: DataContext): Promise<Envelope<AdminDeviceSummary[]>> {
  return respond(ctx, () => DEVICES.map((d) => summaryOf(d, ctx.now())), () => []);
}
export async function getAdminDevice(ctx: DataContext, id: string): Promise<Envelope<AdminDevice>> {
  const d = DEVICES.find((x) => x.id === id);
  if (!d) return fail<AdminDevice>(ctx, "not-found", `Dispositivo ${id} não encontrado.`);
  const det = DEVICE_DETAILS[id];
  return respond(ctx, () => ({
    ...summaryOf(d, ctx.now()), firmware: det?.firmware ?? "—", rssi: det?.rssi ?? null, uptime: det?.uptime ?? "—", recentEvents: det?.events ?? [],
  }), () => ({ ...summaryOf(d, ctx.now()), firmware: "—", rssi: null, uptime: "—", recentEvents: [] }));
}

function events(now: Date): AdminEvent[] {
  const fromAlerts: AdminEvent[] = ALERTS_RAW.map((a) => ({
    id: `ev-${a.id}`, at: parseMockTime(a.time, now).toISOString(), kind: "alerta",
    severity: a.tone === "down" ? "critico" : a.tone === "warn" ? "atencao" : "info", text: `${a.title} (${a.device})`,
  }));
  const fixed: AdminEvent[] = [
    { id: "ev-acesso-1", at: addHours(now, -1).toISOString(), kind: "acesso", severity: "info", text: "Acesso simulado de Usuário Demo 3 ao painel do Analista" },
    { id: "ev-usuario-1", at: addHours(now, -20).toISOString(), kind: "usuario", severity: "info", text: "Usuário Demo 4 criado com situação pendente (simulado)" },
    { id: "ev-sistema-1", at: addHours(now, -30).toISOString(), kind: "sistema", severity: "info", text: "Rotina diária de calibração concluída (simulado)" },
  ];
  return [...fromAlerts, ...fixed].sort((a, b) => b.at.localeCompare(a.at));
}
export function listEvents(ctx: DataContext): Promise<Envelope<AdminEvent[]>> {
  return respond(ctx, () => events(ctx.now()), () => []);
}

export function getAdminOverview(ctx: DataContext): Promise<Envelope<AdminOverview>> {
  return respond<AdminOverview>(ctx, () => {
    const now = ctx.now();
    const us = users(now);
    const h = healthOf(DEVICES);
    const open = ALERTS_RAW.filter((a) => isOpen(a.status)).length;
    const since = addHours(now, -24).toISOString();
    return {
      userCount: us.length, activeUserCount: us.filter((u) => u.status === "ativo").length, deviceCount: DEVICES.length,
      system: h.offline > 0
        ? { state: "degradado" as const, text: `${h.offline} ${h.offline === 1 ? "dispositivo sem comunicação" : "dispositivos sem comunicação"} (simulado).` }
        : { state: "operacional" as const, text: "Todos os dispositivos com comunicação (simulado)." },
      indicators: [
        { id: "dispositivos-online", label: "Dispositivos online", value: h.online, unit: "un" },
        { id: "dispositivos-offline", label: "Dispositivos sem comunicação", value: h.offline, unit: "un" },
        { id: "alertas-abertos", label: "Alertas abertos", value: open, unit: "un" },
        { id: "eventos-24h", label: "Eventos nas últimas 24 h", value: events(now).filter((e) => e.at >= since).length, unit: "un" },
      ],
    };
  }, () => ({ userCount: 0, activeUserCount: 0, deviceCount: 0, system: { state: "indisponivel" as const, text: "Sem dados." }, indicators: [] }));
}

const CATALOG: ReportCatalogItem[] = [
  { id: "rel-operacao", title: "Relatório de operação", category: "operacao", description: "Situação dos dispositivos, alertas e disponibilidade (simulado).", period: "Últimos 30 dias (simulado)" },
  { id: "rel-qualidade", title: "Relatório de qualidade", category: "qualidade", description: "Execução de testes e qualidade dos dados (simulado).", period: "Última rodada (simulado)" },
  { id: "rel-seguranca", title: "Relatório de segurança", category: "seguranca", description: "Acessos e incidentes (simulado; sem autenticação real).", period: "Últimos 30 dias (simulado)" },
];
export function getReportCatalog(ctx: DataContext): Promise<Envelope<ReportCatalogItem[]>> {
  return respond(ctx, () => CATALOG, () => []);
}

function reportOf(item: ReportCatalogItem, now: Date): Report {
  const h = healthOf(DEVICES);
  const sections: Record<string, Report["sections"]> = {
    "rel-operacao": [
      { heading: "Dispositivos", items: [{ label: "Total", value: String(h.total) }, { label: "Online", value: String(h.online) }, { label: "Sem comunicação", value: String(h.offline) }] },
      { heading: "Alertas", items: [{ label: "Registrados", value: String(ALERTS_RAW.length) }, { label: "Abertos", value: String(ALERTS_RAW.filter((a) => isOpen(a.status)).length) }] },
    ],
    "rel-qualidade": [
      { heading: "Testes automatizados (valores simulados)", items: [{ label: "Executados", value: "120" }, { label: "Aprovados", value: "117" }, { label: "Falhas", value: "3" }] },
      { heading: "Dados", items: [{ label: "Completude média dos dispositivos (simulada)", value: "90%" }] },
    ],
    "rel-seguranca": [
      { heading: "Acessos (valores simulados)", items: [{ label: "Acessos registrados", value: "58" }, { label: "Acessos recusados (simulado; não há controle de acesso real)", value: "4" }] },
      { heading: "Incidentes (valores simulados)", items: [{ label: "Abertos", value: "0" }, { label: "Encerrados", value: "1" }] },
    ],
  };
  return { ...item, generatedAt: now.toISOString(), simulated: true, sections: sections[item.id] ?? [] };
}
export async function getReport(ctx: DataContext, id: string): Promise<Envelope<Report>> {
  const item = CATALOG.find((c) => c.id === id);
  if (!item) return fail<Report>(ctx, "not-found", `Relatório ${id} não encontrado.`);
  return respond(ctx, () => reportOf(item, ctx.now()), () => ({ ...reportOf(item, ctx.now()), sections: [] }));
}
