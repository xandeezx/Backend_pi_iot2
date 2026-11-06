import Link from "next/link";
import type { ReactNode } from "react";
import type { Envelope } from "@/lib/data";
import { StateView } from "@/components/status/StateView";
import { PageHeader } from "@/components/shell/PageHeader";
import { fmtDateTime } from "./format";

/** Bloco de erro de leitura (Server Component): link "Tentar novamente" recarrega a mesma rota. */
export function ErrorBlock({ message, retryHref }: { message?: string; retryHref: string }) {
  return (
    <StateView kind="error" message={message ?? "Não foi possível carregar os dados agora. Tente novamente em instantes."}>
      <Link href={retryHref} className="vs-btn vs-btn--secondary">Tentar novamente</Link>
    </StateView>
  );
}

/** Aviso de dado desatualizado (envelope stale). Texto + cor de aviso; nunca só cor. */
export function StaleNote({ env }: { env: Envelope<unknown> }) {
  if (env.provenance.status !== "stale") return null;
  return <p className="vs-adm-stale" role="status">Atualizado em {fmtDateTime(env.asOf)} · pode estar defasado</p>;
}

/**
 * Resolve o envelope em: erro, vazio, ou conteúdo (com aviso de stale). `isEmpty` decide o vazio.
 */
export function EnvelopeGate<T>({ env, retryHref, isEmpty, emptyMessage, children }: {
  env: Envelope<T>; retryHref: string; isEmpty?: (d: T) => boolean; emptyMessage: string; children: (data: T) => ReactNode;
}) {
  if (env.error || env.data === null) return <ErrorBlock message={env.error?.message} retryHref={retryHref} />;
  if (isEmpty?.(env.data)) return <StateView kind="empty" message={emptyMessage} />;
  return <><StaleNote env={env} />{env.provenance.source !== 'mock' && <p className="vs-adm-note" role="note">{env.provenance.status === 'demo' ? 'Dados simulados · ' : ''}{env.provenance.note}</p>}{children(env.data)}</>;
}

export function AdminLoading({ title, subtitle }: { title: string; subtitle?: string }) {
  return (
    <>
      <PageHeader title={title} subtitle={subtitle} />
      <div className="vs-page vs-adm" aria-busy="true">
        <div className="vs-adm-band"><StateView kind="loading" height={96} /></div>
        <div className="vs-adm-band"><StateView kind="loading" height={220} /></div>
      </div>
    </>
  );
}
