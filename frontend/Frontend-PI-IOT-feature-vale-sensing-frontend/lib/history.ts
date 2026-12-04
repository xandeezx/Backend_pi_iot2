/* Séries do Histórico. Somente o conjunto "Temperatura · 30 dias · Todos" vem do handoff (HIST_VALS);
   as demais combinações são derivadas deterministicamente para os filtros funcionarem com mocks. */
import { HIST_EVENTS, HIST_INSIGHTS_DEFAULT, HIST_VALS } from "./mock";
import { clamp } from "./chart";
import { fmt1 } from "./format";

export type Period = "7 dias" | "30 dias" | "Safra";
export type Variable = "Temperatura" | "Umidade" | "Luminosidade";
export type DeviceFilter = "Todos" | "ESP32-001" | "ESP32-003";
export const PERIODS: Period[] = ["7 dias", "30 dias", "Safra"];
export const VARIABLES: Variable[] = ["Temperatura", "Umidade", "Luminosidade"];
export const DEVICE_FILTERS: DeviceFilter[] = ["Todos", "ESP32-001", "ESP32-003"];

const DAYS: Record<Period, number> = { "7 dias": 7, "30 dias": 30, Safra: 120 };
const OFFSET: Record<DeviceFilter, number> = { Todos: 0, "ESP32-001": -0.9, "ESP32-003": 1.4 };
const round1 = (v: number) => Math.round(v * 10) / 10;

const SAFRA_PREFIX = Array.from({ length: 90 }, (_, i) => round1(29.5 + 2.2 * Math.sin(i / 9) + 1.1 * Math.sin(i / 3.3)));

const VAR_META = {
  Temperatura: { unit: "°C", domain: [18, 36] as [number, number], out: (v: number) => v > 32, lo: 2.6, hi: 2.2, conv: (t: number) => t },
  Umidade: { unit: "%", domain: [30, 100] as [number, number], out: (v: number) => v < 50, lo: 6, hi: 5, conv: (t: number) => clamp(Math.round(112 - 1.75 * t), 0, 100) },
  Luminosidade: { unit: "%", domain: [0, 100] as [number, number], out: () => false, lo: 12, hi: 10, conv: (t: number) => clamp(Math.round(35 + (t - 26) * 4.5), 0, 100) },
};
const fmtV = (v: number, unit: string) => (unit === "°C" ? `${fmt1(v)} °C` : `${Math.round(v)}%`);

export function buildHistory(period: Period, variable: Variable, device: DeviceFilter) {
  const n = DAYS[period];
  const full = [...SAFRA_PREFIX, ...HIST_VALS];
  const m = VAR_META[variable];
  const temps = full.slice(full.length - n).map((v) => (device === "Todos" ? v : round1(v + OFFSET[device])));
  const vals = temps.map((t) => (variable === "Temperatura" ? t : m.conv(t)));
  const bars = vals.map((v) => ({ lo: v - m.lo, hi: v + m.hi, tone: (m.out(v) ? "crit" : "accent") as "crit" | "accent" }));
  const events = HIST_EVENTS
    .map((e) => ({ idx: e.idx + n - 30, label: e.label, tone: e.tone, device: e.device }))
    .filter((e) => e.idx >= 0 && e.idx < n && (device === "Todos" || e.device === device) && (e.tone !== "crit" || variable === "Temperatura"));
  const title = `${variable} · ${period === "Safra" ? "safra" : period} · ${device === "Todos" ? "todas as regiões" : device}`;
  const xLabels = [`há ${n - 1} dias`, `há ${Math.round((n - 1) / 2)} dias`, "hoje"];

  let insights: { label: string; tone: string; text: string }[];
  if (period === "30 dias" && variable === "Temperatura" && device === "Todos") {
    insights = [...HIST_INSIGHTS_DEFAULT];
  } else {
    const half = Math.floor(n / 2);
    const avg = (a: number[]) => a.reduce((s, v) => s + v, 0) / a.length;
    const diff = avg(vals.slice(half)) - avg(vals.slice(0, half));
    const thr = (m.domain[1] - m.domain[0]) * 0.03;
    const trend = diff > thr ? "em alta" : diff < -thr ? "em queda" : "estável";
    const mx = Math.max(...vals), mn = Math.min(...vals);
    const out = vals.filter(m.out).length;
    const u = m.unit;
    insights = [
      { label: "TENDÊNCIA", tone: "accent", text: `Média diária ${trend}, variando entre ${fmtV(mn, u)} e ${fmtV(mx, u)} nos ${n} dias do período.` },
      { label: "EXTREMOS", tone: "muted", text: `Máxima de ${fmtV(mx, u)} no dia ${vals.indexOf(mx) + 1}; mínima de ${fmtV(mn, u)} no dia ${vals.indexOf(mn) + 1}.` },
      variable === "Luminosidade"
        ? { label: "FORA DO PADRÃO", tone: "ok", text: "Sem limite de referência definido para luminosidade." }
        : out > 0
          ? { label: "FORA DO PADRÃO", tone: "crit", text: `${out} ${out === 1 ? "dia" : "dias"} fora da faixa operacional no período${device === "Todos" ? "" : ` (${device})`}.` }
          : { label: "FORA DO PADRÃO", tone: "ok", text: "Nenhum dia fora da faixa operacional no período." },
    ];
  }
  return { vals, bars, events, title, xLabels, insights, domain: m.domain, unit: m.unit, n };
}
