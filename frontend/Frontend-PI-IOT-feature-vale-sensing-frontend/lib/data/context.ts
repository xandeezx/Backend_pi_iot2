/* Construção de DataContext a partir de parâmetros de URL (?cultura=&periodo=&state=). Puro. */
import { CULTURES, PERIOD_KEYS, type Culture, type DataContext, type PeriodKey } from "./contracts/common";
import { resolveScenario } from "./scenario";
import { MOCK_NOW } from "./mock/clock";

type Raw = string | string[] | null | undefined;
const first = (v: Raw) => (Array.isArray(v) ? v[0] : v) ?? undefined;

export function parseCulture(v: Raw): Culture | undefined {
  const s = first(v);
  return CULTURES.find((c) => c === s);
}
export function parsePeriod(v: Raw): PeriodKey | undefined {
  const s = first(v);
  return PERIOD_KEYS.find((p) => p === s);
}

/** Relógio da Fase 1 (fixo). Uma fonte real devolveria `() => new Date()`. */
export const mockNow = (): Date => new Date(MOCK_NOW);

export function makeContext(partial: Partial<DataContext> = {}): DataContext {
  return { now: mockNow, ...partial };
}
export function contextFromSearchParams(sp: { cultura?: Raw; periodo?: Raw; state?: Raw }): DataContext {
  return makeContext({ culture: parseCulture(sp.cultura), period: parsePeriod(sp.periodo), scenario: resolveScenario(sp.state) });
}
