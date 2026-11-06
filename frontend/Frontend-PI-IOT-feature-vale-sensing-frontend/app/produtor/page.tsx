import { PageHeader } from "@/components/shell/PageHeader";
import { CULTURE_LABEL, getHarvestOutlook, getProducerAlerts, getProducerHome } from "@/lib/data";
import { FilterBar } from "@/components/panels/produtor/FilterBar";
import { HomePanel } from "@/components/panels/produtor/HomePanel";
import { parseFilters, producerContext, type RawSearch } from "@/components/panels/produtor/filters";

export const metadata = { title: "Início" };

export default async function Page({ searchParams }: { searchParams: Promise<RawSearch> }) {
  const f = parseFilters(await searchParams);
  const ctx = producerContext(f);
  const [home, harvest, alerts] = await Promise.all([getProducerHome(ctx), getHarvestOutlook(ctx), getProducerAlerts(ctx)]);
  return (
    <>
      <PageHeader title="Início" subtitle={`Como estão suas lavouras agora · ${CULTURE_LABEL[f.culture]}`} />
      <div className="vs-page">
        <div className="vs-pd">
          <FilterBar pathname="/produtor" query={f.query} culture={f.culture} unknownCulture={f.unknownCulture} />
          <HomePanel home={home} harvest={harvest} alerts={alerts} filters={f} />
        </div>
      </div>
    </>
  );
}
