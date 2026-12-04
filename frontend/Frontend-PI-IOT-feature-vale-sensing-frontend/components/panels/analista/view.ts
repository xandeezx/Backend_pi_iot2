/* Estado de exibição de um bloco a partir do Envelope. Puro. */
import type { Envelope } from "@/lib/data";

export type ViewState = "ok" | "loading" | "error" | "empty" | "stale";

/** error: sem dado ou envelope com erro; empty: dado presente porém sem itens; stale: dado desatualizado. */
export function viewState<T>(env: Envelope<T>, isEmpty: (d: T) => boolean): ViewState {
  if (env.error || env.data === null || env.provenance.status === "indisponivel") return "error";
  if (isEmpty(env.data)) return "empty";
  if (env.provenance.status === "stale") return "stale";
  return "ok";
}

const NF1 = new Intl.NumberFormat("pt-BR", { maximumFractionDigits: 1 });
const NF2 = new Intl.NumberFormat("pt-BR", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
export const fmt1 = (v: number | null | undefined) => (v == null || !Number.isFinite(v) ? "—" : NF1.format(v));
export const fmt2 = (v: number | null | undefined) => (v == null || !Number.isFinite(v) ? "—" : NF2.format(v));
export const fmtInt = (v: number) => new Intl.NumberFormat("pt-BR").format(v);

const DT = new Intl.DateTimeFormat("pt-BR", { timeZone: "America/Sao_Paulo", day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit" });
export const fmtDateTime = (iso: string | null | undefined) => {
  if (!iso) return "sem registro";
  const d = new Date(iso);
  return Number.isNaN(d.getTime()) ? "sem registro" : DT.format(d);
};

export const signed = (v: number, f: (n: number) => string = fmt1) => `${v > 0 ? "+" : ""}${f(v)}`;
