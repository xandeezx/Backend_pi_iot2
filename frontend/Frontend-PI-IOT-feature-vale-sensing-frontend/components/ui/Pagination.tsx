import { cx } from "@/lib/cx";

export function Pagination({ page, pages, onPage }: { page: number; pages: number; onPage: (p: number) => void }) {
  return (
    <nav className="vs-pagination" aria-label="Paginação">
      <button type="button" className="vs-pg" disabled={page <= 1} onClick={() => onPage(page - 1)}>Anterior</button>
      {Array.from({ length: pages }, (_, i) => i + 1).map((p) => (
        <button key={p} type="button" className={cx("vs-pg", p === page && "is-active")} aria-current={p === page ? "page" : undefined} aria-label={`Página ${p}`} onClick={() => onPage(p)}>{p}</button>
      ))}
      <button type="button" className="vs-pg" disabled={page >= pages} onClick={() => onPage(page + 1)}>Próxima</button>
    </nav>
  );
}
