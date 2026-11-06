/* Mapeamento DEMONSTRATIVO dispositivo -> propriedade -> cultura e seletores comuns.
   Reutiliza lib/mock.ts (sem alterá-lo) para manter coerência com as 6 telas atuais.
   Nomes de propriedade e atribuição de cultura são FICTÍCIOS. */
import { ALERTS_RAW, DEVICES, DEVICE_DETAILS } from "@/lib/mock";
import type { Device } from "@/lib/types";
import { freshnessOf } from "@/lib/status";
import { CULTURE_LABEL, type ConnectionState, type Culture } from "../contracts/common";
import type { DeviceRole, HealthCounts, SensorKind } from "../contracts/property";

export interface PropertyDef { id: string; name: string; culture: Culture; deviceIds: string[] }
export const PROPERTY_DEFS: PropertyDef[] = [
  { id: "prop-demo-a", name: "Propriedade Demo A", culture: "manga", deviceIds: ["ESP32-001", "ESP32-002", "ESP32-006"] },
  { id: "prop-demo-b", name: "Propriedade Demo B", culture: "uva", deviceIds: ["ESP32-003", "ESP32-004"] },
  { id: "prop-demo-c", name: "Propriedade Demo C", culture: "uva", deviceIds: ["ESP32-005", "ESP32-007"] },
];
export { ALERTS_RAW, DEVICES, DEVICE_DETAILS, CULTURE_LABEL };

export const round1 = (v: number) => Math.round(v * 10) / 10;
export const clampN = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));
export function avg(values: (number | null)[]): number | null {
  const v = values.filter((x): x is number => x != null);
  return v.length ? round1(v.reduce((s, x) => s + x, 0) / v.length) : null;
}

export const roleOf = (deviceId: string): DeviceRole => (deviceId === "ESP32-006" ? "packing" : "campo");
export const propertyOfDevice = (deviceId: string): PropertyDef => {
  const p = PROPERTY_DEFS.find((def) => def.deviceIds.includes(deviceId));
  if (!p) throw new Error(`Dispositivo sem propriedade no mock: ${deviceId}`);
  return p;
};
export const propertiesOf = (culture?: Culture) => PROPERTY_DEFS.filter((p) => !culture || p.culture === culture);
export const deviceById = (id: string): Device | undefined => DEVICES.find((d) => d.id === id);
export const devicesOfProperty = (p: PropertyDef): Device[] => p.deviceIds.map((id) => deviceById(id)).filter((d): d is Device => !!d);
export const devicesOf = (culture?: Culture): Device[] => propertiesOf(culture).flatMap(devicesOfProperty);
/** Dispositivos de campo (exclui a câmara fria do packing house das médias de clima). */
export const fieldDevicesOf = (culture?: Culture): Device[] => devicesOf(culture).filter((d) => roleOf(d.id) === "campo");

export function parseSensors(s: string): SensorKind[] {
  const map: Record<string, SensorKind> = { DHT22: "temperatura-umidade", LDR: "luminosidade", Solo: "solo", Porta: "porta" };
  return s.split("·").map((p) => map[p.trim()]).filter((k): k is SensorKind => !!k);
}
export const hasSoilSensor = (d: Device) => parseSensors(d.sensors).includes("solo");

export const connectionOf = (d: Device): ConnectionState => (d.state === "ok" ? "online" : d.state === "warn" ? "atencao" : "offline");

export function healthOf(devices: Device[]): HealthCounts {
  return {
    total: devices.length,
    online: devices.filter((d) => d.state === "ok").length,
    atencao: devices.filter((d) => d.state === "warn").length,
    offline: devices.filter((d) => d.state === "down").length,
    desatualizados: devices.filter((d) => freshnessOf(d.state, d.lastSeenSec) === "desatualizado").length,
  };
}

/** Umidade do solo DERIVADA POR FÓRMULA (demonstração; o mock não traz leitura de solo).
 *  Só existe para dispositivo com sensor "Solo" e leitura de umidade do ar. */
export function soilOfDevice(d: Device): number | null {
  if (!hasSoilSensor(d) || d.hum == null) return null;
  return clampN(0.5 * d.hum + 12, 0, 100);
}
export function soilFromDevices(devices: Device[]): number | null {
  return avg(devices.map(soilOfDevice));
}
export const SOIL_UNAVAILABLE_REASON = "Nenhum ponto de medição de solo com leitura nas propriedades selecionadas.";

/** Luminosidade média (%) dos dispositivos de campo com leitura (DEVICE_DETAILS.lux). */
export function luxOf(devices: Device[]): number | null {
  return avg(devices.map((d) => DEVICE_DETAILS[d.id]?.lux ?? null));
}

export const ALERT_COUNT = ALERTS_RAW.length;
