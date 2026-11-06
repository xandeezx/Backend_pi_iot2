import { PageHeader } from "@/components/shell/PageHeader";
import { AccessBand, EventsBand, SystemBand } from "@/components/panels/admin/AdminOverviewView";
import { EnvelopeGate } from "@/components/panels/admin/states";
import { contextFromSearchParams, getAdminOverview, listEvents } from "@/lib/data";

export const metadata = { title: "Painel" };

export default async function Page({ searchParams }: { searchParams: Promise<{ state?: string }> }) {
  const ctx = contextFromSearchParams(await searchParams);
  const [overview, events] = await Promise.all([getAdminOverview(ctx), listEvents(ctx)]);
  return (
    <>
      <PageHeader title="Painel" subtitle={process.env.NEXT_PUBLIC_DATA_SOURCE === 'api' ? 'Rede, contas e eventos persistidos · simulações identificadas' : 'Rede, cadastros e eventos recentes · demonstração'} />
      <div className="vs-page vs-adm">
        <EnvelopeGate env={overview} retryHref="/admin" emptyMessage="Sem dados da rede." isEmpty={(o) => o.deviceCount === 0 && o.userCount === 0}>
          {(o) => <><SystemBand overview={o} /><AccessBand overview={o} /></>}
        </EnvelopeGate>
        <div className="vs-adm-band">
          <EnvelopeGate env={events} retryHref="/admin" emptyMessage="Nenhum evento recente." isEmpty={(e) => e.length === 0}>
            {(e) => <EventsBand events={e} />}
          </EnvelopeGate>
        </div>
      </div>
    </>
  );
}
