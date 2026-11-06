import { describe, expect, it } from "vitest";
import { ALERTS_RAW, DEVICES, HIST_EVENTS } from "@/lib/mock";
import * as data from "../index";
import { makeContext } from "../context";
import type { DataContext, Envelope, Scenario } from "../contracts/common";
import { MOCK_NOW } from "./clock";
import { soilFromDevices, devicesOf, PROPERTY_DEFS, parseSensors } from "./fixtures";

const ctx = (p: Partial<DataContext> = {}) => makeContext({ loadingDelayMs: 0, ...p });
const call: Record<string, (c: DataContext) => Promise<Envelope<unknown>>> = {
  getProducerHome: data.getProducerHome, getProducerClimate: data.getProducerClimate, getHarvestOutlook: data.getHarvestOutlook,
  getProducerAlerts: data.getProducerAlerts, getAnalyticsOverview: data.getAnalyticsOverview, getHistoricalAnalysis: (c) => data.getHistoricalAnalysis(c),
  getCultureComparison: data.getCultureComparison, getMarketOverview: data.getMarketOverview, getDataQuality: data.getDataQuality,
  getAdminOverview: data.getAdminOverview, listAdminDevices: data.listAdminDevices, getAdminDevice: (c) => data.getAdminDevice(c, "ESP32-003"),
  listUsers: data.listUsers, getProfiles: data.getProfiles, listEvents: data.listEvents, getReportCatalog: data.getReportCatalog,
  getReport: (c) => data.getReport(c, "rel-operacao"),
};
const names = Object.keys(call);
const scenarios: Scenario[] = ["ok", "loading", "error", "empty", "stale"];
const bad = /NaN|undefined|Infinity/;
/** JSON.stringify transforma NaN em null e omite undefined; por isso a varredura é recursiva. */
function scan(v: unknown, path = "$"): string[] {
  if (v === undefined) return [`${path} undefined`];
  if (typeof v === "number") return Number.isFinite(v) ? [] : [`${path} não finito`];
  if (Array.isArray(v)) return v.flatMap((x, i) => scan(x, `${path}[${i}]`));
  if (v && typeof v === "object") return Object.entries(v).flatMap(([k, x]) => scan(x, `${path}.${k}`));
  return [];
}

describe.each(names)("%s", (name) => {
  it("ok: envelope demo/mock, sem NaN/undefined", async () => {
    const e = await call[name]!(ctx());
    expect(e.provenance).toMatchObject({ source: "mock", status: "demo", note: "Dados simulados" });
    expect(e.data).not.toBeNull();
    expect(JSON.stringify(e)).not.toMatch(bad);
    expect(scan(e)).toEqual([]);
    expect(Number.isNaN(Date.parse(e.asOf))).toBe(false);
  });
  it("determinístico", async () => {
    expect(JSON.stringify(await call[name]!(ctx()))).toBe(JSON.stringify(await call[name]!(ctx())));
  });
  it.each(scenarios.filter((s) => s !== "ok"))("cenário %s", async (scenario) => {
    const e = await call[name]!(ctx({ scenario }));
    if (scenario === "error") { expect(e.data).toBeNull(); expect(e.error?.retryable).toBe(true); expect(e.provenance.status).toBe("indisponivel"); }
    if (scenario === "stale") { expect(e.provenance.status).toBe("stale"); expect(e.data).not.toBeNull(); expect(e.asOf < e.provenance.fetchedAt).toBe(true); }
    if (scenario === "empty") { expect(e.data).not.toBeNull(); expect(e.error).toBeUndefined(); expect(JSON.stringify(e)).not.toMatch(bad); expect(scan(e)).toEqual([]); }
    if (scenario === "loading") { expect(e.provenance.status).toBe("demo"); expect(e.data).not.toBeNull(); }
  });
});

