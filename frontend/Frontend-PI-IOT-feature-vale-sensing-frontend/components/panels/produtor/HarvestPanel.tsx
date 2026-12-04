import { WindowTimeline } from "@/components/data/WindowTimeline";
import { DemoTag } from "@/components/ui/DemoTag";
import { Pill } from "@/components/ui/Pill";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { FACTOR_RATING_LABEL, type CultureHarvest, type Envelope, type FactorRating, type HarvestOutlook } from "@/lib/data";
import { Gate } from "./Gate";
import { hrefWith, type ProducerFilters } from "./filters";

const RATING: Record<FactorRating, { tone: string; glyph: string }> = {
  favoravel: { tone: "var(--vs-ok)", glyph: "✓" }, atencao: { tone: "var(--vs-warn)", glyph: "!" }, desfavoravel: { tone: "var(--vs-crit)", glyph: "✕" },
};
const fmtDate = (s: string) => { const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s); return m ? `${m[3]}/${m[2]}` : s; };

export function HarvestPanel({ env, filters }: { env: Envelope<HarvestOutlook>; filters: ProducerFilters }) {
  const retry = hrefWith("/produtor/colheita", filters.query);
  return (
    <Gate env={env} isEmpty={(h) => h.outlooks.length === 0} emptyMessage="Sem condições calculadas para esta cultura. Conteúdo a definir." retryHref={retry}>
      {(h) => <>{h.outlooks.map((o) => <Outlook key={o.culture} o={o} />)}</>}
    </Gate>
  );
}

function Outlook({ o }: { o: CultureHarvest }) {
  const days = o.timeline.map((d) => ({ date: d.date, label: d.label, state: "sem-dado" as const }));
  const label = o.cultureLabel.toLowerCase();
  return (
    <>
      <section className="vs-pd-band" aria-labelledby={`ph-dias-${o.culture}`}>
        <SectionHeader id={`ph-dias-${o.culture}`} title="Condições dos próximos dias" subtitle={`${o.cultureLabel} · ${o.window.label}`} demo />
        <p className="vs-pd-big">Janela demonstrativa: {fmtDate(o.window.start)} a {fmtDate(o.window.end)}</p>
        <WindowTimeline days={days} windowStart={o.window.start} windowEnd={o.window.end} ariaLabel={`Dias de ${label} com a janela demonstrativa`} />
        <p className="vs-pd-help">Os dias ainda não têm classificação individual nesta demonstração; só a janela e os fatores abaixo são exemplos.</p>
      </section>

      <section className="vs-pd-band" aria-labelledby={`ph-fatores-${o.culture}`}>
        <SectionHeader id={`ph-fatores-${o.culture}`} title="O que pesa nas condições" demo />
        <div className="vs-pd-tablewrap" role="region" aria-label="Fatores das condições de colheita" tabIndex={0}>
          <table className="vs-pd-table">
            <caption className="vs-sr">Fatores e situação (valores de demonstração)</caption>
            <thead><tr><th scope="col">Fator</th><th scope="col">Situação</th><th scope="col">Observação</th></tr></thead>
            <tbody>
              {o.factors.map((f) => (
                <tr key={f.id}>
                  <th scope="row">{f.label}</th>
                  <td><Pill tone={RATING[f.rating].tone}><span aria-hidden="true">{RATING[f.rating].glyph}</span> {FACTOR_RATING_LABEL[f.rating]}</Pill></td>
                  <td>{f.text}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="vs-pd-help">{o.confidenceNote}</p>
      </section>

      <section className="vs-pd-band" aria-labelledby={`ph-export-${o.culture}`}>
        <SectionHeader id={`ph-export-${o.culture}`} title="Exportação" subtitle={`Informações de exemplo para exportar ${label}`} demo />
        {o.exportNotes.length === 0
          ? <p className="vs-pd-help">Sem informações de exportação para esta cultura. Conteúdo a definir.</p>
          : <ul className="vs-pd-list">{o.exportNotes.map((n) => <li key={n} className="vs-pd-row">{n}</li>)}</ul>}
        <p className="vs-pd-help">São textos de exemplo sobre exportação das frutas. Nenhum arquivo é gerado e nada aqui é real.</p>
      </section>

      <details className="vs-pd-details">
        <summary>Como ler esta tela</summary>
        <p>Esta tela é uma demonstração <DemoTag />. Os dias, a janela e os fatores são simulados. Não use para decidir quando colher. {o.disclaimer}</p>
        <p>Os critérios reais ainda serão definidos com a equipe agronômica (conteúdo a definir).</p>
      </details>
    </>
  );
}
