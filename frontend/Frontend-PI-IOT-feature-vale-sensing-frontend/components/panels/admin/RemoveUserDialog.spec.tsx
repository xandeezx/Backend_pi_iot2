import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { RemoveUserDialog } from "./RemoveUserDialog";

const setup = () => {
  const onCancel = vi.fn(); const onConfirm = vi.fn();
  render(<div><button>fora antes</button><RemoveUserDialog name="Usuário Demo 1" onCancel={onCancel} onConfirm={onConfirm} /><button>fora depois</button></div>);
  return { onCancel, onConfirm };
};

describe("RemoveUserDialog (modal)", () => {
  it("é um alertdialog modal, com nome e descrição acessíveis", () => {
    setup();
    const dlg = screen.getByRole("alertdialog", { name: /Remover Usuário Demo 1 da lista\?/ });
    expect(dlg).toHaveAttribute("aria-modal", "true");
    expect(dlg).toHaveAccessibleDescription(/nada é salvo/);
  });
  it("o foco inicial fica em 'Cancelar' (ação segura)", () => {
    setup();
    expect(screen.getByRole("button", { name: "Cancelar" })).toHaveFocus();
  });
  it("Tab e Shift+Tab dão a volta dentro do diálogo, sem sair para a página", async () => {
    setup();
    await userEvent.tab();
    expect(screen.getByRole("button", { name: "Remover" })).toHaveFocus();
    await userEvent.tab();
    expect(screen.getByRole("button", { name: "Cancelar" })).toHaveFocus(); // volta ao primeiro
    await userEvent.tab({ shift: true });
    expect(screen.getByRole("button", { name: "Remover" })).toHaveFocus(); // volta ao último
  });
  it("Esc cancela mesmo com o foco fora do diálogo", async () => {
    const { onCancel } = setup();
    screen.getByRole("button", { name: "fora antes" }).focus();
    await userEvent.keyboard("{Escape}");
    expect(onCancel).toHaveBeenCalledTimes(1);
  });
  it("clicar no fundo cancela; clicar dentro não", async () => {
    const { onCancel } = setup();
    await userEvent.click(screen.getByRole("alertdialog"));
    expect(onCancel).not.toHaveBeenCalled();
    await userEvent.pointer({ keys: "[MouseLeft]", target: screen.getByRole("alertdialog").parentElement! });
    expect(onCancel).toHaveBeenCalledTimes(1);
  });
  it("'Remover' confirma; 'Cancelar' cancela", async () => {
    const { onCancel, onConfirm } = setup();
    await userEvent.click(screen.getByRole("button", { name: "Remover" }));
    expect(onConfirm).toHaveBeenCalledTimes(1);
    await userEvent.click(screen.getByRole("button", { name: "Cancelar" }));
    expect(onCancel).toHaveBeenCalledTimes(1);
  });
});
