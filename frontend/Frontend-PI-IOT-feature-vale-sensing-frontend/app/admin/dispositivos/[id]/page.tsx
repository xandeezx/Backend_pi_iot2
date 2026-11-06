import { notFound } from "next/navigation";
import { PageHeader } from "@/components/shell/PageHeader";
import { ConnectionPill, DeviceEvents, DeviceSheet } from "@/components/panels/admin/DeviceDetailBands";
import { ErrorBlock, StaleNote } from "@/components/panels/admin/states";
import { contextFromSearchParams, getAdminDevice } from "@/lib/data";

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }) { return { title: `Admin · dispositivo ${(await params).id}` }; }

export default async function Page({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ state?: string }> }) {
  const { id } = await params;
  const env = await getAdminDevice(contextFromSearchParams(await searchParams), id);
  if (env.error?.kind === "not-found") notFound();
  const d = env.data;
  return (
    <>
      <PageHeader title={d ? `${d.id} · ${d.place}` : "Detalhe do dispositivo"} mono={!!d} badge={d ? <> <ConnectionPill connection={d.connection} /></> : undefined}
        subtitle={env.provenance.status === 'demo' ? 'Dispositivo demonstrativo · dados simulados persistidos' : 'Detalhes persistidos do dispositivo'} back={{ href: "/admin/dispositivos", label: "Dispositivos" }} mobile="back" />
      <div className="vs-page vs-adm">
        {env.error || !d
          ? <div className="vs-adm-band"><ErrorBlock message={env.error?.message} retryHref={`/admin/dispositivos/${encodeURIComponent(id)}`} /></div>
          : <><StaleNote env={env} /><p className="vs-adm-note" role="note">{env.provenance.note}</p><DeviceSheet device={d} /><DeviceEvents device={d} /></>}
      </div>
    </>
  );
}
