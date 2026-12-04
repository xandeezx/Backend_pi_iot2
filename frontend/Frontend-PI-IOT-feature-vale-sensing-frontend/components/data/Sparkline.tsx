import { linePath, validCount, yFrac } from "@/lib/chart";

/** Micro-gráfico 24h (sem eixos) com faixa esperada opcional. Estados: default · loading · empty. */
export function Sparkline({ data, min, max, band, color, state = "default", label }: {
  data: number[]; min: number; max: number; band?: [number, number]; color: string; state?: "default" | "loading" | "empty"; label?: string;
}) {
  if (state === "loading") return <div className="vs-spark vs-skeleton" aria-hidden="true" />;
  if (state === "empty" || validCount(data) === 0) {
    return <div className="vs-spark" aria-hidden="true"><svg viewBox="0 0 240 30" preserveAspectRatio="none"><line x1="0" y1="15" x2="240" y2="15" stroke="var(--vs-text-muted)" strokeDasharray="3 4" vectorEffect="non-scaling-stroke" /></svg></div>;
  }
  const lastY = yFrac(data[data.length - 1], min, max);
  const bandTop = band ? yFrac(band[1], min, max) : null;
  const bandBot = band ? yFrac(band[0], min, max) : null;
  return (
    <div className="vs-spark" role="img" aria-label={label}>
      <svg viewBox="0 0 240 30" preserveAspectRatio="none" aria-hidden="true">
        {bandTop !== null && bandBot !== null && <rect x="0" y={30 * bandTop} width="240" height={30 * (bandBot - bandTop)} fill="var(--vs-raised)" />}
        <path d={linePath(data, 240, 30, min, max)} fill="none" stroke={color} strokeWidth="1.6" strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
      </svg>
      {lastY !== null && <span className="vs-spark__end" style={{ background: color, top: `${lastY * 100}%` }} />}
    </div>
  );
}
