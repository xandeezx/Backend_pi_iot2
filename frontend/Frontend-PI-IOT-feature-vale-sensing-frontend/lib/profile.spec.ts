import { describe, expect, it } from "vitest";
import { PROFILES, PROFILE_META, isProfile, profileFromPathname } from "./profile";

describe("profile", () => {
  it("metadados em pt-BR e home de cada perfil", () => {
    expect(PROFILE_META.produtor).toMatchObject({ label: "Produtor", home: "/produtor" });
    expect(PROFILE_META.analista).toMatchObject({ label: "Analista", home: "/analista" });
    expect(PROFILE_META.admin).toMatchObject({ label: "Administrador", home: "/admin" });
    for (const p of PROFILES) expect(PROFILE_META[p].description.length).toBeGreaterThan(10);
  });

  it("profileFromPathname reconhece painéis e subrotas", () => {
    expect(profileFromPathname("/produtor")).toBe("produtor");
    expect(profileFromPathname("/produtor/clima")).toBe("produtor");
    expect(profileFromPathname("/analista/mercado")).toBe("analista");
    expect(profileFromPathname("/admin")).toBe("admin");
    expect(profileFromPathname("/admin/dispositivos/SNR-001")).toBe("admin");
  });

  it("devolve null fora dos painéis e para prefixos parecidos", () => {
    for (const p of ["/", "/alertas", "/dispositivos/x", "/historico", "/administrador", "/produtores", "/adminx/y", ""]) {
      expect(profileFromPathname(p), p).toBeNull();
    }
  });

  it("isProfile valida valores", () => {
    expect(isProfile("admin")).toBe(true);
    expect(isProfile("root")).toBe(false);
    expect(isProfile(null)).toBe(false);
  });
});
