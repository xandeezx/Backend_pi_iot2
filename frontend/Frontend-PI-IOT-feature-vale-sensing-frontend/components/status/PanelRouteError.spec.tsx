import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
vi.mock("@/components/shell/PageHeader", () => ({ PageHeader: ({ title }: { title: string }) => <h1>{title}</h1> }));
import { PanelRouteError, ROUTE_ERROR_MESSAGE } from "./PanelRouteError";
import { RouteError as ProdutorError } from "@/components/panels/produtor/RouteError";
import { RouteError as AnalistaError } from "@/components/panels/analista/RouteError";
import { AdminError } from "@/components/panels/admin/AdminError";
import { DATA_ERROR_MESSAGE } from "./StateView";

describe("erros de rota (mensagem única)", () => {
  it.each([
    ["base", (r: () => void) => <PanelRouteError title="T" reset={r} />],
    ["Produtor", (r: () => void) => <ProdutorError title="T" subtitle="s" reset={r} />],
    ["Analista", (r: () => void) => <AnalistaError heading="T" reset={r} />],
    ["Administrador", (r: () => void) => <AdminError title="T" reset={r} />],
  ])("%s: um único h1, alerta com a mensagem padrão e 'Tentar novamente' chama reset", async (_n, make) => {
    const reset = vi.fn();
    render(make(reset));
    expect(screen.getAllByRole("heading", { level: 1 })).toHaveLength(1);
    expect(screen.getByRole("alert")).toHaveTextContent(ROUTE_ERROR_MESSAGE);
    await userEvent.click(screen.getByRole("button", { name: "Tentar novamente" }));
    expect(reset).toHaveBeenCalledTimes(1);
  });
  it("mensagens de dado e de tela seguem o mesmo padrão ('... agora. Tente novamente em instantes.')", () => {
    expect(DATA_ERROR_MESSAGE).toMatch(/agora\. Tente novamente em instantes\.$/);
    expect(ROUTE_ERROR_MESSAGE).toMatch(/agora\. Tente novamente em instantes\.$/);
  });
});
