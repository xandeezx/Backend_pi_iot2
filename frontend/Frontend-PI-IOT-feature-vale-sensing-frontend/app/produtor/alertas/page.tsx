import { PageHeader } from "@/components/shell/PageHeader";
import { CULTURE_LABEL, getProducerAlerts } from "@/lib/data";
import { AlertFilters, AlertsPanel } from "@/components/panels/produtor/AlertsPanel";
import { FilterBar } from "@/components/panels/produtor/FilterBar";
import { parseFilters, producerContext, type RawSearch } from "@/components/panels/produtor/filters";

export const metadata = { title: "Avisos" };

export default async function Page({ searchParams }: { searchParams: Promise<RawSearch> }) {
  const f = parseFilters(await searchParams);
  const env = await getProducerAlerts(producerContext(f));
  return (
    <>
      <PageHeader title="Avisos" subtitle={`O que aconteceu e o que observar · ${CULTURE_LABEL[f.culture]}`} />
      <div className="vs-page">
        <div className="vs-pd">
          <FilterBar pathname="/produtor/alertas" query={f.query} culture={f.culture} unknownCulture={f.unknownCulture} extra={<AlertFilters filters={f} />} />
          <AlertsPanel env={env} filters={f} />
        </div>
      </div>
    </>
  );
}
