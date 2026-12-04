/* Máquina de estados dos alertas: pendente → reconhecido → tratamento → resolvido | falso */
import type { AlertRaw, AlertStatus, ActionCategory } from "./types";

export interface AlertOverride { status?: AlertStatus; category?: ActionCategory | null; note?: string }
export type AlertView = AlertRaw & { expanded?: boolean };

export const STATUS_META: Record<AlertStatus, { label: string; icon: string }> = {
  pendente: { label: "Pendente", icon: "○" },
  reconhecido: { label: "Reconhecido", icon: "◐" },
  tratamento: { label: "Em tratamento", icon: "●" },
  resolvido: { label: "Resolvido", icon: "✓" },
  falso: { label: "Falso alerta", icon: "✗" },
};

export type AlertAction = "reconhecer" | "registrar" | "resolver" | "falso";
const NEXT: Record<AlertAction, AlertStatus> = {
  reconhecer: "reconhecido", registrar: "tratamento", resolver: "resolvido", falso: "falso",
};
const ALLOWED: Record<AlertAction, AlertStatus[]> = {
  reconhecer: ["pendente"],
  registrar: ["reconhecido"],
  resolver: ["tratamento"],
  falso: ["pendente", "reconhecido", "tratamento"],
};

export function canTransition(status: AlertStatus, action: AlertAction, category: ActionCategory | null) {
  if (!ALLOWED[action].includes(status)) return false;
  if (action === "registrar") return !!category; // "Registrar ação" exige categoria
  return true;
}
export function transition(status: AlertStatus, action: AlertAction): AlertStatus {
  return ALLOWED[action].includes(status) ? NEXT[action] : status;
}
export const isOpen = (s: AlertStatus) => s !== "resolvido" && s !== "falso";
export const primaryActionFor = (s: AlertStatus): { action: AlertAction; label: string } | null =>
  s === "pendente" ? { action: "reconhecer", label: "Reconhecer" }
  : s === "reconhecido" ? { action: "registrar", label: "Registrar ação" }
  : s === "tratamento" ? { action: "resolver", label: "Marcar como resolvido" }
  : null;
