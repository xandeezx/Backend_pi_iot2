import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

const nav = vi.hoisted(() => ({ pathname: "/" }));
vi.mock("next/navigation", () => ({ usePathname: () => nav.pathname, useRouter: () => ({ push: vi.fn() }) }));
vi.mock("./Sidebar", () => ({ Sidebar: () => <aside aria-label="Navegação principal" /> }));
vi.mock("./MobileNav", () => ({ MobileNav: () => <nav aria-label="Barra inferior" /> }));
import { AppShell } from "./AppShell";

describe("AppShell", () => {
  it("rotas normais têm menu lateral e barra inferior", () => {
    nav.pathname = "/produtor";
    render(<AppShell><p>conteúdo</p></AppShell>);
    expect(screen.getByRole("complementary", { name: "Navegação principal" })).toBeInTheDocument();
    expect(screen.getByRole("navigation", { name: "Barra inferior" })).toBeInTheDocument();
  });
  it("/login ocupa a tela inteira, sem menu", () => {
    nav.pathname = "/login";
    render(<AppShell><p>entrar</p></AppShell>);
    expect(screen.queryByRole("complementary")).toBeNull();
    expect(screen.queryByRole("navigation")).toBeNull();
    expect(screen.getByRole("main")).toHaveTextContent("entrar");
  });
});

describe("AppShell — assistente virtual", () => {
  it("o botão do assistente aparece nas telas com menu e NÃO aparece no /login", () => {
    nav.pathname = "/produtor";
    const { unmount } = render(<AppShell><p>x</p></AppShell>);
    expect(screen.getByRole("button", { name: /assistente virtual/i })).toBeInTheDocument();
    unmount();
    nav.pathname = "/login";
    render(<AppShell><p>x</p></AppShell>);
    expect(screen.queryByRole("button", { name: /assistente virtual/i })).toBeNull();
  });
});
