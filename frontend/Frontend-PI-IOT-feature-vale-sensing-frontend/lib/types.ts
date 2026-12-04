export type DeviceState = "ok" | "warn" | "down";
export type Severity = "Crítico" | "Atenção" | "Informativo";
export type SeverityTone = "down" | "warn" | "info";
export type AlertStatus = "pendente" | "reconhecido" | "tratamento" | "resolvido" | "falso";
export type ActionCategory = "Equipe acionada" | "Ajuste realizado" | "Aguardando";
export type Freshness = "atualizado" | "desatualizado" | "sem-comunicacao";

export interface Device {
  id: string;
  place: string;
  state: DeviceState;
  temp: number | null;
  hum: number | null;
  lastSeenSec: number;
  sensors: string;
}
export interface DeviceDetail {
  lux: number | null;
  rssi: number | null;
  uptime: string;
  firmware: string;
  events: { time: string; text: string }[];
  series: number[] | null;
}
export interface AlertRaw {
  id: string;
  severity: Severity;
  tone: SeverityTone;
  title: string;
  device: string;
  place: string;
  time: string;
  status: AlertStatus;
  category: ActionCategory | null;
  note: string;
}
export interface Region {
  name: string;
  sub: string;
  v: number;
  lo: number;
  hi: number;
}
