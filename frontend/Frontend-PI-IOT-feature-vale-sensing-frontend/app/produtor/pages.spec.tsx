import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import type { ReactElement } from "react";

vi.mock("@/components/shell/PageHeader", () => ({ PageHeader: ({ title }: { title: string }) => <h1>{title}</h1> }));
vi.mock("@/components/providers/AlertsProvider", async (orig) => ({ ...(await orig<object>()), useAlerts: () => ({ act: vi.fn(), alerts: [] }) }));

import Inicio from "./page";
import Clima from "./clima/page";
import Colheita from "./colheita/page";
import Alertas from "./alertas/page";

type P = (p: { searchParams: Promise<Record<string, string>> }) => Promise<ReactElement>;
const pages: [string, P][] = [["Início", Inicio as P], ["Clima", Clima as P], ["Colheita", Colheita as P], ["Avisos", Alertas as P]];

describe.each(pages)("/produtor %s", (title, Page) => {
  it("tem um único h1 com o título e identifica dados simulados", async () => {
    render(await Page({ searchParams: Promise.resolve({}) }));
    expect(screen.getAllByRole("heading", { level: 1 })).toHaveLength(1);
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent(title);
    expect(screen.getAllByText(/demonstra/i).length).toBeGreaterThan(0);
  });
  it("não expõe caminhos de arquivo nem jargão da equipe", async () => {
    const { container } = render(await Page({ searchParams: Promise.resolve({}) }));
    expect(container.textContent).not.toMatch(/lib\/|\.ts\b|Data Science/);
  });
  it("mostra alerta no cenário de erro", async () => {
    render(await Page({ searchParams: Promise.resolve({ state: "error" }) }));
    expect(screen.getAllByRole("alert").length).toBeGreaterThan(0);
  });
});
