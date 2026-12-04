import { PageHeader } from "@/components/shell/PageHeader";
import { DevicesTable } from "@/components/panels/admin/DevicesTable";
import { EnvelopeGate } from "@/components/panels/admin/states";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { contextFromSearchParams, listAdminDevices } from "@/lib/data";

export const metadata = { title: "Dispositivos" };

export default async function Page({ searchParams }: { searchParams: Promise<{ state?: string }> }) {
  const env = await listAdminDevices(contextFromSearchParams(await searchParams));
  return (
    <>
      <PageHeader title="Dispositivos" subtitle={`Lista da rede · ${env.data?.length ?? 0} dispositivos · ${env.provenance.status === 'demo' ? 'inclui dados simulados' : 'cadastros do backend'}`} />
      <div className="vs-page vs-adm">
        <section className="vs-adm-band" aria-labelledby="adm-disp">
          <SectionHeader id="adm-disp" title="Dispositivos da rede" subtitle={process.env.NEXT_PUBLIC_DATA_SOURCE === 'api' ? 'ID, propriedade, cultura e conexão. Origem dos dados identificada abaixo.' : 'ID, propriedade, cultura e conexão. Dados simulados.'} demo />
          <EnvelopeGate env={env} retryHref="/admin/dispositivos" emptyMessage="Nenhum dispositivo cadastrado." isEmpty={(d) => d.length === 0}>
            {(d) => <DevicesTable devices={d} />}
          </EnvelopeGate>
        </section>
      </div>
    </>
  );
}
