/* Filtros do Painel do Produtor (URL): cultura, período, tipo e situação de avisos. Funções puras. */
import { isOpen } from "@/lib/alertMachine";
import { CULTURES, PERIOD_KEYS, makeContext, resolveScenario, type Culture, type DataContext, type PeriodKey, type ProducerAlert, type ProducerAlertCategory } from "@/lib/data";

export type RawSearch = Record<string, string | string[] | undefined>;
/** Parâmetros de URL achatados (primeiro valor de cada chave). */
export type Query = Record<string, string>;

export const DEFAULT_CULTURE: Culture = "manga";
export const DEFAULT_PERIOD: PeriodKey = "7d";

export type AlertTypeFilter = "todos" | ProducerAlertCategory;
export type AlertSituation = "abertos" | "encerrados";
export const ALERT_TYPES: readonly AlertTypeFilter[] = ["todos", "clima", "sensor", "sistema"];
export const ALERT_SITUATIONS: readonly AlertSituation[] = ["abertos", "encerrados"];
/** Rótulos em linguagem simples (sem "sensor"). */
export const TYPE_LABEL: Record<AlertTypeFilter, string> = { todos: "Todos", clima: "Clima", sensor: "Equipamento", sistema: "Sistema" };
export const SITUATION_LABEL: Record<AlertSituation, string> = { abertos: "Abertos", encerrados: "Encerrados" };

export function flatten(sp: RawSearch): Query {
  const out: Query = {};
  for (const [k, v] of Object.entries(sp)) {
    const f = Array.isArray(v) ? v[0] : v;
    if (typeof f === "string") out[k] = f;
  }
  return out;
}

export interface ProducerFilters {
  culture: Culture;
  /** true quando ?cultura= veio com valor que não é manga/uva. */
  unknownCulture: boolean;
  period: PeriodKey;
  type: AlertTypeFilter;
  situation: AlertSituation;
  query: Query;
}

export function parseFilters(sp: RawSearch): ProducerFilters {
  const q = flatten(sp);
  const culture = CULTURES.find((c) => c === q.cultura);
  const period = PERIOD_KEYS.find((p) => p === q.periodo);
  return {
    culture: culture ?? DEFAULT_CULTURE,
    unknownCulture: q.cultura !== undefined && q.cultura !== "" && !culture,
    period: period ?? DEFAULT_PERIOD,
    type: ALERT_TYPES.find((t) => t === q.tipo) ?? "todos",
    situation: ALERT_SITUATIONS.find((s) => s === q.situacao) ?? "abertos",
    query: q,
  };
}

/** Contexto de dados a partir dos filtros (cultura padrão = manga; ?state= só fora de produção). */
export function producerContext(f: ProducerFilters): DataContext {
  return makeContext({ culture: f.culture, period: f.period, scenario: resolveScenario(f.query.state) });
}

/** Monta um href preservando os demais parâmetros. Valor `null`/`undefined` remove a chave. */
export function hrefWith(pathname: string, query: Query, patch: Record<string, string | null | undefined> = {}): string {
  const merged: Query = { ...query };
  for (const [k, v] of Object.entries(patch)) {
    if (v === null || v === undefined) delete merged[k]; else merged[k] = v;
  }
  const qs = new URLSearchParams(merged).toString();
  return qs ? `${pathname}?${qs}` : pathname;
}

export function filterAlerts(alerts: ProducerAlert[], type: AlertTypeFilter, situation: AlertSituation): ProducerAlert[] {
  return alerts.filter((a) => (type === "todos" || a.category === type) && (situation === "abertos" ? isOpen(a.status) : !isOpen(a.status)));
}
