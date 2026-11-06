/**
 * Geometria dos gráficos SVG (mesma função `path()` do protótipo).
 *
 * Semântica de entradas inválidas (nunca produz NaN/Infinity na saída):
 *  - valor não finito/ausente (NaN, null, undefined, ±Infinity) = LACUNA: a linha é interrompida (novo "M");
 *  - 1 ponto (ou ponto isolado entre lacunas) = "M x y" sem segmento; o x de uma série de 1 ponto é o centro;
 *  - série vazia / sem pontos válidos = "" (o componente mostra o estado vazio);
 *  - domínio degenerado (min === max) = linha no meio; domínio não finito = "".
 */

/** Número finito utilizável (rejeita NaN, ±Infinity, null, undefined e não-números). */
export const isNum = (v: unknown): v is number => typeof v === "number" && Number.isFinite(v);

/** Domínio utilizável: min e max finitos (min === max é tratado como escala degenerada em norm). */
export const isValidDomain = (min: number, max: number): boolean => isNum(min) && isNum(max);

/** Quantidade de valores finitos na série. */
export const validCount = (vals: ArrayLike<unknown>): number => {
  let c = 0;
  for (let i = 0; i < vals.length; i++) if (isNum(vals[i])) c++;
  return c;
};

/** Fração horizontal (0–1) do índice i numa série de n pontos. n ≤ 1 → centro (0.5). Sempre finita. */
export function xFrac(i: number, n: number): number {
  if (!(n > 1) || !isNum(i)) return 0.5;
  return i / (n - 1);
}

/** Valor normalizado (0 = min, 1 = max) ou null se v/domínio forem inválidos. min === max → 0.5 (escala degenerada). */
export function norm(v: number, min: number, max: number): number | null {
  if (!isNum(v) || !isNum(min) || !isNum(max)) return null;
  if (min === max) return 0.5;
  const t = (v - min) / (max - min);
  return Number.isFinite(t) ? t : null;
}

/** Posição normalizada (0–1, topo = 0) de um valor num domínio; null se inválida (o chamador omite o elemento). */
export const yFrac = (v: number, min: number, max: number): number | null => {
  const t = norm(v, min, max);
  return t === null ? null : 1 - t;
};
export const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));

/** Índices de pontos válidos sem vizinho válido (não aparecem como linha; o componente desenha um ponto). */
export function lonePoints(vals: ArrayLike<unknown>): number[] {
  const out: number[] = [];
  for (let i = 0; i < vals.length; i++) {
    if (isNum(vals[i]) && !isNum(vals[i - 1]) && !isNum(vals[i + 1])) out.push(i);
  }
  return out;
}

export function linePath(vals: number[], w: number, h: number, min: number, max: number, close = false) {
  if (!isNum(w) || !isNum(h) || !isNum(min) || !isNum(max)) return "";
  const N = vals.length;
  const n = N - 1;
  const fx = (i: number) => (N > 1 ? (i / n) * w : w / 2);
  let d = "";
  let runStart = -1;
  let runEnd = -1;
  const flush = () => {
    if (close && runStart >= 0 && runEnd > runStart) {
      const xe = runEnd === N - 1 ? `${w}` : fx(runEnd).toFixed(1);
      const xs0 = runStart === 0 ? "0" : fx(runStart).toFixed(1);
      d += ` L${xe} ${h} L${xs0} ${h} Z`;
    }
    runStart = -1;
  };
  for (let i = 0; i < N; i++) {
    const t = norm(vals[i], min, max);
    const x = fx(i);
    const y = t === null ? NaN : h - t * h;
    if (t === null || !Number.isFinite(y) || !Number.isFinite(x)) { flush(); continue; }
    d += (d === "" ? "" : " ") + (runStart < 0 ? "M" : "L") + x.toFixed(1) + " " + y.toFixed(1);
    if (runStart < 0) runStart = i;
    runEnd = i;
  }
  flush();
  return d;
}
