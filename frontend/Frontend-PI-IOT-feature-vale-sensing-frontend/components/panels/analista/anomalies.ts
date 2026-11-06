/* Formatação de data curta (America/Sao_Paulo) para listas de ocorrências. Puro. */
const D = new Intl.DateTimeFormat("pt-BR", { timeZone: "America/Sao_Paulo", day: "2-digit", month: "short" });
export const dayLabelOf = (iso: string): string => {
  const d = new Date(iso);
  return Number.isNaN(d.getTime()) ? "—" : D.format(d);
};
