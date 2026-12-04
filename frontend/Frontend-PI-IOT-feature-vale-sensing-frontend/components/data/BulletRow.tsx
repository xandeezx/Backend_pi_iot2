import { fmt1 } from "@/lib/format";

/** Bullet horizontal: valor atual vs faixa esperada da região. Escala 10–38 °C. */
export function BulletRow({ name, sub, value, range, scale = [10, 38], noData }: {
  name: string; sub: string; value: number | null; range: [number, number]; scale?: [number, number]; noData?: boolean;
}) {
  const pct = (v: number) => ((v - scale[0]) / (scale[1] - scale[0])) * 100;
  const none = noData || value == null;
  const above = !none && value! > range[1];
  const aria = none ? `${name}: sem dados` : `${name}: ${fmt1(value!)} °C, ${above ? "acima" : "dentro"} da faixa de ${range[0]} a ${range[1]} °C`;
  return (
    <div className="vs-bullet" role="group" aria-label={aria}>
      <span className="vs-bullet__name"><span>{name}</span><span className="vs-bullet__sub">{sub}</span></span>
      <span className="vs-bullet__track" aria-hidden="true">
        <span className="vs-bullet__rail" />
        <span className="vs-bullet__band" style={{ left: `${pct(range[0])}%`, width: `${pct(range[1]) - pct(range[0])}%` }} />
        <span className="vs-bullet__limit" style={{ left: `${pct(range[1])}%` }} />
        {!none && <span className={above ? "vs-bullet__marker is-above" : "vs-bullet__marker"} style={{ left: `${pct(value!)}%` }} />}
      </span>
      <span className="vs-bullet__value" style={{ color: above ? "var(--vs-crit)" : none ? "var(--vs-text-muted)" : "var(--vs-text)" }}>{none ? "—" : `${fmt1(value!)} °C`}</span>
    </div>
  );
}
