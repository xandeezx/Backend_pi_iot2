import { render, screen, within } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { ProfileProvider } from "@/components/providers/ProfileProvider";
import { Sidebar } from "./Sidebar";

const nav = vi.hoisted(() => ({ pathname: "/" }));
vi.mock("next/navigation", () => ({ usePathname: () => nav.pathname, useRouter: () => ({ push: vi.fn() }) }));

function renderAt(pathname: string) {
  nav.pathname = pathname;
  return render(<ProfileProvider><Sidebar /></ProfileProvider>);
}
const labels = (nv: HTMLElement) => within(nv).getAllByRole("link").map((a) => a.getAttribute("aria-label"));

beforeEach(() => { localStorage.clear(); });

describe("Sidebar por perfil", () => {
  it.each([
    ["/produtor", "Painel do Produtor", ["Início", "Clima", "Colheita", "Avisos"]],
    ["/analista/culturas", "Painel do Analista", ["Visão geral", "Histórico", "Manga × Uva", "Mercado e logística", "Qualidade dos dados"]],
    ["/admin/usuarios", "Painel do Administrador", ["Painel", "Dispositivos", "Usuários", "Perfis", "Relatórios"]],
  ])("%s mostra %s e a seção Operação", (path, title, items) => {
    renderAt(path);
    expect(screen.getByRole("complementary", { name: "Navegação principal" })).toBeInTheDocument();
    expect(labels(screen.getByRole("navigation", { name: title }))).toEqual(items);
    const dup = path.startsWith("/analista") ? " (operação)" : "";
    const dupAdmin = path.startsWith("/admin") ? " (operação)" : "";
    expect(labels(screen.getByRole("navigation", { name: "Operação" }))).toEqual(["Visão Geral", "Monitoramento", `Dispositivos${dupAdmin}`, `Histórico${dup}`, "Alertas"]);
  });

  it("marca o item ativo com aria-current (home exata, prefixo, subrota)", () => {
    const { unmount } = renderAt("/produtor");
    const panel = screen.getByRole("navigation", { name: "Painel do Produtor" });
    expect(within(panel).getByRole("link", { name: "Início" })).toHaveAttribute("aria-current", "page");
    unmount();

    renderAt("/produtor/clima");
    const p2 = screen.getByRole("navigation", { name: "Painel do Produtor" });
    expect(within(p2).getByRole("link", { name: "Início" })).not.toHaveAttribute("aria-current");
    expect(within(p2).getByRole("link", { name: "Clima" })).toHaveAttribute("aria-current", "page");
  });

  it("subrota de dispositivo do admin mantém Dispositivos ativo e não ativa a Operação", () => {
    renderAt("/admin/dispositivos/SNR-001");
    expect(within(screen.getByRole("navigation", { name: "Painel do Administrador" })).getByRole("link", { name: "Dispositivos" })).toHaveAttribute("aria-current", "page");
    expect(within(screen.getByRole("navigation", { name: "Operação" })).getByRole("link", { name: "Dispositivos (operação)" })).not.toHaveAttribute("aria-current");
  });

  it("telas de Operação continuam ativas nas rotas atuais", () => {
    renderAt("/dispositivos/SNR-001");
    expect(within(screen.getByRole("navigation", { name: "Operação" })).getByRole("link", { name: "Dispositivos" })).toHaveAttribute("aria-current", "page");
  });

  it("fora dos painéis segue a preferência salva (padrão produtor)", () => {
    const { unmount } = renderAt("/alertas");
    expect(screen.getByRole("navigation", { name: "Painel do Produtor" })).toBeInTheDocument();
    unmount();
    localStorage.setItem("vs-profile", "admin");
    renderAt("/alertas");
    expect(screen.getByRole("navigation", { name: "Painel do Administrador" })).toBeInTheDocument();
  });

  it("Configurações e Perfil são links reais e marcam a página atual", () => {
    renderAt("/");
    expect(screen.getByRole("link", { name: "Configurações" })).toHaveAttribute("href", "/configuracoes");
    expect(screen.getByRole("link", { name: "Perfil" })).toHaveAttribute("href", "/perfil");
    expect(screen.queryByRole("link", { name: /indisponível nesta etapa/ })).toBeNull();
  });
  it.each([["/configuracoes", "Configurações"], ["/perfil", "Perfil"]])("%s deixa %s ativo", (path, name) => {
    renderAt(path);
    expect(screen.getByRole("link", { name })).toHaveAttribute("aria-current", "page");
  });
});
