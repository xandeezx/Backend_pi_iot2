// Testes de lib/chart.ts. Rodar: node --experimental-strip-types --test lib/chart.test.ts
// Para provar que falham contra a implementação original: CHART_IMPL=/caminho/chart.orig.ts (ver relatório).
import { test } from "node:test";
import assert from "node:assert/strict";

interface ChartApi {
  linePath(vals: number[], w: number, h: number, min: number, max: number, close?: boolean): string;
  yFrac(v: number, min: number, max: number): number | null;
  clamp(v: number, a: number, b: number): number;
  xFrac(i: number, n: number): number;
  isNum(v: unknown): boolean;
  validCount(vals: ArrayLike<unknown>): number;
  lonePoints(vals: ArrayLike<unknown>): number[];
  isValidDomain(min: number, max: number): boolean;
}
// import dinâmico devolve `any` implícito do TS; a atribuição a ChartApi o tipa (funciona p/ a nova e p/ a original via CHART_IMPL)
const impl: ChartApi = await import(process.env.CHART_IMPL ? `file://${process.env.CHART_IMPL}` : "./chart.ts");
const { linePath, yFrac, clamp } = impl;
const NEW = !process.env.CHART_IMPL;

// ---- Implementação ORIGINAL (cópia literal) usada como referência do golden ----
function origLinePath(vals: number[], w: number, h: number, min: number, max: number, close = false) {
  const n = vals.length - 1;
  const pts = vals.map((v, i) => [(i / n) * w, h - ((v - min) / (max - min)) * h]);
  let d = pts.map((p, i) => (i ? "L" : "M") + p[0].toFixed(1) + " " + p[1].toFixed(1)).join(" ");
  if (close) d += ` L${w} ${h} L0 ${h} Z`;
  return d;
}
const origYFrac = (v: number, min: number, max: number) => 1 - (v - min) / (max - min);

// ---- Séries reais copiadas literalmente de lib/mock.ts ----
const TEMP24: number[] = [22.1, 21.8, 21.5, 21.3, 21.6, 23.0, 25.4, 27.8, 29.6, 31.0, 32.1, 32.6, 32.3, 31.5, 30.2, 29.0, 27.9, 27.1, 26.4, 25.8, 25.1, 24.5, 24.0, 28.4];
const OV_TEMP: number[] = [30.1, 32.1, 32.6, 32.3, 31.5, 30.4, 29.2, 27.9, 26.6, 25.4, 24.6, 23.9, 23.3, 22.8, 22.3, 21.9, 21.6, 21.4, 21.3, 21.7, 23.0, 24.9, 26.8, 28.4];
const OV_HUM: number[] = [58, 52, 49, 48, 50, 53, 57, 61, 65, 69, 72, 74, 76, 78, 79, 80, 81, 81, 82, 81, 78, 74, 70, 67];
const OV_LUX: number[] = [84, 91, 95, 93, 88, 76, 58, 34, 9, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 2, 15, 41, 64, 82];
const HIST_VALS: number[] = [28.9, 29.6, 31.2, 30.4, 32.1, 33.0, 33.8, 32.9, 31.6, 30.2, 29.4, 30.8, 31.5, 32.4, 31.9, 30.6, 29.8, 29.1, 30.3, 31.4, 32.6, 33.2, 32.1, 30.9, 29.7, 28.8, 29.9, 31.1, 30.4, 28.4];

const NULL_IN = null as unknown as number; // entrada inválida proposital
const UNDEF_IN = undefined as unknown as number;
const bad = (d: string) => /NaN|Infinity|undefined|null/.test(d);
const noBad = (d: string, msg?: string) => assert.ok(!bad(d), `${msg ?? ""} saída contém valor inválido: ${d}`);
// Entradas inválidas (null/undefined/NaN/Infinity) são passadas DE PROPÓSITO: o cast único abaixo é a exceção explícita ao tipo number[].
const lp = (v: ReadonlyArray<unknown>, close = false, min = 0, max = 10) => linePath(v as number[], 100, 50, min, max, close);

