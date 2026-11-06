/* Cenários de dados (loading/error/empty/stale) e construção de envelopes.
   Só são honrados quando o ambiente permite — mesma regra de lib/useForcedState.ts:
   NODE_ENV !== "production" OU NEXT_PUBLIC_STATE_PREVIEW === "1". Caso contrário, "ok".
   A leitura do ambiente é feita a cada chamada (testável). Sem React, sem rede. */
import type { DataContext, DataError, DataErrorKind, Envelope, Provenance, Scenario } from "./contracts/common";

export const SCENARIOS: readonly Scenario[] = ["ok", "loading", "error", "empty", "stale"];
/** Atraso padrão do cenário "loading" (ms). Testes passam `loadingDelayMs` pequeno no contexto. */
export const DEFAULT_LOADING_DELAY_MS = 1200;
/** Defasagem do cenário "stale": VALOR DE DEMONSTRAÇÃO (6 h), não é regra de negócio. */
export const STALE_AGE_MS = 6 * 60 * 60 * 1000;
export const MOCK_NOTE = "Dados simulados";

export function scenarioPreviewEnabled(): boolean {
  return process.env.NODE_ENV !== "production" || process.env.NEXT_PUBLIC_STATE_PREVIEW === "1";
}

/** Converte o valor bruto de `?state=` em Scenario; valores fora da lista ou ambiente de produção resultam em "ok". */
export function resolveScenario(searchParam: string | string[] | null | undefined): Scenario {
  const raw = Array.isArray(searchParam) ? searchParam[0] : searchParam;
  if (!scenarioPreviewEnabled()) return "ok";
  return raw === "loading" || raw === "error" || raw === "empty" || raw === "stale" ? raw : "ok";
}

/** Cenário efetivo do contexto (defesa em profundidade: reaplica a regra do ambiente). */
export function effectiveScenario(ctx: DataContext): Scenario {
  return scenarioPreviewEnabled() ? (ctx.scenario ?? "ok") : "ok";
}

const ERROR_MESSAGE: Record<DataErrorKind, string> = {
  unavailable: "Não foi possível carregar os dados agora. Tente novamente em instantes.",
  timeout: "A consulta demorou mais do que o esperado. Tente novamente.",
  "not-found": "Não encontramos o item solicitado.",
  "invalid-schema": "Os dados recebidos não estão no formato esperado.",
  forbidden: "Você não tem acesso a este conteúdo.",
  "rate-limited": "Muitas consultas em pouco tempo. Aguarde um instante.",
};
const RETRYABLE: Record<DataErrorKind, boolean> = {
  unavailable: true, timeout: true, "not-found": false, "invalid-schema": false, forbidden: false, "rate-limited": true,
};
export function makeError(kind: DataErrorKind, message?: string): DataError {
  return { kind, retryable: RETRYABLE[kind], message: message ?? ERROR_MESSAGE[kind] };
}

function provenance(ctx: DataContext, status: Provenance["status"]): Provenance {
  return { source: "mock", fetchedAt: ctx.now().toISOString(), status, note: MOCK_NOTE };
}

export function ok<T>(data: T, ctx: DataContext): Envelope<T> {
  const now = ctx.now().toISOString();
  return { data, provenance: provenance(ctx, "demo"), asOf: now };
}
/** Dado vazio coerente (mesma forma de T, sem itens). */
export function empty<T>(emptyData: T, ctx: DataContext): Envelope<T> {
  return ok(emptyData, ctx);
}
export function stale<T>(data: T, ctx: DataContext): Envelope<T> {
  const asOf = new Date(ctx.now().getTime() - STALE_AGE_MS).toISOString();
  return { data, provenance: provenance(ctx, "stale"), asOf };
}
export function fail<T>(ctx: DataContext, kind: DataErrorKind = "unavailable", message?: string): Envelope<T> {
  return { data: null, provenance: provenance(ctx, "indisponivel"), asOf: ctx.now().toISOString(), error: makeError(kind, message) };
}

const sleep = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms));

/** Aplica o cenário do contexto. `build` e `buildEmpty` são puros e só rodam quando necessários. */
export async function respond<T>(ctx: DataContext, build: () => T, buildEmpty: () => T): Promise<Envelope<T>> {
  switch (effectiveScenario(ctx)) {
    case "error": return fail<T>(ctx);
    case "empty": return empty(buildEmpty(), ctx);
    case "stale": return stale(build(), ctx);
    case "loading":
      await sleep(Math.max(0, ctx.loadingDelayMs ?? DEFAULT_LOADING_DELAY_MS));
      return ok(build(), ctx);
    default: return ok(build(), ctx);
  }
}
