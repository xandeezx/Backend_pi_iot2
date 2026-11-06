import type { Culture, PeriodKey, Series } from "./common";
import type { HealthCounts } from "./property";
import type { HistoricalVariable } from "./climate";

export interface AnalyticsOverview {
  deviceCount: number;
  connectivity: HealthCounts & { onlinePercent: number };
  perProperty: { propertyId: string; name: string; culture: Culture; devices: number; avgTemperature: number | null; avgHumidity: number | null }[];
  perCulture: { culture: Culture; label: string; properties: number; devices: number; avgTemperature: number | null; avgHumidity: number | null }[];
}

/** Anomalia FORNECIDA COMO DADO (mock); o frontend não detecta nem calcula anomalias. */
export interface Anomaly { id: string; culture: Culture; seriesId: string; index: number; t: string; value: number; reason: string; severity: "critico" | "informativo" }
export interface HistoricalAnalysis { period: PeriodKey; variable: HistoricalVariable; series: Series[]; anomalies: Anomaly[]; xLabels: string[] }
export interface HistoricalQuery { variable: HistoricalVariable }

export interface ComparisonRow { id: string; label: string; unit: string; manga: number | null; uva: number | null; note?: string }
export interface CultureComparison { rows: ComparisonRow[]; note: string }

export interface PricePoint { culture: Culture; pricePerKg: number; changePct: number }
export interface DemandEntry { destination: string; culture: Culture; tons: number }
export interface LogisticsRoute { id: string; label: string; transitDays: number; coldChainOccupancyPct: number; delayPct: number }
export interface MarketOverview {
  /** Sempre "dados simulados" no mock. */
  sourceNote: string;
  currency: "BRL";
  prices: PricePoint[];
  priceSeries: Series[];
  demand: DemandEntry[];
  logistics: { summary: { transitDays: number; coldChainOccupancyPct: number; delayPct: number }; routes: LogisticsRoute[] };
  period: PeriodKey;
}

export type SourceAvailability = "disponivel" | "desatualizada" | "ausente";
export interface QualitySource {
  id: string;
  name: string;
  kind: "dispositivo" | "fonte";
  availability: SourceAvailability;
  /** ISO 8601 ou null quando nunca/indisponível. */
  lastUpdate: string | null;
  origin: string;
  completenessPct: number | null;
}
export interface DataQuality {
  sources: QualitySource[];
  summary: { available: number; stale: number; absent: number; completenessPct: number | null };
}
