/* Dados mockados — valores exatamente como no handoff (Vale Sensing UI Reference v2).
   Ponto único de substituição por dados reais: troque estas constantes por chamadas
   a uma camada de dados mantendo os tipos de lib/types.ts. */
import type { AlertRaw, ActionCategory, Device, DeviceDetail, Region } from "./types";

export const DEVICES: Device[] = [
  { id: "ESP32-001", place: "Bebedouro A", state: "ok", temp: 28.4, hum: 67, lastSeenSec: 120, sensors: "DHT22 · LDR · Solo" },
  { id: "ESP32-002", place: "Bebedouro C", state: "ok", temp: 27.9, hum: 69, lastSeenSec: 240, sensors: "DHT22 · Solo" },
  { id: "ESP32-003", place: "Nilo Coelho", state: "warn", temp: 33.1, hum: 41, lastSeenSec: 360, sensors: "DHT22 · LDR · Solo" },
  { id: "ESP32-004", place: "Maniçoba", state: "down", temp: null, hum: null, lastSeenSec: 10800, sensors: "DHT22 · LDR" },
  { id: "ESP32-005", place: "Curaçá", state: "ok", temp: 26.8, hum: 71, lastSeenSec: 60, sensors: "DHT22 · Solo" },
  { id: "ESP32-006", place: "Packing house", state: "ok", temp: 18.2, hum: 58, lastSeenSec: 30, sensors: "DHT22 · Porta" },
  { id: "ESP32-007", place: "Bebedouro B", state: "ok", temp: 29.6, hum: 55, lastSeenSec: 10800, sensors: "DHT22 · Solo" },
];

/** Totais da rede (cabeçalho/filtros da tela Dispositivos). Dado FICTÍCIO.
 *  Rede: 128 = 118 online + 6 atenção + 4 offline (agora somam; o protótipo trazia 98 online).
 *  Perímetro irrigado: "24 de 26 online" é um subconjunto da rede, com outro escopo.
 *  A lista mostra 7 dispositivos de AMOSTRA, e a tela diz isso. Em dados reais virão da API. */
export const NETWORK = { total: 128, online: 118, warn: 6, down: 4, perimeterOnline: 24, perimeterTotal: 26 };

export const MAP: Record<string, [number, number]> = {
  "ESP32-001": [130, 160], "ESP32-002": [230, 210], "ESP32-003": [420, 150], "ESP32-004": [560, 260],
  "ESP32-005": [760, 190], "ESP32-006": [960, 120], "ESP32-007": [300, 340],
};
export const MAP_M: Record<string, [number, number]> = {
  "ESP32-001": [70, 220], "ESP32-002": [130, 300], "ESP32-003": [210, 180], "ESP32-004": [260, 340],
  "ESP32-005": [320, 260], "ESP32-006": [350, 150], "ESP32-007": [180, 380],
};
export const PARCELS = [
  { x: 60, y: 120, w: 220, h: 130, tx: 76, ty: 144, name: "NÚCLEO BEBEDOURO" },
  { x: 340, y: 80, w: 200, h: 150, tx: 356, ty: 104, name: "NILO COELHO" },
  { x: 640, y: 110, w: 280, h: 170, tx: 656, ty: 134, name: "MANIÇOBA / CURAÇÁ" },
];

export const TEMP24 = [22.1, 21.8, 21.5, 21.3, 21.6, 23.0, 25.4, 27.8, 29.6, 31.0, 32.1, 32.6, 32.3, 31.5, 30.2, 29.0, 27.9, 27.1, 26.4, 25.8, 25.1, 24.5, 24.0, 28.4];

export const OV_TEMP = [30.1, 32.1, 32.6, 32.3, 31.5, 30.4, 29.2, 27.9, 26.6, 25.4, 24.6, 23.9, 23.3, 22.8, 22.3, 21.9, 21.6, 21.4, 21.3, 21.7, 23.0, 24.9, 26.8, 28.4];
export const OV_HUM = [58, 52, 49, 48, 50, 53, 57, 61, 65, 69, 72, 74, 76, 78, 79, 80, 81, 81, 82, 81, 78, 74, 70, 67];
export const OV_LUX = [84, 91, 95, 93, 88, 76, 58, 34, 9, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 2, 15, 41, 64, 82];
export const OV_HOURS = ["10h", "11h", "12h", "13h", "14h", "15h", "16h", "17h", "18h", "19h", "20h", "21h", "22h", "23h", "00h", "01h", "02h", "03h", "04h", "05h", "06h", "07h", "08h", "agora · 09h42"];

export const REGIONS: Region[] = [
  { name: "Núcleo Bebedouro", sub: "3 dispositivos", v: 28.2, lo: 22, hi: 32 },
  { name: "Nilo Coelho", sub: "1 disp. · acima há 47 min", v: 33.1, lo: 22, hi: 32 },
  { name: "Maniçoba / Curaçá", sub: "2 disp. · 1 sem comunicação", v: 26.8, lo: 22, hi: 32 },
  { name: "Packing house", sub: "Câmara fria · 12–20 °C", v: 18.2, lo: 12, hi: 20 },
];

