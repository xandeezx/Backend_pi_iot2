/* Filtros do Painel do Analista na URL (?periodo=&cultura=&variavel=). Puro, sem React. */
import { CULTURES, PERIOD_KEYS, resolveScenario, makeContext, type Culture, type DataContext, type HistoricalVariable, type PeriodKey, type Scenario } from "@/lib/data";

export type CultureFilter = Culture | "todas";
export const HISTORICAL_VARIABLES: readonly HistoricalVariable[] = ["temperatura", "umidade-ar", "luminosidade"];
export const VARIABLE_META: Record<HistoricalVariable, { label: string; unit: string }> = {
  temperatura: { label: "Temperatura", unit: "°C" },
  "umidade-ar": { label: "Umidade do ar", unit: "%" },
  luminosidade: { label: "Luminosidade", unit: "%" },
};
export const DEFAULT_PERIOD: PeriodKey = "30d";
export const DEFAULT_VARIABLE: HistoricalVariable = "temperatura";

export interface AnalystFilters { periodo: PeriodKey; cultura: CultureFilter; variavel: HistoricalVariable; scenario: Scenario }
export type RawParams = Record<string, string | string[] | undefined>;

const first = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v);

/** Valores inválidos ou ausentes caem nos padrões (30d, todas, temperatura). */
export function parseFilters(sp: RawParams): AnalystFilters {
  const p = first(sp.periodo), c = first(sp.cultura), v = first(sp.variavel);
  return {
    periodo: PERIOD_KEYS.find((k) => k === p) ?? DEFAULT_PERIOD,
    cultura: CULTURES.find((k) => k === c) ?? "todas",
    variavel: HISTORICAL_VARIABLES.find((k) => k === v) ?? DEFAULT_VARIABLE,
    scenario: resolveScenario(sp.state),
  };
}

export function filtersToContext(f: AnalystFilters, opts: { useCulture?: boolean; usePeriod?: boolean } = {}): DataContext {
  const { useCulture = true, usePeriod = true } = opts;
  return makeContext({ culture: useCulture && f.cultura !== "todas" ? f.cultura : undefined, period: usePeriod ? f.periodo : undefined, scenario: f.scenario });
}

export const culturesOf = (f: AnalystFilters): Culture[] => (f.cultura === "todas" ? [...CULTURES] : [f.cultura]);

/** Monta o href preservando só os parâmetros que a página usa; padrões ficam fora da URL. */
export function buildHref(path: string, f: AnalystFilters, change: Partial<AnalystFilters>, keys: readonly ("periodo" | "cultura" | "variavel")[]): string {
  const n = { ...f, ...change };
  const q = new URLSearchParams();
  if (keys.includes("periodo") && n.periodo !== DEFAULT_PERIOD) q.set("periodo", n.periodo);
  if (keys.includes("cultura") && n.cultura !== "todas") q.set("cultura", n.cultura);
  if (keys.includes("variavel") && n.variavel !== DEFAULT_VARIABLE) q.set("variavel", n.variavel);
  if (n.scenario !== "ok") q.set("state", n.scenario);
  const s = q.toString();
  return s ? `${path}?${s}` : path;
}
