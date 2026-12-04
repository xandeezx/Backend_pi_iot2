import type { Culture, PeriodKey, Series } from "./common";

export type ClimateVariableId = "temperatura" | "umidade-ar" | "umidade-solo" | "luminosidade";
/** Variáveis aceitas na análise histórica (solo não tem histórico no mock). */
export type HistoricalVariable = Exclude<ClimateVariableId, "umidade-solo">;

export interface ClimateVariable {
  id: ClimateVariableId;
  label: string;
  unit: string;
  domain: [number, number];
  /** Valor atual; null quando não há sensor/leitura (ver unavailableReason). */
  current: number | null;
  unavailableReason?: string;
  /** Série do período selecionado (null se indisponível). */
  series: Series | null;
  /** Período imediatamente anterior, de mesmo tamanho, alinhado por índice. null se não há dado anterior. */
  previousSeries: Series | null;
  previousNote?: string;
}

export interface RecentDay { t: string; label: string; temperatura: number; umidadeAr: number; luminosidade: number | null }

export interface ProducerClimate {
  culture: Culture | null;
  period: PeriodKey;
  variables: ClimateVariable[];
  /** Últimos 7 dias (independe do período). */
  recent: RecentDay[];
  disclaimer: string;
}
