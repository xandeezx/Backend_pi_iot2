/* Contratos comuns da camada de dados (Fase 1).
   ATENÇÃO: representam NECESSIDADES DO FRONTEND, a alinhar com IoT, Cloud, Data Science e Segurança.
   NÃO são contratos acordados e nenhum endpoint foi definido. Sem I/O e sem React neste arquivo. */

export type Culture = "manga" | "uva";
export const CULTURES: readonly Culture[] = ["manga", "uva"];
export const CULTURE_LABEL: Record<Culture, string> = { manga: "Manga", uva: "Uva" };

/** Períodos de análise. "safra" = 120 dias ARBITRÁRIOS no mock (definição de safra a definir, ver DECISIONS P4). */
export type PeriodKey = "7d" | "30d" | "safra";
export const PERIOD_KEYS: readonly PeriodKey[] = ["7d", "30d", "safra"];
export const PERIOD_LABEL: Record<PeriodKey, string> = { "7d": "7 dias", "30d": "30 dias", safra: "Safra" };
export const PERIOD_DAYS: Record<PeriodKey, number> = { "7d": 7, "30d": 30, safra: 120 };

/** Cenários de QA/demonstração (só honrados fora de produção; ver scenario.ts). */
export type Scenario = "ok" | "loading" | "error" | "empty" | "stale";

export type DataSourceKind = "mock" | "thingspeak" | "cloud" | "data-science" | "externa";
/** real = veio de fonte real · demo = simulado · stale = real/demo porém desatualizado · indisponivel = sem dado. */
export type DataStatus = "real" | "demo" | "stale" | "indisponivel";

export interface Provenance {
  source: DataSourceKind;
  /** Canal, endpoint ou versão do modelo (opcional; no mock fica vazio). */
  sourceRef?: string;
  /** Quando o frontend obteve o dado (ISO 8601, UTC). */
  fetchedAt: string;
  status: DataStatus;
  /** Aviso legível, p.ex. "Dados simulados". */
  note?: string;
}

export type DataErrorKind = "unavailable" | "timeout" | "not-found" | "invalid-schema" | "forbidden" | "rate-limited";
export interface DataError {
  kind: DataErrorKind;
  retryable: boolean;
  /** Mensagem em pt-BR, apresentável ao usuário. */
  message: string;
}

export interface Envelope<T> {
  data: T | null;
  provenance: Provenance;
  /** Momento a que o dado se refere (ISO 8601, UTC). Em "stale" é anterior a fetchedAt. */
  asOf: string;
  error?: DataError;
}

export interface DataContext {
  culture?: Culture;
  period?: PeriodKey;
  scenario?: Scenario;
  /** Relógio injetável (determinismo nos testes). O mock usa MOCK_NOW. */
  now: () => Date;
  /** Só para o cenário "loading": atraso simulado em ms (padrão em scenario.ts). */
  loadingDelayMs?: number;
}

/** Ponto de série temporal. `t` em ISO 8601; `label` já formatado em pt-BR (fuso America/Sao_Paulo). */
export interface TimePoint { t: string; label: string; v: number }
export interface Series {
  id: string;
  label: string;
  unit: string;
  /** [mín, máx] sugerido para o eixo. */
  domain: [number, number];
  points: TimePoint[];
  /** Como a série foi obtida, p.ex. "derivado por fórmula (demonstração)". */
  derivation: string;
}

export type ConnectionState = "online" | "atencao" | "offline";
export type FreshnessKey = "atualizado" | "desatualizado" | "sem-comunicacao";
