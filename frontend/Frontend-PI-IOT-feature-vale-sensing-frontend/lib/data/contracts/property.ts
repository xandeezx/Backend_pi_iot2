import type { Culture } from "./common";

/** Tipo de sensor (abstrai a nomenclatura do mock: DHT22, LDR, Solo, Porta). */
export type SensorKind = "temperatura-umidade" | "luminosidade" | "solo" | "porta";
export const SENSOR_LABEL: Record<SensorKind, string> = {
  "temperatura-umidade": "Temperatura e umidade do ar", luminosidade: "Luminosidade", solo: "Umidade do solo", porta: "Porta",
};
export type DeviceRole = "campo" | "packing";

export interface HealthCounts { total: number; online: number; atencao: number; offline: number; desatualizados: number }

export interface PropertySummary {
  id: string;
  /** Nome FICTÍCIO (p.ex. "Propriedade Demo A"). */
  name: string;
  culture: Culture;
  cultureLabel: string;
  /** Locais dos dispositivos (rótulos do mock). */
  places: string[];
  deviceIds: string[];
  health: HealthCounts;
  /** Médias dos dispositivos de campo com leitura; null se nenhum tiver leitura. */
  avgTemperature: number | null;
  avgHumidity: number | null;
}

export type IndicatorId = "temperatura" | "umidade-ar" | "umidade-solo" | "luminosidade";
export interface CurrentIndicator {
  id: IndicatorId;
  label: string;
  value: number | null;
  unit: string;
  /** Preenchido quando value é null (p.ex. nenhum sensor de solo). */
  unavailableReason?: string;
  /** "medido (mock)" ou "derivado por fórmula (demonstração)". */
  derivation: string;
}

export interface ProducerHome {
  /** Cultura selecionada; null = todas. */
  culture: Culture | null;
  properties: PropertySummary[];
  sensorHealth: HealthCounts;
  indicators: CurrentIndicator[];
  summary: { headline: string; lines: string[] };
  disclaimer: string;
}

