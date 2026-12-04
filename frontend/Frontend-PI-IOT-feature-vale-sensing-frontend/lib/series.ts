import { DEVICE_DETAILS, TEMP24 } from "./mock";
import type { Device } from "./types";

/** Série 24h do dispositivo: ESP32-003 usa TEMP24; demais derivam de TEMP24 terminando na leitura atual. */
export function deviceSeries(d: Device): number[] | null {
  if (d.temp == null) return null;
  const own = DEVICE_DETAILS[d.id]?.series;
  if (own) return own;
  const shift = d.temp - TEMP24[TEMP24.length - 1];
  return TEMP24.map((v) => Math.round((v + shift) * 10) / 10);
}
