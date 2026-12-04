import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { ProfileProvider } from "@/components/providers/ProfileProvider";
import { PROFILE_NOTICE } from "@/lib/profile";
import { ProfileSwitcher } from "./ProfileSwitcher";

const nav = vi.hoisted(() => ({ pathname: "/", push: vi.fn() }));
vi.mock("next/navigation", () => ({ usePathname: () => nav.pathname, useRouter: () => ({ push: nav.push }) }));

function setup(pathname = "/", compact = false) {
  nav.pathname = pathname;
  return render(<ProfileProvider><ProfileSwitcher compact={compact} /></ProfileProvider>);
}
const trigger = () => screen.getByRole("button", { name: /Trocar perfil/ });

beforeEach(() => { localStorage.clear(); nav.push.mockClear(); });

describe("ProfileSwitcher", () => {
  it("mostra o perfil atual e a marca 'demonstração'; começa fechado", () => {
    setup();
    expect(trigger()).toHaveAccessibleName("Perfil: Produtor (demonstração). Trocar perfil");
    expect(trigger()).toHaveAttribute("aria-haspopup", "dialog");
    expect(trigger()).toHaveAttribute("aria-expanded", "false");
    expect(trigger()).toHaveTextContent("demonstração");
    expect(screen.queryByRole("dialog")).toBeNull();
  });

  it("perfil vem da rota quando é de painel", () => {
    setup("/admin/usuarios");
    expect(trigger()).toHaveTextContent("Administrador");
  });

  it("abre com os 3 perfis (nome + descrição) e o aviso sempre visível", async () => {
    setup();
    await userEvent.click(trigger());
    const dlg = screen.getByRole("dialog", { name: "Perfil demonstrativo" });
    expect(trigger()).toHaveAttribute("aria-expanded", "true");
    expect(within(dlg).getAllByRole("button").map((b) => b.textContent)).toEqual([
      expect.stringContaining("Produtor"), expect.stringContaining("Analista"), expect.stringContaining("Administrador"),
    ]);
    expect(within(dlg).getByText(PROFILE_NOTICE)).toBeVisible();
    expect(within(dlg).getByRole("button", { name: /Produtor/ })).toHaveAttribute("aria-current", "true");
    expect(within(dlg).getByRole("button", { name: /Produtor/ })).toHaveFocus();
  });

  it("selecionar grava a preferência, navega para a home do painel e fecha", async () => {
    setup("/alertas");
    await userEvent.click(trigger());
    await userEvent.click(screen.getByRole("button", { name: /Analista/ }));
    expect(localStorage.getItem("vs-profile")).toBe("analista");
    expect(nav.push).toHaveBeenCalledWith("/analista");
    expect(screen.queryByRole("dialog")).toBeNull();
    expect(trigger()).toHaveTextContent("Analista"); // fora do painel segue a preferência
    expect(trigger()).toHaveFocus();
  });

  it.each([["Produtor", "/produtor"], ["Analista", "/analista"], ["Administrador", "/admin"]])("%s navega para %s", async (nome, home) => {
    setup("/");
    await userEvent.click(trigger());
    await userEvent.click(within(screen.getByRole("dialog")).getByRole("button", { name: new RegExp(nome) }));
    expect(nav.push).toHaveBeenCalledWith(home);
  });

  it("Escape fecha e devolve o foco ao botão", async () => {
    setup();
    await userEvent.click(trigger());
    await userEvent.keyboard("{Escape}");
    expect(screen.queryByRole("dialog")).toBeNull();
    expect(trigger()).toHaveFocus();
    expect(trigger()).toHaveAttribute("aria-expanded", "false");
  });

  it("clique fora (em outro botão) fecha sem roubar o foco dele", async () => {
    render(<><button type="button">fora</button></>);
    setup();
    await userEvent.click(trigger());
    await userEvent.click(screen.getByRole("button", { name: "fora" }));
    expect(screen.queryByRole("dialog")).toBeNull();
    expect(screen.getByRole("button", { name: "fora" })).toHaveFocus(); // não rouba o foco de quem foi clicado
  });

  it("clique em área não focável fecha e devolve o foco ao botão", async () => {
    setup();
    await userEvent.click(trigger());
    await userEvent.click(document.body);
    expect(screen.queryByRole("dialog")).toBeNull();
    await waitFor(() => expect(trigger()).toHaveFocus());
  });

  it("setas movem o foco entre as opções", async () => {
    setup();
    await userEvent.click(trigger());
    await userEvent.keyboard("{ArrowDown}");
    expect(screen.getByRole("button", { name: /Analista/ })).toHaveFocus();
    await userEvent.keyboard("{ArrowUp}{ArrowUp}");
    expect(screen.getByRole("button", { name: /Administrador/ })).toHaveFocus();
  });

  it("variante compacta usa rótulo curto", () => {
    setup("/admin", true);
    expect(trigger()).toHaveTextContent("Admin");
  });

  it("persistência: a preferência salva é lida na montagem", () => {
    localStorage.setItem("vs-profile", "analista");
    setup("/");
    expect(trigger()).toHaveTextContent("Analista");
  });

  it("valor inválido no localStorage cai no padrão", () => {
    localStorage.setItem("vs-profile", "root");
    setup("/");
    expect(trigger()).toHaveTextContent("Produtor");
  });
});