describe("consistência com lib/mock.ts", () => {
  it("dispositivos e alertas iguais às telas atuais; soma por propriedade = total", async () => {
    const a = (await data.getAnalyticsOverview(ctx())).data!;
    expect(a.deviceCount).toBe(DEVICES.length);
    expect(a.perProperty.reduce((s, p) => s + p.devices, 0)).toBe(DEVICES.length);
    expect(a.perCulture.reduce((s, c) => s + c.devices, 0)).toBe(DEVICES.length);
    expect(new Set(PROPERTY_DEFS.flatMap((p) => p.deviceIds)).size).toBe(DEVICES.length);
    expect((await data.listAdminDevices(ctx())).data).toHaveLength(DEVICES.length);
    expect((await data.getProducerAlerts(ctx())).data!.alerts).toHaveLength(ALERTS_RAW.length);
    const home = (await data.getProducerHome(ctx())).data!;
    expect(home.sensorHealth.total).toBe(DEVICES.length);
    expect(home.sensorHealth.online + home.sensorHealth.atencao + home.sensorHealth.offline).toBe(DEVICES.length);
  });
  it("filtro de cultura particiona dispositivos e alertas", async () => {
    const m = (await data.getProducerAlerts(ctx({ culture: "manga" }))).data!;
    const u = (await data.getProducerAlerts(ctx({ culture: "uva" }))).data!;
    expect(m.alerts.length + u.alerts.length).toBe(ALERTS_RAW.length);
    expect(m.alerts.every((x) => x.culture === "manga")).toBe(true);
    const hm = (await data.getProducerHome(ctx({ culture: "manga" }))).data!;
    const hu = (await data.getProducerHome(ctx({ culture: "uva" }))).data!;
    expect(hm.sensorHealth.total + hu.sensorHealth.total).toBe(DEVICES.length);
  });
  it("relógio fixo: asOf = MOCK_NOW", async () => {
    expect((await data.getProducerHome(ctx())).asOf).toBe(new Date(MOCK_NOW).toISOString());
  });
});

describe("culturas diferem de forma identificável", () => {
  it("indicadores, série e janela de colheita", async () => {
    const hm = (await data.getProducerHome(ctx({ culture: "manga" }))).data!;
    const hu = (await data.getProducerHome(ctx({ culture: "uva" }))).data!;
    expect(hm.indicators[0]!.value).not.toBe(hu.indicators[0]!.value);
    const cm = (await data.getProducerClimate(ctx({ culture: "manga", period: "30d" }))).data!;
    const cu = (await data.getProducerClimate(ctx({ culture: "uva", period: "30d" }))).data!;
    expect(cm.variables[0]!.series!.points.map((p) => p.v)).not.toEqual(cu.variables[0]!.series!.points.map((p) => p.v));
    const hv = (await data.getHarvestOutlook(ctx())).data!.outlooks;
    expect(hv.map((o) => o.culture)).toEqual(["manga", "uva"]);
    expect(hv[0]!.window.start).not.toBe(hv[1]!.window.start);
    const cmp = (await data.getCultureComparison(ctx())).data!.rows;
    expect(cmp.find((r) => r.id === "temperatura")!.manga).not.toBe(cmp.find((r) => r.id === "temperatura")!.uva);
  });
});