test("série vazia (0 pontos)", () => {
  for (const close of [false, true]) { const d = lp([], close); noBad(d); assert.equal(d, ""); }
});

test("1 ponto: representável, sem NaN", () => {
  for (const close of [false, true]) {
    const d = lp([5], close); noBad(d);
    assert.equal(d, "M50.0 25.0");
  }
});

test("2 pontos: idêntico ao original", () => {
  for (const close of [false, true]) assert.equal(lp([0, 10], close), origLinePath([0, 10], 100, 50, 0, 10, close));
  assert.equal(lp([0, 10]), "M0.0 50.0 L100.0 0.0");
});

test("NaN no início / meio / fim = lacuna", () => {
  const ini = lp([NaN, 2, 4, 6]); noBad(ini); assert.equal(ini, "M33.3 40.0 L66.7 30.0 L100.0 20.0");
  const meio = lp([2, NaN, 6, 8]); noBad(meio); assert.equal(meio, "M0.0 40.0 M66.7 20.0 L100.0 10.0");
  const fim = lp([2, 4, 6, NaN]); noBad(fim); assert.equal(fim, "M0.0 40.0 L33.3 30.0 L66.7 20.0");
  assert.equal((meio.match(/M/g) ?? []).length, 2);
});

test("null / undefined (cast) = lacuna", () => {
  for (const v of [null, undefined]) {
    const d = lp([1, v, 3, 4], true); noBad(d);
    assert.equal((d.match(/M/g) ?? []).length, 2);
  }
  noBad(lp([null, undefined, 3]));
});

test("Infinity / -Infinity = lacuna", () => {
  for (const v of [Infinity, -Infinity]) { const d = lp([1, v, 3, 4], true); noBad(d); assert.equal((d.match(/M/g) ?? []).length, 2); }
});

test("todos inválidos => vazio", () => {
  for (const close of [false, true]) {
    assert.equal(lp([NaN, NaN, NaN], close), "");
    assert.equal(lp([null, undefined, Infinity], close), "");
  }
});

test("min === max: escala degenerada, linha no meio", () => {
  const d = lp([5, 5, 5], true, 5, 5); noBad(d);
  assert.equal(d, "M0.0 25.0 L50.0 25.0 L100.0 25.0 L100 50 L0 50 Z");
  noBad(lp([1, 2, 3], false, 7, 7));
  noBad(lp([5], true, 5, 5));
});

test("domínio não finito => vazio, sem NaN", () => {
  assert.equal(lp([1, 2, 3], false, NaN, 10), "");
  assert.equal(lp([1, 2, 3], false, 0, Infinity), "");
  noBad(linePath([1, 2], NaN, 50, 0, 10));
});

test("max < min: sem NaN e espelhado (como o original)", () => {
  const d = lp([1, 2, 3], false, 10, 0); noBad(d);
  assert.equal(d, origLinePath([1, 2, 3], 100, 50, 10, 0));
});

test("valores fora do domínio: finitos e idênticos ao original", () => {
  const v = [-50, 0, 5, 10, 99];
  noBad(lp(v)); assert.equal(lp(v), origLinePath(v, 100, 50, 0, 10));
  assert.equal(lp(v, true), origLinePath(v, 100, 50, 0, 10, true));
});

test("overflow numérico (1e308) não vaza Infinity", () => {
  noBad(lp([1e308, -1e308, 0], true, -1e308, 1e308));
  noBad(lp([1, 2, 3], false, -1e308, 1e308));
});

test("série longa (>1000 pontos), com lacunas", () => {
  const v = Array.from({ length: 5000 }, (_, i) => (i % 97 === 0 ? NaN : Math.sin(i / 20) * 5 + 5));
  const d = lp(v, true); noBad(d);
  assert.ok((d.match(/M/g) ?? []).length > 40);
  const ok = Array.from({ length: 2000 }, (_, i) => Math.sin(i / 20) * 5 + 5);
  assert.equal(lp(ok, true), origLinePath(ok, 100, 50, 0, 10, true));
});

test("ponto isolado entre lacunas: 'M x y' sem NaN", () => {
  const d = lp([NaN, 5, NaN], true); noBad(d); assert.equal(d, "M50.0 25.0");
});

