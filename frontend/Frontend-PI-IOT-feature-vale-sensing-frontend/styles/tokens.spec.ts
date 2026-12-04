import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

/** Razões de contraste WCAG calculadas direto de styles/tokens.css (não dos valores copiados). */
const css = readFileSync(`${process.cwd()}/styles/tokens.css`, "utf8");
const block = (start: string, end?: string) => css.slice(css.indexOf(start), end ? css.indexOf(end) : undefined);
const dark = block(":root", '[data-theme="light"]');
const light = block('[data-theme="light"]');
const tok = (b: string, name: string) => {
  const m = b.match(new RegExp(`--vs-${name}:\\s*(#[0-9a-fA-F]{6})`));
  if (!m) throw new Error(`token ${name} não encontrado`);
  return m[1];
};
const lum = (hex: string) => {
  const c = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
  return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
};
const ratio = (a: string, b: string) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };

const BGS = ["bg", "surface", "raised"] as const;
const THEMES = [["escuro", dark], ["claro", light]] as const;

describe.each(THEMES)("tema %s", (_n, b) => {
  it.each(["text", "text-2", "text-3", "text-muted"])("texto --vs-%s ≥ 4,5:1 sobre bg, surface e raised", (t) => {
    for (const bg of BGS) expect(ratio(tok(b, t), tok(b, bg)), `${t} sobre ${bg}`).toBeGreaterThanOrEqual(4.5);
  });
  it("--vs-border-control ≥ 3:1 (WCAG 1.4.11) sobre bg, surface, raised e elevated", () => {
    for (const bg of [...BGS, "elevated"] as const) expect(ratio(tok(b, "border-control"), tok(b, bg)), `borda sobre ${bg}`).toBeGreaterThanOrEqual(3);
  });
  it.each(["accent", "ok", "warn", "crit", "info"])("cor de estado --vs-%s ≥ 4,5:1 sobre bg e surface", (t) => {
    for (const bg of ["bg", "surface"] as const) expect(ratio(tok(b, t), tok(b, bg)), `${t} sobre ${bg}`).toBeGreaterThanOrEqual(4.5);
  });
});
describe("tema claro — estados sobre raised", () => {
  it.each(["accent", "ok", "warn", "crit", "info"])("--vs-%s ≥ 4,5:1 sobre raised", (t) => {
    expect(ratio(tok(light, t), tok(light, "raised"))).toBeGreaterThanOrEqual(4.5);
  });
});
