import Link from "next/link";
import { Metric } from "@/components/data/Metric";
import { MetricStrip } from "@/components/data/MetricStrip";
import { WindowTimeline } from "@/components/data/WindowTimeline";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { StateView } from "@/components/status/StateView";
import { isOpen } from "@/lib/alertMachine";
import { CULTURE_LABEL, type CultureHarvest, type Envelope, type HarvestOutlook, type HealthCounts, type ProducerAlerts, type ProducerHome } from "@/lib/data";
import { Gate } from "./Gate";
import { fmtDateTime, fmtWithUnit } from "./format";
import { hrefWith, type ProducerFilters } from "./filters";
import { SeverityBadge } from "./SeverityBadge";

const TONE: Record<string, string> = { temperatura: "var(--vs-accent)", "umidade-ar": "var(--vs-info)", "umidade-solo": "var(--vs-ok)", luminosidade: "var(--vs-warn)" };
const SHORT: Record<string, string> = { luminosidade: "Luz" };

export function areaSituation(h: HealthCounts): string {
  if (h.offline > 0) return `${h.offline} ${h.offline === 1 ? "ponto sem comunicação" : "pontos sem comunicação"}`;
  if (h.atencao > 0) return `${h.atencao} ${h.atencao === 1 ? "ponto em atenção" : "pontos em atenção"}`;
  return "Tudo certo";
}

export function todaySentence(alerts: ProducerAlerts): string {
  const open = alerts.alerts.filter((a) => isOpen(a.status));
  if (open.length === 0) return "Nenhum aviso aberto. Tudo certo por enquanto.";
  const crit = open.filter((a) => a.severity === "Crítico").length;
  const base = `${open.length} ${open.length === 1 ? "aviso aberto" : "avisos abertos"}`;
  return crit > 0 ? `${base}, ${crit} ${crit === 1 ? "crítico" : "críticos"}.` : `${base}.`;
}

export function HomePanel({ home, harvest, alerts, filters }: { home: Envelope<ProducerHome>; harvest: Envelope<HarvestOutlook>; alerts: Envelope<ProducerAlerts>; filters: ProducerFilters }) {
  const q = filters.query;
  const self = hrefWith("/produtor", q);
  const label = CULTURE_LABEL[filters.culture];
  return (
    <>
      <section className="vs-pd-band" aria-labelledby="pd-hoje">
        <SectionHeader id="pd-hoje" title="Situação de hoje" demo actions={<Link className="vs-link-md" href={hrefWith("/produtor/alertas", q)}>Ver avisos →</Link>} />
        <Gate env={alerts} isEmpty={() => false} emptyMessage="" retryHref={self}>
          {(a) => <p className="vs-pd-big" role="status">{todaySentence(a)}</p>}
        </Gate>
      </section>

      <section className="vs-pd-band" aria-labelledby="pd-agora">
        <SectionHeader id="pd-agora" title="Agora nas suas áreas" subtitle={`Média das áreas de ${label.toLowerCase()}`} demo />
        <Gate env={home} isEmpty={(h) => h.properties.length === 0} emptyMessage={`Nenhuma área cadastrada para ${label.toLowerCase()}.`} retryHref={self}>
          {(h) => (
            <>
              <MetricStrip columns={4}>
                {h.indicators.map((i) => (
                  <Metric key={i.id} label={i.label.toUpperCase()} shortLabel={SHORT[i.id] ?? i.label} value={fmtWithUnit(i.value, i.unit)} tone={TONE[i.id] ?? "var(--vs-text)"}
                    state={i.value === null ? "no-data" : "default"} caption={i.value === null ? (i.unavailableReason ?? "Sem medição") : i.id === "luminosidade" ? "Índice de luz (demonstração)" : undefined} />
                ))}
              </MetricStrip>
              <p className="vs-pd-help">{h.sensorHealth.online} de {h.sensorHealth.total} pontos de medição com comunicação normal.</p>
            </>
          )}
        </Gate>
      </section>

      <div className="vs-pd-cols">
        <section className="vs-pd-band" aria-labelledby="pd-colheita">
          <SectionHeader id="pd-colheita" title="Condições de colheita" demo actions={<Link className="vs-link-md" href={hrefWith("/produtor/colheita", q)}>Ver detalhes →</Link>} />
          <Gate env={harvest} isEmpty={(h) => h.outlooks.length === 0} emptyMessage="Ainda não há condições para esta cultura. Conteúdo a definir." retryHref={self}>
            {(h) => <HarvestSummary outlook={h.outlooks[0]!} />}
          </Gate>
        </section>

        <section className="vs-pd-band" aria-labelledby="pd-areas">
          <SectionHeader id="pd-areas" title="Suas áreas" demo />
          <Gate env={home} isEmpty={(h) => h.properties.length === 0} emptyMessage="Nenhuma área cadastrada para esta cultura." retryHref={self}>
            {(h) => (
              <ul className="vs-pd-list">
                {h.properties.map((p) => (
                  <li key={p.id} className="vs-pd-row">
                    <span><strong>{p.name}</strong> <span className="vs-pd-muted">· {p.cultureLabel}</span></span>
                    <span>{areaSituation(p.health)}</span>
                  </li>
                ))}
              </ul>
            )}
          </Gate>
        </section>
      </div>

      <section className="vs-pd-band" aria-labelledby="pd-avisos">
        <SectionHeader id="pd-avisos" title="Últimos avisos" demo actions={<Link className="vs-link-md" href={hrefWith("/produtor/alertas", q)}>Ver todos →</Link>} />
        <Gate env={alerts} isEmpty={(a) => a.alerts.length === 0} emptyMessage="Nenhum aviso para esta cultura." retryHref={self}>
          {(a) => (
            <ul className="vs-pd-list">
              {[...a.alerts].sort((x, y) => y.occurredAt.localeCompare(x.occurredAt)).slice(0, 3).map((al) => (
                <li key={al.id} className="vs-pd-row">
                  <Link href={`${hrefWith("/produtor/alertas", { ...q, situacao: isOpen(al.status) ? "abertos" : "encerrados" })}#aviso-${al.id}`} className="vs-pd-rowlink">{al.plainTitle}</Link>
                  <span className="vs-pd-muted">{al.place} · {fmtDateTime(al.occurredAt)}</span>
                  <SeverityBadge severity={al.severity} />
                </li>
              ))}
            </ul>
          )}
        </Gate>
      </section>
    </>
  );
}

function HarvestSummary({ outlook }: { outlook: CultureHarvest }) {
  const i = outlook.timeline.findIndex((d) => d.kind === "hoje");
  const days = outlook.timeline.slice(Math.max(0, i), Math.max(0, i) + 5).map((d) => ({ date: d.date, label: d.label, state: "sem-dado" as const }));
  if (days.length === 0) return <StateView kind="empty" message="Ainda não há condições para esta cultura. Conteúdo a definir." />;
  return <WindowTimeline days={days} windowStart={outlook.window.start} windowEnd={outlook.window.end} ariaLabel={`Próximos ${days.length} dias de ${outlook.cultureLabel.toLowerCase()}, janela demonstrativa`} />;
}
