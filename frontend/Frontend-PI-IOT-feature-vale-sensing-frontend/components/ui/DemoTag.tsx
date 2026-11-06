import { cx } from "@/lib/cx";

/**
 * Pílula discreta que identifica dado simulado. Identificação por texto + borda tracejada (nunca só cor).
 * O texto visível é `label`; leitores de tela recebem também "dados simulados para demonstração".
 */
export function DemoTag({ label = "Demonstração", title, className }: { label?: string; title?: string; className?: string }) {
  return (
    <span className={cx("vs-demo", className)} title={title ?? "Dados simulados para demonstração"}>
      {label}
      <span className="vs-sr"> — dados simulados para demonstração</span>
    </span>
  );
}
