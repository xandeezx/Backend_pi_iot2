import { describe, expect, it } from "vitest";
import { getProducerAlerts, makeContext } from "@/lib/data";
import { filterAlerts, hrefWith, parseFilters, producerContext } from "./filters";

describe("parseFilters", () => {
  it("usa manga e 7d como padrão", () => {
    const f = parseFilters({});
    expect([f.culture, f.period, f.type, f.situation, f.unknownCulture]).toEqual(["manga", "7d", "todos", "abertos", false]);
  });
  it("lê cultura e período válidos", () => {
    const f = parseFilters({ cultura: "uva", periodo: "safra" });
    expect([f.culture, f.period]).toEqual(["uva", "safra"]);
  });
  it("cultura desconhecida cai em manga e sinaliza", () => {
    const f = parseFilters({ cultura: "banana", periodo: "1y" });
    expect([f.culture, f.period, f.unknownCulture]).toEqual(["manga", "7d", true]);
  });
  it("usa o primeiro valor de parâmetro repetido", () => {
    expect(parseFilters({ cultura: ["uva", "manga"] }).culture).toBe("uva");
  });
  it("producerContext leva cultura e período ao DataContext", () => {
    const c = producerContext(parseFilters({ cultura: "uva", periodo: "30d" }));
    expect([c.culture, c.period]).toEqual(["uva", "30d"]);
  });
});

describe("hrefWith", () => {
  it("preserva os demais parâmetros ao trocar a cultura", () => {
    expect(hrefWith("/produtor/clima", { cultura: "manga", periodo: "30d", state: "stale" }, { cultura: "uva" })).toBe("/produtor/clima?cultura=uva&periodo=30d&state=stale");
  });
  it("remove a chave com null e omite '?' quando vazio", () => {
    expect(hrefWith("/produtor", { tipo: "clima" }, { tipo: null })).toBe("/produtor");
  });
});

describe("filterAlerts", () => {
  it("separa abertos e encerrados e filtra por tipo", async () => {
    const env = await getProducerAlerts(makeContext({}));
    const all = env.data!.alerts;
    const open = filterAlerts(all, "todos", "abertos");
    const closed = filterAlerts(all, "todos", "encerrados");
    expect(open.length + closed.length).toBe(all.length);
    expect(open.length).toBeGreaterThan(0);
    expect(filterAlerts(all, "clima", "abertos").every((a) => a.category === "clima")).toBe(true);
  });
});
