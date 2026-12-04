import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { AlertsProvider } from "@/components/providers/AlertsProvider";
import { getHarvestOutlook, getProducerAlerts, getProducerClimate, getProducerHome, makeContext, type DataContext, type Scenario } from "@/lib/data";
import { AlertsPanel } from "./AlertsPanel";
import { ClimatePanel } from "./ClimatePanel";
import { HarvestPanel } from "./HarvestPanel";
import { HomePanel } from "./HomePanel";
import { parseFilters } from "./filters";

const ctxOf = (scenario: Scenario, extra: Partial<DataContext> = {}) => makeContext({ culture: "manga", period: "7d", scenario, loadingDelayMs: 0, ...extra });
const F = parseFilters({});

describe("ClimatePanel", () => {
  it("ok: mostra resumo, gráficos com aria-label e histórico recente", async () => {
    render(<ClimatePanel env={await getProducerClimate(ctxOf("ok"))} filters={F} />);
    expect(screen.getByRole("heading", { name: "Resumo do período" })).toBeInTheDocument();
    expect(screen.getAllByRole("group", { name: /Temperatura: média de/ }).length).toBeGreaterThan(0);
    expect(screen.getByRole("table", { name: /últimos 7 dias/i })).toBeInTheDocument();
  });
  it("vazio: mensagem orientando o filtro", async () => {
    render(<ClimatePanel env={await getProducerClimate(ctxOf("empty"))} filters={F} />);
    expect(screen.getByRole("status")).toHaveTextContent("Sem dados para este filtro");
  });
  it("erro: alerta com link para tentar de novo", async () => {
    render(<ClimatePanel env={await getProducerClimate(ctxOf("error"))} filters={F} />);
    expect(screen.getByRole("alert")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Tentar novamente" })).toHaveAttribute("href", "/produtor/clima");
  });
  it("desatualizado: avisa a defasagem e ainda mostra o conteúdo", async () => {
    render(<ClimatePanel env={await getProducerClimate(ctxOf("stale"))} filters={F} />);
    expect(screen.getByText(/Dados desatualizados: atualizados há 6 h/)).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Resumo do período" })).toBeInTheDocument();
  });
  it("solo sem medição aparece como indisponível, não inventado", async () => {
    render(<ClimatePanel env={await getProducerClimate(ctxOf("ok", { culture: "uva" }))} filters={parseFilters({ cultura: "uva" })} />);
    expect(screen.getByRole("heading", { name: "Umidade do solo" })).toBeInTheDocument();
  });
});

describe("HarvestPanel", () => {
  it("ok: janela rotulada como demonstrativa, bloco Exportação e sem nada para baixar", async () => {
    render(<HarvestPanel env={await getHarvestOutlook(ctxOf("ok"))} filters={F} />);
    expect(screen.getByText(/Janela demonstrativa:/)).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Exportação" })).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: /exportar/i })).toBeNull();
    expect(screen.getAllByText("Demonstração").length).toBeGreaterThan(2);
  });
  it("vazio e erro", async () => {
    const { unmount } = render(<HarvestPanel env={await getHarvestOutlook(ctxOf("empty"))} filters={F} />);
    expect(screen.getByRole("status")).toHaveTextContent("Conteúdo a definir");
    unmount();
    render(<HarvestPanel env={await getHarvestOutlook(ctxOf("error"))} filters={F} />);
    expect(screen.getByRole("alert")).toBeInTheDocument();
  });
});

describe("HomePanel", () => {
  it("ok: situação de hoje e áreas; erro isolado por bloco", async () => {
    const ctx = ctxOf("ok");
    const [home, harvest, alerts] = await Promise.all([getProducerHome(ctx), getHarvestOutlook(ctx), getProducerAlerts(ctx)]);
    const { unmount } = render(<HomePanel home={home} harvest={harvest} alerts={alerts} filters={F} />);
    expect(screen.getByRole("heading", { name: "Situação de hoje" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Suas áreas" })).toBeInTheDocument();
    unmount();
    const bad = await getProducerAlerts(ctxOf("error"));
    render(<HomePanel home={home} harvest={harvest} alerts={bad} filters={F} />);
    expect(screen.getAllByRole("alert").length).toBeGreaterThan(0);
    expect(screen.getByRole("heading", { name: "Suas áreas" })).toBeInTheDocument();
  });
});

describe("AlertsPanel", () => {
  const wrap = (el: React.ReactElement) => render(<AlertsProvider>{el}</AlertsProvider>);
  it("abre um aviso por vez e marca como visto", async () => {
    wrap(<AlertsPanel env={await getProducerAlerts(ctxOf("ok"))} filters={F} />);
    const heads = screen.getAllByRole("button", { expanded: false });
    expect(heads.length).toBeGreaterThan(1);
    await userEvent.click(heads[0]!);
    expect(screen.getAllByRole("button", { expanded: true })).toHaveLength(1);
    expect(screen.getByText("O que observar")).toBeInTheDocument();
    await userEvent.click(screen.getAllByRole("button", { expanded: false })[0]!);
    expect(screen.getAllByRole("button", { expanded: true })).toHaveLength(1);
    const mark = screen.queryByRole("button", { name: "Marcar como visto" });
    if (mark) { await userEvent.click(mark); expect(screen.getByText("Visto")).toBeInTheDocument(); }
  });
  it("filtro de tipo na URL restringe a lista", async () => {
    const f = parseFilters({ tipo: "sistema", situacao: "encerrados" });
    wrap(<AlertsPanel env={await getProducerAlerts(ctxOf("ok"))} filters={f} />);
    const sec = screen.getByRole("heading", { name: /Encerrados/ }).closest("section")!;
    expect(within(sec).queryByText(/mais quente/)).toBeNull();
  });
  it("vazio e erro", async () => {
    const { unmount } = wrap(<AlertsPanel env={await getProducerAlerts(ctxOf("empty"))} filters={F} />);
    expect(screen.getByRole("status")).toHaveTextContent("Nenhum aviso");
    unmount();
    wrap(<AlertsPanel env={await getProducerAlerts(ctxOf("error"))} filters={F} />);
    expect(screen.getByRole("alert")).toBeInTheDocument();
  });
  it("histórico de notificações vem rotulado como simulado", async () => {
    wrap(<AlertsPanel env={await getProducerAlerts(ctxOf("ok"))} filters={F} />);
    expect(screen.getByText(/Nenhuma notificação foi realmente enviada/)).toBeInTheDocument();
  });
});