export const ALERTS_RAW: AlertRaw[] = [
  { id: "AL-01", severity: "Crítico", tone: "down", title: "Temperatura acima do limite de referência", device: "ESP32-003", place: "Nilo Coelho", time: "09:12", status: "pendente", category: null, note: "" },
  { id: "AL-02", severity: "Atenção", tone: "warn", title: "Umidade abaixo do esperado", device: "ESP32-002", place: "Bebedouro C", time: "08:47", status: "reconhecido", category: null, note: "" },
  { id: "AL-03", severity: "Crítico", tone: "down", title: "Dispositivo desconectado", device: "ESP32-004", place: "Maniçoba", time: "há 3 h", status: "tratamento", category: "Equipe acionada", note: "Equipe de campo enviada para verificar o nó." },
  { id: "AL-04", severity: "Informativo", tone: "info", title: "Dispositivo reconectado", device: "ESP32-005", place: "Curaçá", time: "07:58", status: "resolvido", category: "Ajuste realizado", note: "" },
  { id: "AL-05", severity: "Atenção", tone: "warn", title: "Luminosidade acima do padrão esperado", device: "ESP32-001", place: "Bebedouro A", time: "06:15", status: "tratamento", category: "Aguardando", note: "" },
  { id: "AL-06", severity: "Informativo", tone: "info", title: "Calibração automática concluída", device: "ESP32-006", place: "Packing house", time: "05:40", status: "falso", category: null, note: "" },
  { id: "AL-07", severity: "Atenção", tone: "warn", title: "Luminosidade fora do padrão", device: "ESP32-003", place: "Nilo Coelho", time: "ontem", status: "resolvido", category: "Ajuste realizado", note: "Sensor recalibrado manualmente." },
];
export const ACTION_CATEGORIES: ActionCategory[] = ["Equipe acionada", "Ajuste realizado", "Aguardando"];
/** Alertas ainda não vistos (badge da MobileNav). Zera ao abrir Alertas. */
export const UNSEEN_ALERT_IDS = ["AL-01", "AL-02", "AL-03"];

/* Detalhes: ESP32-003 exatamente como desenhado; demais dispositivos usam valores
   coerentes com o estado (série derivada de TEMP24 em lib/series.ts). */
export const DEVICE_DETAILS: Record<string, DeviceDetail> = {
  "ESP32-001": { lux: 71, rssi: -58, uptime: "12 dias 2 h", firmware: "v1.4.2", series: null, events: [
    { time: "06:15", text: "Luminosidade acima do padrão esperado" }, { time: "06:00", text: "Rotina diária de calibração concluída" }] },
  "ESP32-002": { lux: 64, rssi: -61, uptime: "9 dias 7 h", firmware: "v1.4.2", series: null, events: [
    { time: "08:47", text: "Umidade abaixo da faixa esperada (50–80%)" }, { time: "06:00", text: "Rotina diária de calibração concluída" }] },
  "ESP32-003": { lux: 76, rssi: -64, uptime: "6 dias 4 h", firmware: "v1.4.2", series: TEMP24, events: [
    { time: "09:12", text: "Temperatura cruzou o limite de referência de 32 °C" },
    { time: "07:40", text: "Reconexão ao gateway após instabilidade de sinal" },
    { time: "06:00", text: "Rotina diária de calibração concluída" }] },
  "ESP32-004": { lux: null, rssi: null, uptime: "—", firmware: "v1.3.9", series: null, events: [
    { time: "06:42", text: "Perda de comunicação com o gateway" }, { time: "06:00", text: "Rotina diária de calibração concluída" }] },
  "ESP32-005": { lux: 69, rssi: -55, uptime: "41 min", firmware: "v1.4.2", series: null, events: [
    { time: "07:58", text: "Reconexão ao gateway" }, { time: "07:21", text: "Reinício após queda de energia" }] },
  "ESP32-006": { lux: 12, rssi: -49, uptime: "21 dias 9 h", firmware: "v1.4.1", series: null, events: [
    { time: "05:40", text: "Calibração automática concluída" }, { time: "03:10", text: "Porta da câmara aberta por 4 min" }] },
  "ESP32-007": { lux: 66, rssi: -72, uptime: "3 dias 1 h", firmware: "v1.4.2", series: null, events: [
    { time: "06:30", text: "Última leitura recebida antes de instabilidade de sinal" }, { time: "06:00", text: "Rotina diária de calibração concluída" }] },
};

/* Histórico 30 dias (último valor = leitura atual). */
export const HIST_VALS = [28.9, 29.6, 31.2, 30.4, 32.1, 33.0, 33.8, 32.9, 31.6, 30.2, 29.4, 30.8, 31.5, 32.4, 31.9, 30.6, 29.8, 29.1, 30.3, 31.4, 32.6, 33.2, 32.1, 30.9, 29.7, 28.8, 29.9, 31.1, 30.4, 28.4];
export const HIST_EVENTS = [
  { idx: 6, label: "Temperatura acima do limite — ESP32-003", tone: "crit" as const, device: "ESP32-003" },
  { idx: 20, label: "Dispositivo reconectado — ESP32-005", tone: "info" as const, device: "ESP32-005" },
];
export const HIST_INSIGHTS_DEFAULT = [
  { label: "TENDÊNCIA", tone: "accent", text: "Média diária estável entre 29 °C e 33 °C, com picos recorrentes no início da tarde." },
  { label: "EXTREMOS", tone: "muted", text: "Máxima de 33,8 °C no dia 7; mínima de 28,4 °C na leitura mais recente." },
  { label: "FORA DO PADRÃO", tone: "crit", text: "ESP32-003 permaneceu acima do limite de referência por 4 dias no período." },
] as const;

/** Composição da rede do perímetro (barra de composição da Visão Geral). */
export const PERIMETER = { ok: 24, warn: 1, down: 1 };
