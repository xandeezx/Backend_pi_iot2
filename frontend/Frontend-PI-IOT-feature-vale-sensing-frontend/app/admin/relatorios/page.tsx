import { PageHeader } from "@/components/shell/PageHeader";
import { EnvelopeGate } from "@/components/panels/admin/states";
import { EventsReport, ReportBody } from "@/components/panels/admin/ReportsView";
import { ChipLink } from "@/components/ui/ChipLink";
import { contextFromSearchParams, getReport, listEvents } from "@/lib/data";

export const metadata = { title: "Relatórios" };

const TYPES = [
  { id: "operacao", label: "Operação", report: "rel-operacao" },
  { id: "eventos", label: "Histórico de eventos", report: null },
  { id: "qualidade", label: "Qualidade", report: "rel-qualidade" },
  { id: "seguranca", label: process.env.NEXT_PUBLIC_DATA_SOURCE === 'api' ? 'Segurança' : 'Segurança (simulada)', report: "rel-seguranca" },
] as const;

export default async function Page({ searchParams }: { searchParams: Promise<{ state?: string; tipo?: string }> }) {
  const sp = await searchParams;
  const ctx = contextFromSearchParams(sp);
  const type = TYPES.find((t) => t.id === sp.tipo) ?? TYPES[0];
  const retry = `/admin/relatorios?tipo=${type.id}`;
  const stateQ = sp.state ? `&state=${encodeURIComponent(sp.state)}` : "";
  return (
    <>
      <PageHeader title="Relatórios" subtitle={process.env.NEXT_PUBLIC_DATA_SOURCE === 'api' ? 'Operação, segurança e testes do backend' : 'Relatórios simulados · demonstração'} />
      <div className="vs-page vs-adm">
        <nav className="vs-adm-band vs-adm-filters" aria-label="Tipo de relatório">
          {TYPES.map((t) => <ChipLink key={t.id} href={`/admin/relatorios?tipo=${t.id}${stateQ}`} active={t.id === type.id}>{t.label}</ChipLink>)}
        </nav>
        {type.report === null
          ? <EnvelopeGate env={await listEvents(ctx)} retryHref={retry} emptyMessage="Nenhum evento no período." isEmpty={(e) => e.length === 0}>{(e) => <EventsReport events={e} />}</EnvelopeGate>
          : <EnvelopeGate env={await getReport(ctx, type.report)} retryHref={retry} emptyMessage="Nenhum dado neste relatório." isEmpty={(r) => r.sections.length === 0}>{(r) => <ReportBody report={r} />}</EnvelopeGate>}
      </div>
    </>
  );
}
