import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { AlertsProvider } from "@/components/providers/AlertsProvider";
import { ProfileProvider } from "@/components/providers/ProfileProvider";
import { MobileNav } from "./MobileNav";

const nav = vi.hoisted(() => ({ pathname: "/" }));
vi.mock("next/navigation", () => ({ usePathname: () => nav.pathname, useRouter: () => ({ push: vi.fn() }) }));

function renderAt(pathname: string) {
  nav.pathname = pathname;
  return render(<AlertsProvider><ProfileProvider><MobileNav /></ProfileProvider></AlertsProvider>);
}
const bar = () => screen.getByRole("navigation", { name: "Navegação principal" });
const barNames = () => Array.from(bar().querySelectorAll(".vs-mnav__btn")).map((e) => e.getAttribute("aria-label"));

beforeEach(() => { localStorage.clear(); });

describe("MobileNav por perfil", () => {
  it("Produtor: 4 itens + Mais, badge no item Alertas do painel", () => {
    renderAt("/produtor");
    expect(barNames()).toEqual(["Início", "Clima", "Colheita", "Avisos, 3 novos", "Mais"]);
    expect(within(bar()).getByRole("link", { name: "Início" })).toHaveAttribute("aria-current", "page");
    expect(bar().querySelectorAll(".vs-mnav__badge")).toHaveLength(1);
    expect(bar().querySelector(".vs-mnav__badge")).toHaveTextContent("3");
  });

  it("Analista: 4 itens + Mais; Qualidade vai para o sheet e ativa 'Mais'", async () => {
    renderAt("/analista/qualidade");
    expect(barNames()).toEqual(["Visão geral", "Histórico", "Manga × Uva", "Mercado e logística", "Mais"]);
    expect(bar().querySelector(".vs-mnav__badge")).toBeNull();
    const more = screen.getByRole("button", { name: "Mais" });
    expect(bar().querySelector(".vs-mnav__icon.is-active")).toBe(more.querySelector(".vs-mnav__icon"));
    await userEvent.click(more);
    const sheet = screen.getByRole("group", { name: "Mais opções" });
    expect(within(sheet).getByRole("link", { name: /Qualidade dos dados/ })).toHaveAttribute("aria-current", "page");
  });

  it("Admin: Dispositivos ativo na subrota; Relatórios no sheet", async () => {
    renderAt("/admin/dispositivos/SNR-001");
    expect(barNames()).toEqual(["Painel", "Dispositivos", "Usuários", "Perfis", "Mais"]);
    expect(within(bar()).getByRole("link", { name: "Dispositivos" })).toHaveAttribute("aria-current", "page");
    await userEvent.click(screen.getByRole("button", { name: "Mais" }));
    expect(within(screen.getByRole("group", { name: "Mais opções" })).getByRole("link", { name: /Relatórios/ })).toBeInTheDocument();
  });

  it("sheet 'Mais' lista Operação e, ao final, Configurações e Perfil como links ativos", async () => {
    renderAt("/produtor");
    await userEvent.click(screen.getByRole("button", { name: "Mais" }));
    const sheet = screen.getByRole("group", { name: "Mais opções" });
    expect(within(sheet).getAllByRole("link").map((a) => a.textContent?.trim())).toEqual(["Visão Geral", "Monitoramento", "Dispositivos", "Histórico", "Alertas", "Configurações", "Perfil"]);
    expect(within(sheet).getByRole("link", { name: "Configurações" })).toHaveAttribute("href", "/configuracoes");
    expect(within(sheet).getByRole("link", { name: "Perfil" })).toHaveAttribute("href", "/perfil");
    expect(sheet.querySelectorAll("[aria-disabled='true']")).toHaveLength(0);
    expect(screen.getByRole("button", { name: "Mais" })).toHaveAttribute("aria-expanded", "true");
  });

  it("Escape fecha o sheet e devolve o foco ao botão; scrim também fecha", async () => {
    renderAt("/produtor");
    const more = screen.getByRole("button", { name: "Mais" });
    await userEvent.click(more);
    await userEvent.keyboard("{Escape}");
    expect(screen.queryByRole("group", { name: "Mais opções" })).toBeNull();
    expect(more).toHaveFocus();
    await userEvent.click(more);
    await userEvent.click(document.querySelector(".vs-mnav__scrim")!);
    expect(screen.queryByRole("group", { name: "Mais opções" })).toBeNull();
  });

  it("fora dos painéis o perfil vem da preferência e Operação > Alertas fica só no sheet (sem badge na barra)", () => {
    localStorage.setItem("vs-profile", "analista");
    renderAt("/alertas");
    expect(barNames()).toEqual(["Visão geral", "Histórico", "Manga × Uva", "Mercado e logística", "Mais"]);
    expect(bar().querySelector(".vs-mnav__badge")).toBeNull();
  });
});
