import Link from "next/link";
import type { ReactNode } from "react";
import { StateView } from "@/components/status/StateView";
import type { Envelope } from "@/lib/data";
import { isStale, staleText } from "./format";

/** Erro de bloco (role="alert") com nova tentativa por link (Server Component não passa funções). */
export function ErrorBlock({ message, retryHref }: { message?: string; retryHref: string }) {
  return (
    <div className="vs-pd-error" role="alert">
      <span>{message ?? "Não foi possível carregar os dados agora. Tente novamente em instantes."}</span>
      <Link href={retryHref} className="vs-btn vs-btn--secondary vs-pd-retry">Tentar novamente</Link>
    </div>
  );
}

/**
 * Trata os estados de um Envelope: erro, vazio e desatualizado. Só chama `children` com dado utilizável.
 * (O estado "carregando" é coberto por loading.tsx.)
 */
export function Gate<T>({ env, isEmpty, emptyMessage, retryHref, children }: {
  env: Envelope<T>; isEmpty: (data: T) => boolean; emptyMessage: string; retryHref: string; children: (data: T) => ReactNode;
}) {
  if (env.error || env.data === null) return <ErrorBlock message={env.error?.message} retryHref={retryHref} />;
  if (isEmpty(env.data)) return <StateView kind="empty" message={emptyMessage} />;
  return (
    <>
      {env.provenance.source !== 'mock' && <p className="vs-pd-help" role="note">{env.provenance.status === 'demo' ? 'Dados simulados · ' : ''}{env.provenance.note}</p>}
      {isStale(env) && <p className="vs-pd-stale" role="status">{staleText(env)}</p>}
      {children(env.data)}
    </>
  );
}