test("yFrac: válido idêntico ao original; inválido/degenerado nunca NaN", () => {
  for (const [v, a, b] of [[5, 0, 10], [0, 0, 10], [10, 0, 10], [-3, 0, 10], [7, 10, 0], [21.3, 20, 35]] as number[][])
    assert.equal(yFrac(v, a, b), origYFrac(v, a, b));
  assert.equal(yFrac(5, 0, 10), 0.5);
  for (const r of [yFrac(5, 5, 5), yFrac(NaN, 0, 10), yFrac(NULL_IN, 0, 10), yFrac(UNDEF_IN, 0, 10), yFrac(Infinity, 0, 10), yFrac(1, NaN, 10), yFrac(1, 0, Infinity), yFrac(1e308, -1e308, 1e308)])
    assert.ok(r === null || Number.isFinite(r), `yFrac devolveu ${r}`);
  assert.equal(yFrac(5, 5, 5), 0.5);
  assert.equal(yFrac(NaN, 0, 10), null);
});

test("clamp", () => {
  assert.equal(clamp(5, 0, 10), 5); assert.equal(clamp(-1, 0, 10), 0); assert.equal(clamp(11, 0, 10), 10);
});

test("xFrac / isNum / validCount / lonePoints (nova API)", { skip: !NEW }, () => {
  const { xFrac, isNum, validCount, lonePoints, isValidDomain } = impl;
  assert.ok(isValidDomain(0, 10) && isValidDomain(5, 5) && isValidDomain(10, 0));
  assert.ok(!isValidDomain(NaN, 10) && !isValidDomain(0, Infinity) && !isValidDomain(undefined as unknown as number, 1));
  assert.equal(xFrac(0, 24), 0); assert.equal(xFrac(23, 24), 1); assert.equal(xFrac(1, 3), 0.5);
  for (const n of [1, 0, -1, NaN]) assert.equal(xFrac(0, n), 0.5);
  assert.equal(xFrac(NaN, 5), 0.5);
  assert.ok(isNum(0) && !isNum(NaN) && !isNum(null) && !isNum(undefined) && !isNum(Infinity) && !isNum("1"));
  assert.equal(validCount([1, NaN, null, 2, Infinity]), 2);
  assert.equal(validCount([]), 0);
  assert.deepEqual(lonePoints([1, NaN, 2, 3, NaN, 4]), [0, 5]);
  assert.deepEqual(lonePoints([5]), [0]);
  assert.deepEqual(lonePoints(TEMP24), []);
});

// ---- Golden: preservação para entradas válidas (n ≥ 2, finitas, max > min) ----
const SERIES: Record<string, number[]> = { TEMP24, OV_TEMP, OV_HUM, OV_LUX, HIST_VALS };
const DOMAINS: [number, number][] = [[18, 36], [0, 100], [20, 40], [0, 100.5], [-10, 120], [25, 35], [20, 35], [0, 1], [28, 34]];
const SIZES: [number, number][] = [[1000, 1000], [1000, 820], [240, 30], [100, 50], [1000, (1 - 18 / 210) * 1000], [333.3, 77.7]];

test("golden: linePath nova == original (séries reais x domínios x tamanhos, com e sem close)", () => {
  let cases = 0;
  for (const [name, s] of Object.entries(SERIES)) {
    const slices = [s, s.slice(0, 2), s.slice(0, 3), s.slice(5, 12), s.slice(-2), [...s, ...s]];
    for (const vals of slices) for (const [mn, mx] of DOMAINS) for (const [w, h] of SIZES) for (const close of [false, true]) {
      assert.equal(linePath(vals, w, h, mn, mx, close), origLinePath(vals, w, h, mn, mx, close), `${name} len=${vals.length} dom=${mn},${mx} ${w}x${h} close=${close}`);
      cases++;
    }
    for (const [mn, mx] of DOMAINS) for (const v of s) assert.equal(yFrac(v, mn, mx), origYFrac(v, mn, mx));
  }
  assert.ok(cases > 1000);
});
