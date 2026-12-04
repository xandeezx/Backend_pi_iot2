import { PageHeader } from "@/components/shell/PageHeader";
import { WeatherForecast } from '@/components/data/WeatherForecast';
import { CULTURE_LABEL, PERIOD_LABEL, getProducerClimate } from "@/lib/data";
import { ClimatePanel } from "@/components/panels/produtor/ClimatePanel";
import { FilterBar } from "@/components/panels/produtor/FilterBar";
import { parseFilters, producerContext, type RawSearch } from "@/components/panels/produtor/filters";

export const metadata = { title: "Clima" };

export default async function Page({ searchParams }: { searchParams: Promise<RawSearch> }) {
  const f = parseFilters(await searchParams);
  const env = await getProducerClimate(producerContext(f));
  return (
    <>
      <PageHeader title="Clima" subtitle={`Temperatura, umidade e luz · ${CULTURE_LABEL[f.culture]} · ${PERIOD_LABEL[f.period]}`} />
      <div className="vs-page">
        <div className="vs-pd">
          <FilterBar pathname="/produtor/clima" query={f.query} culture={f.culture} period={f.period} unknownCulture={f.unknownCulture} />
          <ClimatePanel env={env} filters={f} />
          {process.env.NEXT_PUBLIC_DATA_SOURCE === 'api' && <WeatherForecast />}
        </div>
      </div>
    </>
  );
}
