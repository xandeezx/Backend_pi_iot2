"use client";
import Link from "next/link";
import { useId, useState, type ReactNode } from "react";
import { Pagination } from "@/components/ui/Pagination";
import { StateView } from "@/components/status/StateView";
import { cx } from "@/lib/cx";

export interface DataColumn<T> {
  key: string;
  header: string;
  /** conteúdo da célula; padrão: row[key] como texto (null/undefined => "—") */
  render?: (row: T) => ReactNode;
  align?: "left" | "right" | "center";
  sortable?: boolean;
  /** valor usado na ordenação (número ou texto); padrão: row[key] */
  sortValue?: (row: T) => string | number | null | undefined;
  /** largura CSS da coluna no desktop (ex.: "120px") */
  width?: string;
  /** rótulo do campo no layout de cartões (mobile); "" omite o rótulo. Padrão: header */
  mobileLabel?: string;
}
export interface DataTableProps<T> {
  columns: DataColumn<T>[];
  rows: T[];
  rowKey: (row: T) => string;
  /** legenda da tabela (visualmente oculta, lida por leitores de tela) */
  caption: string;
  initialSort?: { key: string; dir: "asc" | "desc" };
  emptyMessage: string;
  /** link na primeira célula (navegação acessível); tem prioridade sobre onRowActivate para o destino */
  rowHref?: (row: T) => string;
  /** botão na primeira célula; se houver rowHref também é chamado no clique */
  onRowActivate?: (row: T) => void;
  /** habilita paginação (usa Pagination) quando há mais linhas que a página */
  pageSize?: number;
}

type Sort = { key: string; dir: "asc" | "desc" } | null;
const cell = (v: unknown): ReactNode => (v === null || v === undefined || v === "" ? "—" : typeof v === "number" || typeof v === "string" ? v : String(v));
const rawOf = <T,>(c: DataColumn<T>, r: T) => (c.sortValue ? c.sortValue(r) : (r as Record<string, unknown>)[c.key]) as string | number | null | undefined;
const cmp = (a: string | number | null | undefined, b: string | number | null | undefined): number => {
  const an = a === null || a === undefined || (typeof a === "number" && Number.isNaN(a));
  const bn = b === null || b === undefined || (typeof b === "number" && Number.isNaN(b));
  if (an || bn) return an === bn ? 0 : an ? 1 : -1; // vazios sempre por último (tratado fora da inversão)
  if (typeof a === "number" && typeof b === "number") return a - b;
  return String(a).localeCompare(String(b), "pt-BR", { numeric: true, sensitivity: "base" });
};

/**
 * Tabela semântica ordenável, com paginação opcional e cartões empilhados abaixo de 768px.
 * Ordenação: botão no <th> (aria-sort). No mobile o cabeçalho some e um seletor "Ordenar por" assume.
 * Linhas navegáveis: link/botão na PRIMEIRA célula (nunca onClick em <tr>). Vazios ficam sempre por último.
 */
export function DataTable<T>({ columns, rows, rowKey, caption, initialSort, emptyMessage, rowHref, onRowActivate, pageSize }: DataTableProps<T>) {
  const [sort, setSort] = useState<Sort>(initialSort ?? null);
  const [page, setPage] = useState(1);
  const uid = useId();

  if (rows.length === 0) return <StateView kind="empty" message={emptyMessage} />;

  const col = sort ? columns.find((c) => c.key === sort.key && c.sortable) : undefined;
  const sorted = col && sort
    ? rows.map((r, i) => ({ r, i })).sort((x, y) => {
        const a = rawOf(col, x.r), b = rawOf(col, y.r);
        const empty = (v: unknown) => v === null || v === undefined || (typeof v === "number" && Number.isNaN(v));
        if (empty(a) || empty(b)) return cmp(a, b) || x.i - y.i;
        return (sort.dir === "asc" ? 1 : -1) * cmp(a, b) || x.i - y.i;
      }).map((x) => x.r)
    : rows;

  const pages = pageSize && pageSize > 0 ? Math.max(1, Math.ceil(sorted.length / pageSize)) : 1;
  const cur = Math.min(Math.max(page, 1), pages);
  const view = pageSize && pageSize > 0 ? sorted.slice((cur - 1) * pageSize, cur * pageSize) : sorted;

  const toggle = (key: string) => { setSort((s) => (s && s.key === key ? { key, dir: s.dir === "asc" ? "desc" : "asc" } : { key, dir: "asc" })); setPage(1); };
  const sortable = columns.filter((c) => c.sortable);
  const ariaSort = (c: DataColumn<T>) => (!c.sortable ? undefined : sort?.key === c.key ? (sort.dir === "asc" ? "ascending" : "descending") : "none");

  const first = (row: T, content: ReactNode): ReactNode => {
    const href = rowHref?.(row);
    if (href) return <Link href={href} className="vs-dt__rowlink" onClick={onRowActivate ? () => onRowActivate(row) : undefined}>{content}</Link>;
    if (onRowActivate) return <button type="button" className="vs-dt__rowlink" onClick={() => onRowActivate(row)}>{content}</button>;
    return content;
  };

  return (
    <div className="vs-dt">
      {sortable.length > 0 && (
        <div className="vs-dt__msort">
          <label htmlFor={`${uid}-sort`} className="vs-dt__msortl">Ordenar por</label>
          <select id={`${uid}-sort`} className="vs-field__control vs-field__select" value={col ? col.key : ""} onChange={(e) => { const k = e.target.value; setSort(k ? { key: k, dir: "asc" } : null); setPage(1); }}>
            <option value="">Ordem original</option>
            {sortable.map((c) => <option key={c.key} value={c.key}>{c.header}</option>)}
          </select>
          {col && sort && (
            <button type="button" className="vs-btn vs-btn--secondary" onClick={() => toggle(col.key)}>
              {sort.dir === "asc" ? "Ordem crescente" : "Ordem decrescente"}
            </button>
          )}
        </div>
      )}
      <div className="vs-dt__wrap" role="region" aria-label={caption} tabIndex={0}>
        <table className="vs-dt__table">
          <caption className="vs-sr">{caption}</caption>
          <thead>
            <tr>
              {columns.map((c) => (
                <th key={c.key} scope="col" aria-sort={ariaSort(c)} style={{ width: c.width, textAlign: c.align }}>
                  {c.sortable
                    ? <button type="button" className="vs-dt__sort" onClick={() => toggle(c.key)}>{c.header}<span className="vs-dt__arrow" aria-hidden="true">{sort?.key === c.key ? (sort.dir === "asc" ? "▲" : "▼") : "↕"}</span></button>
                    : c.header}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {view.map((row) => (
              <tr key={rowKey(row)}>
                {columns.map((c, ci) => {
                  const content = c.render ? c.render(row) : cell((row as Record<string, unknown>)[c.key]);
                  return (
                    <td key={c.key} data-label={c.mobileLabel ?? c.header} className={cx(c.align && `is-${c.align}`)} style={{ textAlign: c.align }}>
                      {ci === 0 ? first(row, content) : content}
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {pages > 1 && (
        <div className="vs-dt__foot">
          <span className="vs-dt__count" role="status">Exibindo {(cur - 1) * (pageSize ?? 0) + 1}–{Math.min(cur * (pageSize ?? 0), sorted.length)} de {sorted.length}</span>
          <Pagination page={cur} pages={pages} onPage={setPage} />
        </div>
      )}
    </div>
  );
}
