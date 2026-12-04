import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import type { ReactElement } from "react";

vi.mock("@/components/shell/PageHeader", () => ({ PageHeader: ({ title }: { title: string }) => <h1>{title}</h1> }));

import Painel from "./(painel)/page";
import Dispositivos from "./dispositivos/(lista)/page";
import Usuarios from "./usuarios/page";
import Perfis from "./perfis/page";
import Relatorios from "./relatorios/page";

type P = (p: { searchParams: Promise<Record<string, string>> }) => Promise<ReactElement>;
const pages: [string, P][] = [["Painel", Painel as P], ["Dispositivos", Dispositivos as P], ["Usuários", Usuarios as P], ["Perfis", Perfis as P], ["Relatórios", Relatorios as P]];

describe.each(pages)("/admin %s", (title, Page) => {
  it("tem um único h1 e identifica a demonstração", async () => {
    render(await Page({ searchParams: Promise.resolve({}) }));
    expect(screen.getAllByRole("heading", { level: 1 })).toHaveLength(1);
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent(title);
    expect(screen.getAllByText(/demonstra|simulad/i).length).toBeGreaterThan(0);
  });
  it("não afirma controle de acesso real", async () => {
    const { container } = render(await Page({ searchParams: Promise.resolve({}) }));
    expect(container.textContent).not.toMatch(/autenticad|sessão ativa|login realizado/i);
  });
});