describe("clima do produtor", () => {
  it("último ponto da série = valor atual; período anterior alinhado; safra sem anterior", async () => {
    const c = (await data.getProducerClimate(ctx({ culture: "uva", period: "7d" }))).data!;
    const t = c.variables.find((v) => v.id === "temperatura")!;
    expect(t.series!.points).toHaveLength(7);
    expect(t.previousSeries!.points).toHaveLength(7);
    expect(t.series!.points.at(-1)!.v).toBeCloseTo(t.current!, 1);
    expect(c.recent).toHaveLength(7);
    const s = (await data.getProducerClimate(ctx({ period: "safra" }))).data!;
    expect(s.variables[0]!.series!.points).toHaveLength(120);
    expect(s.variables[0]!.previousSeries).toBeNull();
    expect(s.variables[0]!.previousNote).toBeTruthy();
  });
  it("umidade do solo: valor quando há sensor Solo; null com motivo quando não há", async () => {
    const c = (await data.getProducerClimate(ctx())).data!;
    const soil = c.variables.find((v) => v.id === "umidade-solo")!;
    expect(soil.current).not.toBeNull();
    expect(soil.series).not.toBeNull();
    expect(soil.series!.points.at(-1)!.v).toBeCloseTo(soil.current!, 1);
    const semSolo = devicesOf().filter((d) => !parseSensors(d.sensors).includes("solo"));
    expect(semSolo.length).toBeGreaterThan(0);
    expect(soilFromDevices(semSolo)).toBeNull();
  });
  it("solo ausente quando as leituras faltam (dispositivo com Solo sem leitura)", () => {
    const ghost = { ...DEVICES[0]!, hum: null };
    expect(soilFromDevices([ghost])).toBeNull();
  });
});

describe("análise histórica e anomalias", () => {
  it("séries por cultura, rótulos, domínio, unidade e anomalias vindas do mock", async () => {
    const h = (await data.getHistoricalAnalysis(ctx({ period: "30d" }), { variable: "temperatura" })).data!;
    expect(h.series).toHaveLength(2);
    expect(h.series[0]!.unit).toBe("°C");
    expect(h.series[0]!.points).toHaveLength(30);
    expect(h.xLabels).toHaveLength(3);
    expect(h.anomalies).toHaveLength(HIST_EVENTS.length);
    for (const a of h.anomalies) expect(h.series.find((s) => s.id === a.seriesId)!.points[a.index]!.v).toBe(a.value);
    const one = (await data.getHistoricalAnalysis(ctx({ culture: "uva" }))).data!;
    expect(one.series).toHaveLength(1);
    expect(one.anomalies.every((a) => a.culture === "uva")).toBe(true);
  });
});

describe("mercado e logística", () => {
  it("rotulado como simulado", async () => {
    const m = (await data.getMarketOverview(ctx())).data!;
    expect(m.sourceNote).toBe("dados simulados");
    expect(m.logistics.routes.length).toBeGreaterThan(0);
    expect(m.demand.every((d) => d.tons > 0)).toBe(true);
  });
});

describe("qualidade dos dados e admin", () => {
  it("disponíveis x ausentes e dispositivos do mock", async () => {
    const q = (await data.getDataQuality(ctx())).data!;
    expect(q.summary.available + q.summary.stale + q.summary.absent).toBe(q.sources.length);
    expect(q.sources.filter((s) => s.kind === "dispositivo")).toHaveLength(DEVICES.length);
    expect(q.summary.absent).toBeGreaterThan(0);
  });
  it("usuários fictícios com domínio reservado", async () => {
    const u = (await data.listUsers(ctx())).data!;
    expect(u.length).toBeGreaterThan(0);
    for (const x of u) { expect(x.name).toMatch(/^Usuário Demo \d+$/); expect(x.email).toMatch(/@exemplo\.invalid$/); }
    expect((await data.getAdminOverview(ctx())).data!.userCount).toBe(u.length);
  });
  it("dispositivo inexistente: not-found, não retryable", async () => {
    const e = await data.getAdminDevice(ctx(), "ESP32-999");
    expect(e.data).toBeNull();
    expect(e.error).toMatchObject({ kind: "not-found", retryable: false });
    expect((await data.getReport(ctx(), "nada")).error?.kind).toBe("not-found");
  });
  it("perfis sem permissões reais e relatórios simulados", async () => {
    const p = (await data.getProfiles(ctx())).data!;
    expect(p.map((x) => x.id)).toEqual(["produtor", "analista", "administrador"]);
    const r = (await data.getReport(ctx(), "rel-seguranca")).data!;
    expect(r.simulated).toBe(true);
  });
});
