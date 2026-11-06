import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import type { ReactElement } from "react";

vi.mock("@/components/shell/PageHeader", () => ({ PageHeader: ({ title }: { title: string }) => <h1>{title}</h1> }));

import Overview from "./page";
import Historico from "./historico/page";
import Culturas from "./culturas/page";
import Mercado from "./mercado/page";
import Qualidade from "./qualidade/page";

const pages: [string, (p: { searchParams: Promise<Record<string, string>> }) => Promise<ReactElement>, string][] = [
  ["Visão geral", Overview, "Indicadores consolidados"],
  ["Histórico", Historico, "Ocorrências no período"],
  ["Manga × Uva", Culturas, "Diferenças atuais"],
  ["Mercado e logística", Mercado, "Logística simulada"],
  ["Qualidade dos dados", Qualidade, "Cobertura das fontes"],
];

describe.each(pages)("/analista %s", (title, Page, block) => {
  it("renderiza um único h1, aviso permanente e blocos com DemoTag", async () => {
    render(await Page({ searchParams: Promise.resolve({}) }));
    expect(screen.getAllByRole("heading", { level: 1 })).toHaveLength(1);
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent(title);
    // PageHeader está mockado: a faixa de perfil (shell) não entra. Só o mercado tem aviso próprio; nenhuma outra tela repete faixa.
    expect(screen.queryAllByRole("note")).toHaveLength(title === "Mercado e logística" ? 1 : 0);
    expect(screen.getByRole("heading", { name: block })).toBeInTheDocument();
    expect(screen.getAllByText("Demonstração").length).toBeGreaterThan(0);
  });
  it("mostra alerta de erro por bloco no cenário error", async () => {
    render(await Page({ searchParams: Promise.resolve({ state: "error" }) }));
    expect(screen.getAllByRole("alert").length).toBeGreaterThan(0);
  });
  it("mostra aviso de dado desatualizado no cenário stale", async () => {
    render(await Page({ searchParams: Promise.resolve({ state: "stale" }) }));
    expect(screen.getAllByText(/Dados desatualizados/).length).toBeGreaterThan(0);
  });
});
