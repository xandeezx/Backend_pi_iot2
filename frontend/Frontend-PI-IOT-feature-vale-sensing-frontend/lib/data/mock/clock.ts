/* Relógio simulado e formatação de datas do mock.
   Convenção: instantes em ISO 8601 UTC ("...Z"); rótulos de tela no fuso America/Sao_Paulo,
   aproximado aqui por deslocamento fixo UTC-3 (premissa do mock; fuso real fica a cargo da fonte). */

/** Mesmo instante da leitura "agora · 09h42" de lib/mock.ts (OV_HOURS). */
export const MOCK_NOW = "2026-11-05T09:42:00-03:00";
const DAY_MS = 24 * 60 * 60 * 1000;
const HOUR_MS = 60 * 60 * 1000;
const LOCAL_OFFSET_MS = -3 * HOUR_MS;

export const addDays = (d: Date, n: number) => new Date(d.getTime() + n * DAY_MS);
export const addHours = (d: Date, n: number) => new Date(d.getTime() + n * HOUR_MS);
export const addSeconds = (d: Date, n: number) => new Date(d.getTime() + n * 1000);

const p2 = (n: number) => String(n).padStart(2, "0");
const local = (d: Date) => new Date(d.getTime() + LOCAL_OFFSET_MS);
/** "05/11" */
export const dayLabel = (d: Date) => { const l = local(d); return `${p2(l.getUTCDate())}/${p2(l.getUTCMonth() + 1)}`; };
/** "2026-11-05" (data local) */
export const localDate = (d: Date) => { const l = local(d); return `${l.getUTCFullYear()}-${p2(l.getUTCMonth() + 1)}-${p2(l.getUTCDate())}`; };
/** "09:42" */
export const hourMinute = (d: Date) => { const l = local(d); return `${p2(l.getUTCHours())}:${p2(l.getUTCMinutes())}`; };

/** Converte o texto de horário do mock ("09:12", "há 3 h", "ontem") em instante aproximado, relativo a `now`. */
export function parseMockTime(text: string, now: Date): Date {
  const hm = /^(\d{1,2}):(\d{2})$/.exec(text);
  if (hm) {
    const l = local(now);
    const base = Date.UTC(l.getUTCFullYear(), l.getUTCMonth(), l.getUTCDate(), Number(hm[1]), Number(hm[2]));
    return new Date(base - LOCAL_OFFSET_MS);
  }
  const ago = /^há (\d+) h$/.exec(text);
  if (ago) return addHours(now, -Number(ago[1]));
  if (text === "ontem") return addDays(now, -1); // aproximação: mesmo horário do dia anterior
  return now;
}
