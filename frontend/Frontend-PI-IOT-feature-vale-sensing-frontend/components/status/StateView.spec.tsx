import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { StateView } from "./StateView";

describe("StateView", () => {
  it("mostra a mensagem padrão do estado vazio", () => {
    render(<StateView kind="empty" />);
    expect(screen.getByRole("status")).toHaveTextContent("Nenhum dado disponível para o período");
  });

  it("estado de carregamento é anunciado e fica ocupado", () => {
    render(<StateView kind="loading" />);
    expect(screen.getByRole("status", { name: "Carregando dados" })).toHaveAttribute("aria-busy", "true");
  });

  it("estado de erro oferece nova tentativa", async () => {
    const onClick = vi.fn();
    render(<StateView kind="error" action={{ label: "Tentar novamente", onClick }} />);
    expect(screen.getByRole("alert")).toHaveTextContent("Não foi possível carregar os dados");
    await userEvent.click(screen.getByRole("button", { name: "Tentar novamente" }));
    expect(onClick).toHaveBeenCalledTimes(1);
  });
});
