import { describe, expect, it } from "vitest";
import { MOBILE_BAR_MAX, OPERATION_NAV, PANEL_NAV, getMobileNav, isAlertsRoute, isMoreActive, isNavActive } from "./nav";
import { PROFILES, profileFromPathname, type Profile } from "./profile";

const AUTHORIZED: Record<Profile, string[]> = {
  produtor: ["/produtor", "/produtor/clima", "/produtor/colheita", "/produtor/alertas"],
  analista: ["/analista", "/analista/historico", "/analista/culturas", "/analista/mercado", "/analista/qualidade"],
  admin: ["/admin", "/admin/dispositivos", "/admin/usuarios", "/admin/perfis", "/admin/relatorios"],
};
const OPERATION = ["/", "/monitoramento", "/dispositivos", "/historico", "/alertas"];

describe("lib/nav: invariantes", () => {
  it.each(PROFILES)("%s: hrefs do mapa autorizado, na ordem, e únicos", (p) => {
    const hrefs = PANEL_NAV[p].map((i) => i.href);
    expect(hrefs).toEqual(AUTHORIZED[p]);
    expect(new Set(hrefs).size).toBe(hrefs.length);
    expect(new Set(PANEL_NAV[p].map((i) => i.key)).size).toBe(hrefs.length);
    for (const h of hrefs) expect(profileFromPathname(h)).toBe(p);
  });

  it("Operação tem as 5 telas atuais", () => {
    expect(OPERATION_NAV.map((i) => i.href)).toEqual(OPERATION);
  });

  it.each(PROFILES)("%s: barra ≤ 4 itens (+ Mais = 5 slots) e nada se perde", (p) => {
    const { bar, overflow, operation } = getMobileNav(p);
    expect(bar.length).toBeLessThanOrEqual(MOBILE_BAR_MAX);
    expect(bar.length + 1).toBeLessThanOrEqual(5);
    expect([...bar, ...overflow].map((i) => i.href)).toEqual(AUTHORIZED[p]);
    expect(operation.map((i) => i.href)).toEqual(OPERATION);
  });

  it("todo item tem rótulo, rótulo curto e ícone", () => {
    for (const i of [...PROFILES.flatMap((p) => PANEL_NAV[p]), ...OPERATION_NAV]) {
      expect(i.label && i.short && i.icon).toBeTruthy();
    }
  });
});

describe("lib/nav: regras de ativo", () => {
  const home = PANEL_NAV.produtor[0]!;
  const clima = PANEL_NAV.produtor[1]!;
  const overview = OPERATION_NAV[0]!;
  const devices = OPERATION_NAV[2]!;
  const adminDevices = PANEL_NAV.admin[1]!;

  it("home de painel só é ativa na rota exata", () => {
    expect(isNavActive("/produtor", home)).toBe(true);
    expect(isNavActive("/produtor/clima", home)).toBe(false);
    expect(isNavActive("/admin/usuarios", PANEL_NAV.admin[0]!)).toBe(false);
  });

  it("demais itens casam por prefixo (inclui subrotas) sem falso positivo", () => {
    expect(isNavActive("/produtor/clima", clima)).toBe(true);
    expect(isNavActive("/produtor/clima/amanha", clima)).toBe(true);
    expect(isNavActive("/produtor/climatologia", clima)).toBe(false);
    expect(isNavActive("/admin/dispositivos/SNR-001", adminDevices)).toBe(true);
    expect(isNavActive("/dispositivos/SNR-001", devices)).toBe(true);
    expect(isNavActive("/dispositivos/SNR-001", adminDevices)).toBe(false);
  });

  it("'/' só é ativo na rota exata", () => {
    expect(isNavActive("/", overview)).toBe(true);
    expect(isNavActive("/alertas", overview)).toBe(false);
  });

  it("'Mais' fica ativo quando a rota não pertence à barra", () => {
    const { bar } = getMobileNav("analista");
    expect(isMoreActive("/analista", bar)).toBe(false);
    expect(isMoreActive("/analista/culturas", bar)).toBe(false);
    expect(isMoreActive("/analista/qualidade", bar)).toBe(true);
    expect(isMoreActive("/", bar)).toBe(true);
    expect(isMoreActive("/historico", bar)).toBe(true);
    expect(isMoreActive("/produtor/clima", getMobileNav("produtor").bar)).toBe(false);
  });

  it("rotas de alertas (Operação e Produtor) são reconhecidas", () => {
    expect(isAlertsRoute("/alertas")).toBe(true);
    expect(isAlertsRoute("/produtor/alertas")).toBe(true);
    expect(isAlertsRoute("/analista")).toBe(false);
  });
});
