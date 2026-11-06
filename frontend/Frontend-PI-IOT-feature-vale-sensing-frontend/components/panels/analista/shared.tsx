import Link from "next/link";
import type { ReactNode } from "react";
import { PageHeader } from "@/components/shell/PageHeader";
import { ChipLink } from "@/components/ui/ChipLink";
import { StateView } from "@/components/status/StateView";
import type { Envelope } from "@/lib/data";
import { fmtDateTime, type ViewState } from "./view";

/** Corpo da página. A faixa de perfil demonstrativo vem do shell (PanelNotice); `notice` é um aviso
 *  adicional, usado só onde o texto do shell não basta (ex.: mercado). Não emite h1 (vem do PageHeader). */
export function AnalystBody({ children, notice }: { children: ReactNode; notice?: string }) {
  return (
    <div className="vs-page">
      <div className="vs-an">
        {notice && <p className="vs-an-notice" role="note"><span aria-hidden="true">ⓘ </span>{notice}</p>}
        {children}
      </div>
    </div>
  );
}

export interface FilterGroup { label: string; options: { label: string; href: string; active: boolean }[] }

export function FilterBar({ groups, help }: { groups: FilterGroup[]; help?: string }) {
  return (
    <nav className="vs-an-filters" aria-label="Filtros da página">
      {groups.map((g) => (
        <div key={g.label} className="vs-an-filters__group" role="group" aria-label={g.label}>
          <span className="vs-an-filters__label" aria-hidden="true">{g.label}</span>
          <div className="vs-an-filters__opts">
            {g.options.map((o) => <ChipLink key={o.label} href={o.href} active={o.active} scroll={false}>{o.label}</ChipLink>)}
          </div>
        </div>
      ))}
      {help && <p className="vs-an-filters__help">{help}</p>}
    </nav>
  );
}

export function Band({ labelledBy, children }: { labelledBy: string; children: ReactNode }) {
  return <section className="vs-an-band" aria-labelledby={labelledBy}>{children}</section>;
}

/** Aviso de dado desatualizado (estado "stale"): texto, não só cor. */
export function StaleNote({ asOf }: { asOf: string }) {
  return <p className="vs-an-stale" role="status">Dados desatualizados · referência {fmtDateTime(asOf)}. Podem estar defasados.</p>;
}

/** Erro de bloco com link de nova tentativa (mesma URL, Server Component). */
export function ErrorBlock({ message, retryHref }: { message?: string; retryHref: string }) {
  return (
    <div className="vs-an-error" role="alert">
      <p>{message ?? "Não foi possível carregar os dados agora. Tente novamente em instantes."}</p>
      <Link className="vs-btn vs-btn--secondary" href={retryHref} replace scroll={false}>Tentar novamente</Link>
    </div>
  );
}

/** Decide o que mostrar no lugar do conteúdo quando o estado não é ok/stale. Devolve null se o conteúdo deve ser exibido. */
export function BlockGate<T>({ state, env, empty, retryHref, children }: { state: ViewState; env: Envelope<T>; empty: string; retryHref: string; children: ReactNode }) {
  if (state === "loading") return <StateView kind="loading" height={160} />;
  if (state === "error") return <ErrorBlock message={env.error?.message} retryHref={retryHref} />;
  if (state === "empty") return <StateView kind="empty" message={empty} />;
  return (
    <>
      {state === "stale" && <StaleNote asOf={env.asOf} />}
      {env.provenance.source !== 'mock' && <p className="vs-an-notice" role="note">{env.provenance.status === 'demo' ? 'Dados simulados · ' : ''}{env.provenance.note}</p>}
      {children}
    </>
  );
}

/** Esqueleto de rota (loading.tsx). */
export function AnalystLoading({ label, heading }: { label: string; heading: string }) {
  return (
    <>
    <PageHeader title={heading} />
    <div className="vs-page" aria-busy="true">
      <div className="vs-an">
        <p className="vs-sr" role="status">{label}</p>
        <div className="vs-skeleton" style={{ height: 40 }} />
        <div className="vs-skeleton" style={{ height: 96 }} />
        <div className="vs-skeleton" style={{ height: 260 }} />
      </div>
    </div>
    </>
  );
}
