import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { DataTable, type DataColumn } from "./DataTable";

interface Row { id: string; nome: string; area: number | null }
const rows: Row[] = [
  { id: "1", nome: "Carlos", area: 30 },
  { id: "2", nome: "Ana", area: 12 },
  { id: "3", nome: "Bruno", area: null },
  { id: "4", nome: "Diana", area: 45 },
  { id: "5", nome: "Eva", area: 8 },
];
const columns: DataColumn<Row>[] = [
  { key: "nome", header: "Nome", sortable: true },
  { key: "area", header: "Área (ha)", sortable: true, align: "right", render: (r) => (r.area === null ? "—" : `${r.area} ha`) },
];
const names = () => within(screen.getAllByRole("rowgroup")[1]).getAllByRole("row").map((r) => within(r).getAllByRole("cell")[0].textContent);

describe("DataTable", () => {
  it("é tabela semântica com legenda e cabeçalhos de coluna", () => {
    render(<DataTable columns={columns} rows={rows} rowKey={(r) => r.id} caption="Produtores" emptyMessage="Nada" />);
    expect(screen.getByRole("table", { name: "Produtores" })).toBeInTheDocument();
    expect(screen.getAllByRole("columnheader")).toHaveLength(2);
    expect(names()).toEqual(["Carlos", "Ana", "Bruno", "Diana", "Eva"]);
  });

  it("ordena por botões com aria-sort e seta; vazios ficam por último", async () => {
    render(<DataTable columns={columns} rows={rows} rowKey={(r) => r.id} caption="P" emptyMessage="Nada" />);
    const th = screen.getByRole("columnheader", { name: /Nome/ });
    expect(th).toHaveAttribute("aria-sort", "none");
    await userEvent.click(within(th).getByRole("button", { name: /Nome/ }));
    expect(th).toHaveAttribute("aria-sort", "ascending");
    expect(names()).toEqual(["Ana", "Bruno", "Carlos", "Diana", "Eva"]);
    await userEvent.click(within(th).getByRole("button"));
    expect(th).toHaveAttribute("aria-sort", "descending");
    expect(names()).toEqual(["Eva", "Diana", "Carlos", "Bruno", "Ana"]);
    const ta = screen.getByRole("columnheader", { name: /Área/ });
    await userEvent.click(within(ta).getByRole("button"));
    expect(names()).toEqual(["Eva", "Ana", "Carlos", "Diana", "Bruno"]);
    await userEvent.click(within(ta).getByRole("button"));
    expect(names()).toEqual(["Diana", "Carlos", "Ana", "Eva", "Bruno"]);
    expect(th).toHaveAttribute("aria-sort", "none");
  });

  it("initialSort e cartões mobile: cada célula tem data-label", () => {
    const { container } = render(<DataTable columns={columns} rows={rows} rowKey={(r) => r.id} caption="P" emptyMessage="Nada" initialSort={{ key: "area", dir: "desc" }} />);
    expect(names()[0]).toBe("Diana");
    expect([...container.querySelectorAll("tbody tr:first-child td")].map((td) => td.getAttribute("data-label"))).toEqual(["Nome", "Área (ha)"]);
  });

  it("seletor 'Ordenar por' (mobile) altera a ordenação", async () => {
    render(<DataTable columns={columns} rows={rows} rowKey={(r) => r.id} caption="P" emptyMessage="Nada" />);
    await userEvent.selectOptions(screen.getByLabelText("Ordenar por"), "nome");
    expect(names()[0]).toBe("Ana");
    await userEvent.click(screen.getByRole("button", { name: "Ordem crescente" }));
    expect(names()[0]).toBe("Eva");
  });

  it("pagina com Pagination e reinicia a página ao ordenar", async () => {
    render(<DataTable columns={columns} rows={rows} rowKey={(r) => r.id} caption="P" emptyMessage="Nada" pageSize={2} />);
    expect(names()).toEqual(["Carlos", "Ana"]);
    expect(screen.getByRole("status")).toHaveTextContent("Exibindo 1–2 de 5");
    await userEvent.click(screen.getByRole("button", { name: "Próxima" }));
    expect(names()).toEqual(["Bruno", "Diana"]);
    await userEvent.click(screen.getByRole("button", { name: "Página 3" }));
    expect(names()).toEqual(["Eva"]);
    expect(screen.getByRole("status")).toHaveTextContent("Exibindo 5–5 de 5");
    await userEvent.click(within(screen.getByRole("columnheader", { name: /Nome/ })).getByRole("button"));
    expect(names()).toEqual(["Ana", "Bruno"]);
  });

  it("linhas navegáveis: link ou botão na primeira célula", async () => {
    const onActivate = vi.fn();
    const { rerender } = render(<DataTable columns={columns} rows={rows} rowKey={(r) => r.id} caption="P" emptyMessage="Nada" rowHref={(r) => `/p/${r.id}`} />);
    expect(screen.getByRole("link", { name: "Ana" })).toHaveAttribute("href", "/p/2");
    expect(screen.getAllByRole("link")).toHaveLength(5);
    rerender(<DataTable columns={columns} rows={rows} rowKey={(r) => r.id} caption="P" emptyMessage="Nada" onRowActivate={onActivate} />);
    await userEvent.click(screen.getByRole("button", { name: "Ana" }));
    expect(onActivate).toHaveBeenCalledWith(rows[1]);
    expect(screen.getAllByRole("row")[1]).not.toHaveAttribute("onclick");
  });

  it("estado vazio usa StateView com a mensagem", () => {
    render(<DataTable columns={columns} rows={[]} rowKey={(r) => r.id} caption="P" emptyMessage="Nenhum produtor encontrado" />);
    expect(screen.getByRole("status")).toHaveTextContent("Nenhum produtor encontrado");
    expect(screen.queryByRole("table")).not.toBeInTheDocument();
  });
});
