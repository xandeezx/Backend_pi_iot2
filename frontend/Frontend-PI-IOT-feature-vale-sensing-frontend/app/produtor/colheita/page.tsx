import { PageHeader } from "@/components/shell/PageHeader";
import { CULTURE_LABEL, getHarvestOutlook } from "@/lib/data";
import { FilterBar } from "@/components/panels/produtor/FilterBar";
import { HarvestPanel } from "@/components/panels/produtor/HarvestPanel";
import { parseFilters, producerContext, type RawSearch } from "@/components/panels/produtor/filters";

export const metadata = { title: "Colheita" };

export default async function Page({ searchParams }: { searchParams: Promise<RawSearch> }) {
  const f = parseFilters(await searchParams);
  const env = await getHarvestOutlook(producerContext(f));
  return (
    <>
      <PageHeader title="Colheita" subtitle={process.env.NEXT_PUBLIC_DATA_SOURCE === 'api' ? `Janela de colheita para ${CULTURE_LABEL[f.culture].toLowerCase()} · depende de Data Science` : `Condições dos próximos dias para ${CULTURE_LABEL[f.culture].toLowerCase()} · demonstração`} />
      <div className="vs-page">
        <div className="vs-pd">
          <p className="vs-pd-warn" role="note">{process.env.NEXT_PUBLIC_DATA_SOURCE === 'api' ? 'Modelo de janela de colheita não integrado. Previsão meteorológica e leituras de sensores não são recomendações de colheita.' : 'Demonstração · Não é recomendação de colheita. Os critérios ainda serão definidos com a equipe agronômica.'}</p>
          <FilterBar pathname="/produtor/colheita" query={f.query} culture={f.culture} unknownCulture={f.unknownCulture} />
          <HarvestPanel env={env} filters={f} />
        </div>
      </div>
    </>
  );
}
