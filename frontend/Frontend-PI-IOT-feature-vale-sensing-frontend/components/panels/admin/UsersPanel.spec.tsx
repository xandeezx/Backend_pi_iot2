import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import type { UserRecord } from "@/lib/data";
import { UsersPanel } from "./UsersPanel";
import { UsersProvider, usersReducer } from "./UsersProvider";

const seed: UserRecord[] = [
  { id: "u1", name: "Usuário Demo 1", email: "demo1@exemplo.invalid", profile: "produtor", status: "ativo", createdAt: "2026-01-01T00:00:00Z", lastAccess: null },
  { id: "u2", name: "Usuário Demo 2", email: "demo2@exemplo.invalid", profile: "analista", status: "pendente", createdAt: "2026-02-01T00:00:00Z", lastAccess: null },
];
const setup = (initial = seed) => render(<UsersProvider initial={initial}><UsersPanel /></UsersProvider>);
const open = () => userEvent.click(screen.getByRole("button", { name: "Novo usuário (demonstração)" }));

describe("UsersPanel", () => {
  it("identifica demonstração e lista usuários em tabela", () => {
    setup();
    expect(screen.getAllByText(/Demonstração/).length).toBeGreaterThan(0);
    expect(screen.getByRole("table", { name: "Usuários de demonstração" })).toBeInTheDocument();
    expect(screen.getByText("Usuário Demo 1")).toBeInTheDocument();
  });

  it("formulário inválido mostra erros acessíveis e não adiciona", async () => {
    setup();
    await open();
    await userEvent.click(screen.getByRole("button", { name: "Adicionar à lista (demonstração)" }));
    const nome = screen.getByLabelText(/Nome completo/);
    expect(nome).toHaveAttribute("aria-invalid", "true");
    expect(nome).toHaveAccessibleDescription(/Informe o nome/);
    expect(screen.getAllByRole("alert").some((a) => /Corrija 2 campos/.test(a.textContent ?? ""))).toBe(true);
    expect(screen.queryByText("Novo · não salvo")).not.toBeInTheDocument();
  });

  it("rejeita e-mail duplicado", async () => {
    setup();
    await open();
    await userEvent.type(screen.getByLabelText(/Nome completo/), "Maria Teste");
    await userEvent.type(screen.getByLabelText(/E-mail/), "DEMO1@exemplo.invalid");
    await userEvent.click(screen.getByRole("button", { name: "Adicionar à lista (demonstração)" }));
    expect(screen.getByText(/já está na lista/)).toBeInTheDocument();
  });

  it("formulário válido adiciona usuário marcado como não salvo", async () => {
    setup();
    await open();
    await userEvent.type(screen.getByLabelText(/Nome completo/), "Maria Teste");
    await userEvent.type(screen.getByLabelText(/E-mail/), "maria@exemplo.invalid");
    await userEvent.selectOptions(screen.getByLabelText(/Perfil/), "analista");
    await userEvent.click(screen.getByRole("button", { name: "Adicionar à lista (demonstração)" }));
    expect(screen.getByText("Maria Teste")).toBeInTheDocument();
    expect(screen.getByText("Novo · não salvo")).toBeInTheDocument();
    expect(screen.queryByRole("form")).not.toBeInTheDocument();
  });

  it("Esc fecha o formulário", async () => {
    setup();
    await open();
    await userEvent.keyboard("{Escape}");
    expect(screen.queryByLabelText(/Nome completo/)).not.toBeInTheDocument();
  });

  it("edita e remove com confirmação", async () => {
    setup();
    await userEvent.click(screen.getByRole("button", { name: "Editar Usuário Demo 2" }));
    const nome = screen.getByLabelText(/Nome completo/);
    await userEvent.clear(nome);
    await userEvent.type(nome, "Nome Editado");
    await userEvent.click(screen.getByRole("button", { name: "Salvar alterações (demonstração)" }));
    expect(screen.getByText("Nome Editado")).toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: "Remover Nome Editado" }));
    const dlg = screen.getByRole("alertdialog");
    expect(within(dlg).getByRole("button", { name: "Cancelar" })).toHaveFocus();
    await userEvent.click(within(dlg).getByRole("button", { name: "Remover" }));
    expect(screen.queryByText("Nome Editado")).not.toBeInTheDocument();
  });

  it("filtra por perfil e mostra vazio com limpar filtros", async () => {
    setup();
    await userEvent.click(screen.getByRole("button", { name: "Administrador" }));
    expect(screen.getByText("Nenhum usuário com estes filtros.")).toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: "Limpar filtros" }));
    expect(screen.getByText("Usuário Demo 1")).toBeInTheDocument();
  });

  it("lista vazia mostra orientação", () => {
    setup([]);
    expect(screen.getByText(/A lista está vazia/)).toBeInTheDocument();
  });
});

describe("usersReducer", () => {
  it("add/update/remove", () => {
    const a = usersReducer(seed, { type: "add", user: { ...seed[0], id: "n", local: true } });
    expect(a[0].id).toBe("n");
    const b = usersReducer(a, { type: "update", id: "u1", value: { name: "X Y Z", email: "x@y.invalid", profile: "analista", status: "inativo" } });
    expect(b.find((u) => u.id === "u1")).toMatchObject({ name: "X Y Z", edited: true });
    expect(usersReducer(b, { type: "remove", id: "n" })).toHaveLength(2);
  });
});
