import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
import { describe, expect, it, vi } from "vitest";
import { DemoTag } from "./DemoTag";
import { ChipLink } from "./ChipLink";
import { SectionHeader } from "./SectionHeader";
import { TextField } from "./TextField";
import { SelectField } from "./SelectField";
import { FormActions } from "./FormActions";

describe("DemoTag", () => {
  it("mostra texto e descrição acessível de dado simulado", () => {
    const { container } = render(<DemoTag />);
    expect(screen.getByText("Demonstração")).toBeInTheDocument();
    expect(container.textContent).toContain("dados simulados para demonstração");
    expect(container.firstElementChild).toHaveAttribute("title", "Dados simulados para demonstração");
  });
  it("aceita rótulo e title próprios", () => {
    render(<DemoTag label="Simulado" title="X" />);
    expect(screen.getByText("Simulado").closest("span")).toHaveAttribute("title", "X");
  });
});

describe("ChipLink", () => {
  it("é link com aria-current quando ativo", () => {
    render(<><ChipLink href="?cultura=uva" active>Uva</ChipLink><ChipLink href="?cultura=manga">Manga</ChipLink></>);
    const uva = screen.getByRole("link", { name: "Uva" });
    expect(uva).toHaveAttribute("href", "?cultura=uva");
    expect(uva).toHaveAttribute("aria-current", "true");
    expect(uva).toHaveClass("is-active");
    expect(screen.getByRole("link", { name: "Manga" })).not.toHaveAttribute("aria-current");
  });
});

describe("SectionHeader", () => {
  it("usa h2 por padrão, h3 quando pedido, e mostra DemoTag e ações", () => {
    const { rerender } = render(<SectionHeader title="Clima" subtitle="Últimos 30 dias" demo actions={<button>Filtrar</button>} />);
    expect(screen.getByRole("heading", { level: 2, name: "Clima" })).toBeInTheDocument();
    expect(screen.getByText("Últimos 30 dias")).toBeInTheDocument();
    expect(screen.getByText("Demonstração")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Filtrar" })).toBeInTheDocument();
    rerender(<SectionHeader title="Clima" level={3} id="x" />);
    expect(screen.getByRole("heading", { level: 3, name: "Clima" })).toHaveAttribute("id", "x");
    expect(screen.queryByText("Demonstração")).not.toBeInTheDocument();
  });
});

function Harness({ error, hint }: { error?: string; hint?: string }) {
  const [v, setV] = useState("");
  return <TextField label="Nome" name="nome" value={v} onChange={setV} error={error} hint={hint} required />;
}

describe("TextField", () => {
  it("associa rótulo, é controlado e recebe o texto", async () => {
    render(<Harness />);
    const input = screen.getByLabelText("Nome");
    await userEvent.type(input, "Ana");
    expect(input).toHaveValue("Ana");
    expect(input).toHaveAttribute("aria-required", "true");
    expect(input).not.toHaveAttribute("aria-invalid");
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
  });
  it("com erro: aria-invalid, aria-describedby (dica + erro) e role=alert", () => {
    render(<Harness error="Informe o nome" hint="Nome completo" />);
    const input = screen.getByLabelText("Nome");
    expect(input).toHaveAttribute("aria-invalid", "true");
    expect(screen.getByRole("alert")).toHaveTextContent("Informe o nome");
    expect(input).toHaveAccessibleDescription(/Nome completo/);
    expect(input).toHaveAccessibleDescription(/Informe o nome/);
  });
});

describe("SelectField", () => {
  it("renderiza opções, chama onChange com o valor e mostra erro", async () => {
    const onChange = vi.fn();
    render(<SelectField label="Perfil" name="p" value="" onChange={onChange} placeholder="Selecione…" options={[{ value: "a", label: "Analista" }, { value: "b", label: "Produtor" }]} error="Escolha um perfil" />);
    const sel = screen.getByLabelText("Perfil");
    expect(sel).toHaveAttribute("aria-invalid", "true");
    expect(screen.getByRole("alert")).toHaveTextContent("Escolha um perfil");
    await userEvent.selectOptions(sel, "b");
    expect(onChange).toHaveBeenCalledWith("b");
    expect(screen.getAllByRole("option")).toHaveLength(3);
  });
});

describe("FormActions", () => {
  it("renderiza os botões filhos", () => {
    render(<FormActions><button>Salvar</button><button>Cancelar</button></FormActions>);
    expect(screen.getAllByRole("button")).toHaveLength(2);
  });
});
