import { fireEvent, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";

const nav = vi.hoisted(() => ({ push: vi.fn(), pathname: "/login" }));
vi.mock("next/navigation", () => ({ usePathname: () => nav.pathname, useRouter: () => ({ push: nav.push }) }));
vi.mock("next/image", () => ({ default: ({ alt }: { alt: string }) => <span role="img" aria-label={alt} /> }));

import { ProfileProvider } from "@/components/providers/ProfileProvider";
import { ThemeProvider } from "@/components/providers/ThemeProvider";
import { LoginScreen } from "./LoginScreen";
import { SettingsPanel } from "./SettingsPanel";
import { ProfilePanel } from "./ProfilePanel";

const wrap = (ui: React.ReactElement) => render(<ThemeProvider><ProfileProvider>{ui}</ProfileProvider></ThemeProvider>);
beforeEach(() => { nav.push.mockClear(); try { localStorage.clear(); } catch {} });

describe("LoginScreen (demonstrativa)", () => {
  it("tem um único h1, aviso de que não há autenticação real e campos rotulados", () => {
    wrap(<LoginScreen />);
    expect(screen.getAllByRole("heading", { level: 1 })).toHaveLength(1);
    expect(screen.getByRole("note")).toHaveTextContent("não há autenticação real");
    expect(screen.getByLabelText(/E-mail/)).toBeInTheDocument();
    expect(screen.getByLabelText(/Senha/)).toHaveAttribute("type", "password");
  });
  it("campos vazios mostram erros e não navegam", async () => {
    wrap(<LoginScreen />);
    await userEvent.click(screen.getByRole("button", { name: "Entrar na demonstração" }));
    expect(screen.getByText("Informe o e-mail.")).toBeInTheDocument();
    expect(screen.getByText("Informe a senha.")).toBeInTheDocument();
    expect(nav.push).not.toHaveBeenCalled();
  });
  it("depois de um envio inválido, o foco vai ao primeiro campo com erro", async () => {
    wrap(<LoginScreen />);
    await userEvent.click(screen.getByRole("button", { name: "Entrar na demonstração" }));
    await vi.waitFor(() => expect(screen.getByLabelText(/E-mail/)).toHaveFocus());
  });
  it("e-mail inválido é recusado", async () => {
    wrap(<LoginScreen />);
    await userEvent.type(screen.getByLabelText(/E-mail/), "abc");
    await userEvent.type(screen.getByLabelText(/Senha/), "x");
    await userEvent.click(screen.getByRole("button", { name: "Entrar na demonstração" }));
    expect(screen.getByRole("alert")).toHaveTextContent("Informe um e-mail válido");
    expect(nav.push).not.toHaveBeenCalled();
  });
  it("mostrar/ocultar senha alterna o tipo do campo", async () => {
    wrap(<LoginScreen />);
    await userEvent.click(screen.getByRole("button", { name: "Mostrar senha" }));
    expect(screen.getByLabelText(/Senha/)).toHaveAttribute("type", "text");
    expect(screen.getByRole("button", { name: "Ocultar senha" })).toHaveAttribute("aria-pressed", "true");
  });
  it.each([["Analista", "/analista"], ["Administrador", "/admin"], ["Produtor", "/produtor"]])("entrar como %s leva a %s e grava o perfil", async (label, home) => {
    wrap(<LoginScreen />);
    await userEvent.click(screen.getByRole("button", { name: new RegExp(label) }));
    await userEvent.type(screen.getByLabelText(/E-mail/), "alguem@exemplo.com");
    await userEvent.type(screen.getByLabelText(/Senha/), "qualquer");
    await userEvent.click(screen.getByRole("button", { name: "Entrar na demonstração" }));
    expect(nav.push).toHaveBeenCalledWith(home);
    expect(localStorage.getItem("vs-profile")).toBe({ "/analista": "analista", "/admin": "admin", "/produtor": "produtor" }[home]);
  });
});

describe("SettingsPanel", () => {
  it("troca o tema e o perfil, e restaura o padrão", async () => {
    wrap(<SettingsPanel />);
    const tema = screen.getByRole("group", { name: "Tema" });
    await userEvent.click(within(tema).getByRole("button", { name: /Claro/ }));
    expect(document.documentElement.getAttribute("data-theme")).toBe("light");
    await userEvent.click(within(screen.getByRole("group", { name: "Perfil demonstrativo" })).getByRole("button", { name: /Administrador/ }));
    expect(localStorage.getItem("vs-profile")).toBe("admin");
    await userEvent.click(screen.getByRole("button", { name: "Restaurar preferências" }));
    expect(document.documentElement.getAttribute("data-theme")).toBe("dark");
    expect(localStorage.getItem("vs-profile")).toBe("produtor");
    expect(screen.getByRole("status")).toHaveTextContent("Preferências restauradas");
  });
  it("diz com clareza o que não existe nesta versão", () => {
    wrap(<SettingsPanel />);
    const sobre = screen.getByRole("region", { name: "Sobre esta versão" });
    expect(sobre).toHaveTextContent("Não existem nesta versão");
    expect(sobre).toHaveTextContent("Ainda não integrado");
  });
});

describe("ProfilePanel", () => {
  it("mostra o perfil atual como demonstrativo, sem dados pessoais, e atalhos do painel", () => {
    wrap(<ProfilePanel />);
    expect(screen.getByRole("heading", { level: 2, name: /Produtor/ })).toBeInTheDocument();
    expect(screen.getByText(/sem e-mail, senha ou conta real/)).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Clima" })).toHaveAttribute("href", "/produtor/clima");
    expect(screen.getByRole("link", { name: /Voltar à tela de entrada/ })).toHaveAttribute("href", "/login");
  });
  it("trocar de perfil atualiza o painel mostrado", async () => {
    wrap(<ProfilePanel />);
    fireEvent.click(within(screen.getByRole("group", { name: "Trocar de perfil demonstrativo" })).getByRole("button", { name: /Analista/ }));
    expect(await screen.findByRole("heading", { level: 2, name: /Analista/ })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Histórico" })).toHaveAttribute("href", "/analista/historico");
  });
});
