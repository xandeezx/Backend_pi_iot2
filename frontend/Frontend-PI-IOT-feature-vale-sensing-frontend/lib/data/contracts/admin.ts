import type { Culture, ConnectionState, FreshnessKey } from "./common";
import type { DeviceRole, SensorKind } from "./property";

export type ProfileId = "produtor" | "analista" | "administrador";
export type UserStatus = "ativo" | "inativo" | "pendente";
export const PROFILE_IDS: readonly ProfileId[] = ["produtor", "analista", "administrador"];
export const USER_STATUSES: readonly UserStatus[] = ["ativo", "inativo", "pendente"];

/** Entrada do formulário demonstrativo (estado local da UI; nenhuma mutation vive nesta camada). */
export interface UserInput { name: string; email: string; profile: ProfileId; status: UserStatus; password?: string }
export interface UserRecord extends UserInput { id: string; createdAt: string; lastAccess: string | null }
export type UserInputErrors = Partial<Record<keyof UserInput, string>>;
export type UserValidation = { valid: true; value: UserInput; errors: Record<string, never> } | { valid: false; value?: undefined; errors: UserInputErrors };

/** Descrição de papel DEMONSTRATIVA. Não implica permissões reais (RBAC é da Segurança). */
export interface ProfileInfo { id: ProfileId; label: string; description: string; note: string }

export interface AdminOverview {
  userCount: number;
  activeUserCount: number;
  deviceCount: number;
  system: { state: "operacional" | "degradado" | "indisponivel"; text: string };
  indicators: { id: string; label: string; value: number; unit: string }[];
}
export interface AdminDeviceSummary {
  id: string;
  place: string;
  propertyId: string;
  propertyName: string;
  culture: Culture | null;
  role: DeviceRole;
  connection: ConnectionState;
  freshness: FreshnessKey;
  lastSeenAt: string;
  sensors: SensorKind[];
}
export interface AdminDevice extends AdminDeviceSummary {
  firmware: string;
  rssi: number | null;
  uptime: string;
  recentEvents: { time: string; text: string }[];
}
export interface AdminEvent { id: string; at: string; kind: "acesso" | "dispositivo" | "alerta" | "sistema" | "usuario"; severity: "info" | "atencao" | "critico"; text: string }

export type ReportCategory = "operacao" | "qualidade" | "seguranca";
export interface ReportCatalogItem { id: string; title: string; category: ReportCategory; description: string; period: string }
export interface Report extends ReportCatalogItem {
  generatedAt: string;
  /** Sempre true no mock. */
  simulated: boolean;
  sections: { heading: string; items: { label: string; value: string }[] }[];
}
