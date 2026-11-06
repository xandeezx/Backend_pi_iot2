import { DemoTag } from "@/components/ui/DemoTag";
import { Legend, type LegendItem, type Tone } from "@/components/data/Legend";

export type DayState = "favoravel" | "atencao" | "desfavoravel" | "sem-dado";
export interface TimelineDay {
  /** data ISO (AAAA-MM-DD); usada para comparar com a janela */
  date: string;
  /** rótulo curto exibido (ex.: "12/05") */
  label: string;
  state: DayState;
}
export interface WindowTimelineProps {
  days: TimelineDay[];
  /** início/fim (inclusive) da janela, em ISO; só início = até o fim da linha; só fim = desde o começo */
  windowStart?: string;
  windowEnd?: string;
  /** padrão true: mostra DemoTag e o aviso "Exemplo ilustrativo — não é recomendação agrícola" */
  demo?: boolean;
  ariaLabel: string;
}

const META: Record<DayState, { icon: string; text: string; tone: Tone }> = {
  favoravel: { icon: "✓", text: "Favorável", tone: "ok" },
  atencao: { icon: "!", text: "Atenção", tone: "warn" },
  desfavoravel: { icon: "✕", text: "Desfavorável", tone: "crit" },
  "sem-dado": { icon: "–", text: "Sem dado", tone: "muted" },
};
const fmtDate = (s: string) => { const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s); return m ? `${m[3]}/${m[2]}/${m[1]}` : s; };

/**
 * Linha do tempo em dias com marca de janela. Cada dia tem ícone (✓ ! ✕ –) + texto acessível, nunca só cor.
 * Rolável na horizontal dentro do próprio bloco (região focável); a página não rola. Ilustrativa quando `demo`.
 */
export function WindowTimeline({ days, windowStart, windowEnd, demo = true, ariaLabel }: WindowTimelineProps) {
  const inWindow = (d: string) => (windowStart || windowEnd) ? (!windowStart || d >= windowStart) && (!windowEnd || d <= windowEnd) : false;
  const legend: LegendItem[] = (Object.keys(META) as DayState[]).map((k) => ({ label: META[k].text, tone: META[k].tone, shape: "square", glyph: META[k].icon }));
  const hasWindow = !!(windowStart || windowEnd);
  return (
    <div className="vs-wt">
      {(demo || hasWindow) && (
        <div className="vs-wt__meta">
          {hasWindow && <span className="vs-wt__win"><span className="vs-wt__winbar" aria-hidden="true" />Janela: {windowStart ? fmtDate(windowStart) : "…"} a {windowEnd ? fmtDate(windowEnd) : "…"}</span>}
          {demo && <span className="vs-wt__demo"><DemoTag /> Exemplo ilustrativo — não é recomendação agrícola</span>}
        </div>
      )}
      <div className="vs-wt__scroll" role="region" aria-label={ariaLabel} tabIndex={0}>
        {days.length === 0
          ? <p className="vs-wt__empty">Sem dias para exibir.</p>
          : (
            <ol className="vs-wt__list">
              {days.map((d) => {
                const m = META[d.state];
                const w = inWindow(d.date);
                const title = `${d.label}: ${m.text}${w ? " (dentro da janela)" : ""}`;
                return (
                  <li key={d.date} className="vs-wt__day vs-tn" data-tone={m.tone} data-window={w ? "true" : undefined} title={title}>
                    <span className="vs-wt__icon" aria-hidden="true">{m.icon}</span>
                    <span className="vs-wt__date">{d.label}</span>
                    <span className="vs-sr">{`: ${m.text}${w ? ", dentro da janela" : ""}`}</span>
                  </li>
                );
              })}
            </ol>
          )}
      </div>
      <Legend items={legend} label="Legenda dos dias" />
    </div>
  );
}
