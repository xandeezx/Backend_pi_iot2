import Link from "next/link";
import type { AdminEvent, AdminOverview } from "@/lib/data";
import { Metric } from "@/components/data/Metric";
import { MetricStrip } from "@/components/data/MetricStrip";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { EVENT_KIND_LABEL, SEVERITY_META, fmtDateTime } from "./format";

const SYS: Record<AdminOverview["system"]["state"], { label: string; glyph: string; tone: string }> = {
  operacional: { label: "Operacional", glyph: "●", tone: "var(--vs-ok)" },
  degradado: { label: "Degradado", glyph: "▲", tone: "var(--vs-warn)" },
  indisponivel: { label: "Indisponível", glyph: "■", tone: "var(--vs-crit)" },
};

export function SystemBand({ overview }: { overview: AdminOverview }) {
  const s = SYS[overview.system.state];
  return (
    <section className="vs-adm-band" aria-labelledby="adm-rede">
      <SectionHeader id="adm-rede" title="Rede" demo actions={<Link href="/admin/dispositivos" className="vs-link-md">Dispositivos →</Link>} />
      <p className="vs-adm-sys"><span style={{ color: s.tone }} aria-hidden="true">{s.glyph} </span><strong>{s.label}.</strong> {overview.system.text}</p>
      <MetricStrip columns={4}>
        <Metric label="Dispositivos" value={String(overview.deviceCount)} tone="var(--vs-text)" />
        {overview.indicators.slice(0, 3).map((i) => <Metric key={i.id} label={i.label} value={String(i.value)} tone="var(--vs-text)" />)}
      </MetricStrip>
    </section>
  );
}

export function AccessBand({ overview }: { overview: AdminOverview }) {
  return (
    <section className="vs-adm-band" aria-labelledby="adm-acessos">
      <SectionHeader id="adm-acessos" title={process.env.NEXT_PUBLIC_DATA_SOURCE === 'api' ? 'Cadastros' : 'Cadastros de demonstração'} demo actions={<><Link href="/admin/usuarios" className="vs-link-md">Usuários →</Link> <Link href="/admin/perfis" className="vs-link-md">Perfis →</Link></>} />
      <MetricStrip columns={3}>
        <Metric label={process.env.NEXT_PUBLIC_DATA_SOURCE === 'api' ? 'Usuários cadastrados' : 'Usuários fictícios'} value={String(overview.userCount)} tone="var(--vs-text)" />
        <Metric label="Com situação ativa" value={String(overview.activeUserCount)} tone="var(--vs-text)" />
        <Metric label="Perfis descritos" value="3" tone="var(--vs-text)" />
      </MetricStrip>
    </section>
  );
}

export function EventList({ events, limit = 8 }: { events: AdminEvent[]; limit?: number }) {
  return (
    <ul className="vs-adm-events">
      {events.slice(0, limit).map((e) => {
        const sev = SEVERITY_META[e.severity];
        return (
          <li key={e.id} className="vs-adm-event">
            <time dateTime={e.at} className="vs-adm-event__t">{fmtDateTime(e.at)}</time>
            <span className="vs-adm-event__sev" style={{ color: sev.tone }}><span aria-hidden="true">{sev.glyph} </span>{sev.label}</span>
            <span className="vs-adm-event__k">{EVENT_KIND_LABEL[e.kind]}</span>
            <span className="vs-adm-event__x">{e.text}</span>
          </li>
        );
      })}
    </ul>
  );
}

export function EventsBand({ events }: { events: AdminEvent[] }) {
  return (
    <section className="vs-adm-band" aria-labelledby="adm-eventos">
      <SectionHeader id="adm-eventos" title="Eventos recentes" demo actions={<Link href="/admin/relatorios?tipo=eventos" className="vs-link-md">Ver relatórios →</Link>} />
      <EventList events={events} />
    </section>
  );
}
