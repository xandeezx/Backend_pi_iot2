import type { AdminEvent, Report } from "@/lib/data";
import { BarChart } from "@/components/data/BarChart";
import { Legend } from "@/components/data/Legend";
import { Metric } from "@/components/data/Metric";
import { MetricStrip } from "@/components/data/MetricStrip";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { EventList } from "./AdminOverviewView";
import { EVENT_KIND_LABEL, fmtDateTime } from "./format";

export function ReportBody({ report }: { report: Report }) {
  return (
    <>
      <p className="vs-adm-callout" role="note">{report.simulated ? `Relatório com dados simulados identificados (${report.period}).` : `Relatório do backend (${report.period}).`} Gerado em {fmtDateTime(report.generatedAt)}.</p>
      {report.sections.length === 0 && <p className="vs-adm-note">Sem seções neste relatório.</p>}
      {report.sections.map((s, i) => (
        <section key={s.heading} className="vs-adm-band" aria-labelledby={`rep-${i}`}>
          <SectionHeader id={`rep-${i}`} title={s.heading} demo />
          <MetricStrip columns={Math.min(5, Math.max(2, s.items.length)) as 2 | 3 | 4 | 5}>
            {s.items.map((it) => <Metric key={it.label} label={it.label} value={it.value} tone="var(--vs-text)" />)}
          </MetricStrip>
        </section>
      ))}
    </>
  );
}

export function EventsReport({ events }: { events: AdminEvent[] }) {
  const kinds = Object.keys(EVENT_KIND_LABEL) as AdminEvent["kind"][];
  const items = kinds.map((k) => ({ id: k, label: EVENT_KIND_LABEL[k], values: [{ seriesId: "n", value: events.filter((e) => e.kind === k).length }] }));
  return (
    <>
      <p className="vs-adm-callout" role="note">{process.env.NEXT_PUBLIC_DATA_SOURCE === 'api' ? 'Eventos persistidos no backend. Cenários acadêmicos são identificados como “Simulado”; os demais acessos foram registrados pela autenticação.' : 'Histórico de eventos simulado. Eventos de acesso são fictícios e não representam registros reais de login.'}</p>
      <section className="vs-adm-band" aria-labelledby="rep-ev-c">
        <SectionHeader id="rep-ev-c" title="Eventos por tipo" demo />
        <BarChart items={items} series={[{ id: "n", label: "Eventos", tone: "info" }]} unit="eventos" ariaLabel="Quantidade de eventos por tipo; cenários simulados identificados na lista" formatValue={(v) => String(v)} />
      </section>
      <section className="vs-adm-band" aria-labelledby="rep-ev-l">
        <SectionHeader id="rep-ev-l" title="Histórico de eventos" demo />
        <Legend label="Gravidade" items={[{ label: "Informação", tone: "info", shape: "dot", glyph: "●" }, { label: "Atenção", tone: "warn", shape: "triangle", glyph: "▲" }, { label: "Crítico", tone: "crit", shape: "square", glyph: "■" }]} />
        <EventList events={events} limit={50} />
      </section>
    </>
  );
}
