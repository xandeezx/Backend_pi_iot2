import { fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

const forcedState = vi.hoisted(() => ({ value: null as null | "loading" | "error" | "empty", clear: vi.fn() }));
vi.mock("@/lib/useForcedState", () => ({ useForcedState: () => [forcedState.value, forcedState.clear] }));
vi.mock("@/components/shell/PageHeader", () => ({ PageHeader: ({ title }: { title: string }) => <h1>{title}</h1> }));
vi.mock("next/link", () => ({ default: ({ href, children, ...r }: { href: string; children: React.ReactNode }) => <a href={href} {...r}>{children}</a> }));
vi.mock("@/components/providers/AlertsProvider", async (orig) => ({ ...(await orig<object>()), useAlerts: () => ({ alerts: [], markSeen: vi.fn(), act: vi.fn() }) }));

import { DevicesView } from "./DevicesView";
import { AlertsView } from "./AlertsView";
import { MonitorView } from "./MonitorView";

const views: [string, () => React.ReactElement][] = [
  ["Dispositivos", () => <DevicesView />],
  ["Alertas", () => <AlertsView />],
  ["Monitoramento", () => <MonitorView />],
];

describe.each(views)("%s — estados forçados (QA)", (title, View) => {
  beforeEach(() => { forcedState.value = null; forcedState.clear.mockClear(); });

  it("normal: sem alerta nem esqueleto", () => {
    render(View());
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent(title);
    expect(screen.queryByRole("alert")).toBeNull();
    expect(screen.queryByLabelText("Carregando dados")).toBeNull();
  });
  it("loading: mostra esqueleto acessível e o título continua", () => {
    forcedState.value = "loading";
    render(View());
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent(title);
    expect(screen.getByLabelText("Carregando dados")).toHaveAttribute("aria-busy", "true");
  });
  it("error: mostra alerta e 'Tentar novamente' limpa o estado", () => {
    forcedState.value = "error";
    render(View());
    expect(screen.getByRole("alert")).toHaveTextContent("Não foi possível carregar os dados");
    fireEvent.click(screen.getByRole("button", { name: "Tentar novamente" }));
    expect(forcedState.clear).toHaveBeenCalledTimes(1);
  });
  it("empty: mostra mensagem de vazio (status), sem alerta", () => {
    forcedState.value = "empty";
    render(View());
    expect(screen.getAllByRole("status").some((e) => /nenhum/i.test(e.textContent ?? ""))).toBe(true);
    expect(screen.queryByRole("alert")).toBeNull();
  });
});
