import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { buildHref, culturesOf, filtersToContext, parseFilters } from "./params";
import { viewState, fmtDateTime, signed } from "./view";
import { hasPoints, summarize, toLineSeries } from "./charts";
import { BlockGate, FilterBar } from "./shared";
import { getAnalyticsOverview, getDataQuality, getHistoricalAnalysis, getMarketOverview, makeContext, type Envelope } from "@/lib/data";

const env = <T,>(data: T | null, status: "demo" | "stale" | "indisponivel" = "demo", error = false): Envelope<T> => ({
  data, asOf: "2026-11-05T12:00:00.000Z", provenance: { source: "mock", fetchedAt: "2026-11-05T12:00:00.000Z", status }, ...(error ? { error: { kind: "unavailable", retryable: true, message: "falhou" } } : {}),
});

describe("parseFilters", () => {
  it("usa padrões para ausentes ou inválidos", () => {
    const f = parseFilters({ periodo: "x", cultura: "soja", variavel: "umidade-solo" });
    expect(f).toMatchObject({ periodo: "30d", cultura: "todas", variavel: "temperatura", scenario: "ok" });
  });
  it("aceita valores válidos e usa o primeiro de arrays", () => {
    const f = parseFilters({ periodo: ["7d", "safra"], cultura: "uva", variavel: "luminosidade" });
    expect(f).toMatchObject({ periodo: "7d", cultura: "uva", variavel: "luminosidade" });
    expect(culturesOf(f)).toEqual(["uva"]);
    expect(culturesOf(parseFilters({}))).toEqual(["manga", "uva"]);
  });
  it("converte para DataContext respeitando opções", () => {
    const f = parseFilters({ periodo: "7d", cultura: "manga" });
    expect(filtersToContext(f)).toMatchObject({ culture: "manga", period: "7d" });
    expect(filtersToContext(f, { useCulture: false, usePeriod: false })).toMatchObject({ culture: undefined, period: undefined });
  });
});

describe("buildHref", () => {
  const f = parseFilters({ periodo: "7d", cultura: "uva" });
  it("omite padrões e parâmetros que a página não usa", () => {
    expect(buildHref("/analista/historico", f, { periodo: "30d" }, ["periodo", "cultura", "variavel"])).toBe("/analista/historico?cultura=uva");
    expect(buildHref("/analista", f, {}, ["cultura"])).toBe("/analista?cultura=uva");
    expect(buildHref("/analista/qualidade", f, {}, [])).toBe("/analista/qualidade");
  });
  it("troca um filtro preservando os demais", () => {
    expect(buildHref("/analista/historico", f, { variavel: "umidade-ar" }, ["periodo", "cultura", "variavel"])).toBe("/analista/historico?periodo=7d&cultura=uva&variavel=umidade-ar");
  });
  it("preserva state quando diferente de ok", () => {
    expect(buildHref("/analista", { ...f, scenario: "stale" }, {}, [])).toBe("/analista?state=stale");
  });
});

describe("viewState", () => {
  it("cobre error, empty, stale e ok", () => {
    expect(viewState(env<number[]>(null, "indisponivel", true), (d) => d.length === 0)).toBe("error");
    expect(viewState(env<number[]>([]), (d) => d.length === 0)).toBe("empty");
    expect(viewState(env([1], "stale"), (d) => d.length === 0)).toBe("stale");
    expect(viewState(env([1]), (d) => d.length === 0)).toBe("ok");
  });
  it("formata data nula e sinal", () => {
    expect(fmtDateTime(null)).toBe("sem registro");
    expect(signed(0.8)).toBe("+0,8");
    expect(signed(-1.2)).toBe("-1,2");
  });
});

describe("BlockGate e FilterBar", () => {
  it("erro mostra alerta e link de nova tentativa", () => {
    render(<BlockGate state="error" env={env(null, "indisponivel", true)} empty="vazio" retryHref="/analista?x=1"><p>conteúdo</p></BlockGate>);
    expect(screen.getByRole("alert")).toHaveTextContent("falhou");
    expect(screen.getByRole("link", { name: "Tentar novamente" })).toHaveAttribute("href", "/analista?x=1");
    expect(screen.queryByText("conteúdo")).toBeNull();
  });
  it("vazio, loading, stale e ok", () => {
    const e = env([1]);
    const { rerender } = render(<BlockGate state="empty" env={e} empty="Sem dados" retryHref="/"><p>conteúdo</p></BlockGate>);
    expect(screen.getByText("Sem dados")).toBeInTheDocument();
    rerender(<BlockGate state="loading" env={e} empty="" retryHref="/"><p>conteúdo</p></BlockGate>);
    expect(screen.getByLabelText("Carregando dados")).toBeInTheDocument();
    rerender(<BlockGate state="stale" env={env([1], "stale")} empty="" retryHref="/"><p>conteúdo</p></BlockGate>);
    expect(screen.getByText(/Dados desatualizados/)).toBeInTheDocument();
    expect(screen.getByText("conteúdo")).toBeInTheDocument();
    rerender(<BlockGate state="ok" env={e} empty="" retryHref="/"><p>conteúdo</p></BlockGate>);
    expect(screen.queryByText(/Dados desatualizados/)).toBeNull();
  });
  it("chips são links com aria-current no ativo", () => {
    render(<FilterBar groups={[{ label: "Período", options: [{ label: "7 dias", href: "/a?periodo=7d", active: true }, { label: "30 dias", href: "/a", active: false }] }]} />);
    expect(screen.getByRole("link", { name: "7 dias" })).toHaveAttribute("aria-current", "true");
    expect(screen.getByRole("link", { name: "30 dias" })).not.toHaveAttribute("aria-current");
  });
});

describe("integração com a camada de dados (mock)", () => {
  const ctx = (extra = {}) => makeContext({ loadingDelayMs: 0, ...extra });
  it("séries do histórico viram LineSeries por cultura", async () => {
    const r = await getHistoricalAnalysis(ctx({ period: "7d" }), { variable: "temperatura" });
    expect(hasPoints(r.data!.series)).toBe(true);
    const ls = toLineSeries(r.data!.series, ["manga", "uva"]);
    expect(ls.map((s) => s.label)).toEqual(["Manga", "Uva"]);
    expect(summarize(r.data!.series[0]!)!.min).toBeLessThanOrEqual(summarize(r.data!.series[0]!)!.max);
  });
  it("cenários error/empty/stale produzem os estados esperados", async () => {
    const err = await getAnalyticsOverview(ctx({ scenario: "error" }));
    expect(viewState(err, () => false)).toBe("error");
    const emp = await getAnalyticsOverview(ctx({ scenario: "empty" }));
    expect(viewState(emp, (d) => d.deviceCount === 0 && d.perProperty.length === 0)).toBe("empty");
    const st = await getDataQuality(ctx({ scenario: "stale" }));
    expect(viewState(st, (d) => d.sources.length === 0)).toBe("stale");
    const m = await getMarketOverview(ctx({ scenario: "empty" }));
    expect(viewState(m, (d) => d.logistics.routes.length === 0)).toBe("empty");
  });
  it("qualidade traz disponibilidade, origem e fontes ausentes", async () => {
    const q = await getDataQuality(ctx());
    expect(q.data!.sources.every((s) => s.origin.length > 0)).toBe(true);
    expect(q.data!.summary.absent).toBeGreaterThan(0);
  });
});
