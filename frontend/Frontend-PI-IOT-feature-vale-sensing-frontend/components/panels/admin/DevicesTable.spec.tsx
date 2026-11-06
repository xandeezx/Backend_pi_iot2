import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { listAdminDevices, makeContext, type AdminDeviceSummary } from "@/lib/data";
import { DevicesTable } from "./DevicesTable";

const load = async (): Promise<AdminDeviceSummary[]> => (await listAdminDevices(makeContext())).data!;

describe("DevicesTable", () => {
  it("renderiza tabela com ID, propriedade, cultura e conexão, com link ao detalhe", async () => {
    const devices = await load();
    render(<DevicesTable devices={devices} />);
    const t = screen.getByRole("table", { name: /Dispositivos da rede/ });
    for (const h of ["ID", "Propriedade", "Cultura", "Conexão"]) expect(within(t).getByRole("columnheader", { name: new RegExp(h) })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: devices[0].id })).toHaveAttribute("href", `/admin/dispositivos/${devices[0].id}`);
  });
  it("busca sem resultado mostra vazio e limpar filtros restaura", async () => {
    render(<DevicesTable devices={await load()} />);
    await userEvent.type(screen.getByRole("searchbox", { name: "Buscar dispositivos" }), "zzzz-inexistente");
    expect(screen.getByText("Nenhum dispositivo com estes filtros.")).toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: "Limpar filtros" }));
    expect(screen.getByRole("table")).toBeInTheDocument();
  });
  it("filtro de conexão usa aria-pressed", async () => {
    render(<DevicesTable devices={await load()} />);
    const chip = screen.getByRole("button", { name: "Online" });
    await userEvent.click(chip);
    expect(chip).toHaveAttribute("aria-pressed", "true");
  });
});
