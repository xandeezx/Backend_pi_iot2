import type { AlertStatus, Severity } from "@/lib/types";
import type { Culture } from "./common";

export type ProducerAlertCategory = "clima" | "sensor" | "sistema";
export const ALERT_CATEGORY_LABEL: Record<ProducerAlertCategory, string> = { clima: "Clima", sensor: "Ponto de medição", sistema: "Sistema" };

export interface ProducerAlert {
  id: string;
  category: ProducerAlertCategory;
  severity: Severity;
  status: AlertStatus;
  /** Título técnico original (mock). */
  technicalTitle: string;
  /** Linguagem simples para o produtor. */
  plainTitle: string;
  plainMeaning: string;
  deviceId: string;
  place: string;
  propertyId: string;
  propertyName: string;
  culture: Culture;
  /** Texto original do mock ("09:12", "há 3 h", "ontem"). */
  timeText: string;
  /** Instante aproximado (ISO 8601), derivado de timeText. */
  occurredAt: string;
}
export interface NotificationEntry { id: string; alertId: string; at: string; text: string; channel: string }
export interface ProducerAlerts {
  culture: Culture | null;
  alerts: ProducerAlert[];
  counts: { total: number; open: number; byCategory: Record<ProducerAlertCategory, number> };
  notifications: NotificationEntry[];
}
