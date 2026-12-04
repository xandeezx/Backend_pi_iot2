import type { Culture } from "./common";

/** Classificação FORNECIDA COMO DADO (valor de demonstração). O frontend não calcula nem recomenda. */
export type FactorRating = "favoravel" | "atencao" | "desfavoravel";
export const FACTOR_RATING_LABEL: Record<FactorRating, string> = { favoravel: "Favorável", atencao: "Atenção", desfavoravel: "Desfavorável" };

export interface HarvestFactor { id: "temperatura" | "umidade" | "luminosidade" | "logistica"; label: string; rating: FactorRating; text: string }
export type TimelineDayKind = "fora" | "janela" | "hoje";
export interface TimelineDay { date: string; label: string; kind: TimelineDayKind; inWindow: boolean }

export interface CultureHarvest {
  culture: Culture;
  cultureLabel: string;
  /** Janela DEMONSTRATIVA (datas ISO yyyy-mm-dd). */
  window: { start: string; end: string; label: string };
  /** Nível de confiança: a definir por Data Science (sempre null no mock). */
  confidence: null;
  confidenceNote: string;
  factors: HarvestFactor[];
  timeline: TimelineDay[];
  exportNotes: string[];
  disclaimer: string;
}
export interface HarvestOutlook { outlooks: CultureHarvest[] }
