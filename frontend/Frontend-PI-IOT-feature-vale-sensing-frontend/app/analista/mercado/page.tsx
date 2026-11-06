import { PageHeader } from "@/components/shell/PageHeader";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { Metric } from "@/components/data/Metric";
import { MetricStrip } from "@/components/data/MetricStrip";
import { MultiLineChart } from "@/components/data/MultiLineChart";
import { BarChart } from "@/components/data/BarChart";
import { AnalystBody, Band, BlockGate, FilterBar } from "@/components/panels/analista/shared";
import { RoutesTable } from "@/components/panels/analista/tables";
import { buildHref, culturesOf, filtersToContext, parseFilters, type RawParams } from "@/components/panels/analista/params";
import { hasPoints, toLineSeries, unionDomain } from "@/components/panels/analista/charts";
import { fmt1, fmtInt, signed, viewState } from "@/components/panels/analista/view";
import { CULTURE_LABEL, PERIOD_KEYS, PERIOD_LABEL, getMarketOverview } from "@/lib/data";
import { CULTURE_TONE } from "@/components/panels/analista/charts";

export const metadata = { title: "Mercado e logística" };
const PATH = "/analista/mercado";
const KEYS = ["periodo", "cultura"] as const;

export default async function Page({ searchParams }: { searchParams: Promise<RawParams> }) {
  const f = parseFilters(await searchParams);
  const here = buildHref(PATH, f, {}, KEYS);
  const env = await getMarketOverview(filtersToContext(f));
  const cultures = culturesOf(f);
  const pState = viewState(env, (d) => !hasPoints(d.priceSeries));
  const dState = viewState(env, (d) => d.demand.length === 0);
  const lState = viewState(env, (d) => d.logistics.routes.length === 0);
  const d = env.data;
  const destinations = d ? [...new Set(d.demand.map((x) => x.destination))] : [];

  return (
    <>
      <PageHeader title="Mercado e logística" subtitle={`Preços, demanda e rotas simulados · ${PERIOD_LABEL[f.periodo]}`} />
      <AnalystBody notice="Demonstração · TODOS os valores desta tela são simulados. Não representam preços, demanda nem rotas reais.">
        <FilterBar groups={[
          { label: "Cultura", options: [
            { label: "Todas", href: buildHref(PATH, f, { cultura: "todas" }, KEYS), active: f.cultura === "todas" },
            { label: "Manga", href: buildHref(PATH, f, { cultura: "manga" }, KEYS), active: f.cultura === "manga" },
            { label: "Uva", href: buildHref(PATH, f, { cultura: "uva" }, KEYS), active: f.cultura === "uva" },
          ] },
          { label: "Período", options: PERIOD_KEYS.map((p) => ({ label: PERIOD_LABEL[p], href: buildHref(PATH, f, { periodo: p }, KEYS), active: f.periodo === p })) },
        ]} />

        <Band labelledBy="me-price">
          <SectionHeader id="me-price" title="Preço simulado" subtitle="R$/kg (simulado)" demo />
          <BlockGate state={pState} env={env} empty="Sem dados simulados para esta cultura." retryHref={here}>
            {d && (
              <>
                <MetricStrip columns={2}>
                  {d.prices.map((p) => (
                    <Metric key={p.culture} label={`${CULTURE_LABEL[p.culture]} · último preço`} shortLabel={CULTURE_LABEL[p.culture]} value={`R$ ${fmt1(p.pricePerKg)}/kg`} delta={`${signed(p.changePct)} % no período`} tone="var(--vs-text)" caption="valor simulado" />
                  ))}
                </MetricStrip>
                <MultiLineChart
                  ariaLabel={`Preço simulado por dia em reais por quilo, ${PERIOD_LABEL[f.periodo]} (dados simulados, sem fonte real)`}
                  series={toLineSeries(d.priceSeries, cultures)}
                  xLabels={d.priceSeries[0]?.points.map((p) => p.label) ?? []}
                  xTicks={[d.priceSeries[0]?.points[0]?.label, d.priceSeries[0]?.points.at(-1)?.label].filter((x): x is string => !!x)}
                  domain={unionDomain(d.priceSeries)}
                  unit="R$/kg (simulado)"
                  height="md"
                />
              </>
            )}
          </BlockGate>
        </Band>

        <div className="vs-an-split">
          <Band labelledBy="me-dem">
            <SectionHeader id="me-dem" title="Demanda simulada" subtitle="Toneladas por destino (simulado)" demo />
            <BlockGate state={dState} env={env} empty="Sem dados simulados para esta cultura." retryHref={here}>
              {d && (
                <BarChart
                  ariaLabel="Demanda simulada em toneladas por destino e cultura (dados simulados)"
                  unit="t (simulado)"
                  series={cultures.map((c) => ({ id: c, label: CULTURE_LABEL[c], tone: CULTURE_TONE[c] }))}
                  items={destinations.map((dest) => ({ id: dest, label: dest, values: cultures.map((c) => ({ seriesId: c, value: d.demand.find((x) => x.destination === dest && x.culture === c)?.tons ?? null })) }))}
                  formatValue={undefined}
                />
              )}
            </BlockGate>
          </Band>
          <Band labelledBy="me-log">
            <SectionHeader id="me-log" title="Logística simulada" subtitle="Rotas fictícias" demo />
            <BlockGate state={lState} env={env} empty="Sem rotas simuladas para esta seleção." retryHref={here}>
              {d && (
                <>
                  <MetricStrip columns={3}>
                    <Metric label="Trânsito médio" value={`${fmtInt(d.logistics.summary.transitDays)} dias`} tone="var(--vs-text)" caption="simulado" />
                    <Metric label="Cadeia fria" value={`${d.logistics.summary.coldChainOccupancyPct} %`} tone="var(--vs-text)" caption="ocupação simulada" />
                    <Metric label="Atrasos" value={`${d.logistics.summary.delayPct} %`} tone="var(--vs-text)" caption="simulado" />
                  </MetricStrip>
                  <RoutesTable rows={d.logistics.routes.map((r) => ({ id: r.id, label: r.label, transit: `${r.transitDays} ${r.transitDays === 1 ? "dia" : "dias"}`, cold: `${r.coldChainOccupancyPct} %`, delay: `${r.delayPct} %` }))} />
                </>
              )}
            </BlockGate>
          </Band>
        </div>

        <Band labelledBy="me-src">
          <SectionHeader id="me-src" title="Fonte dos dados" demo />
          <p className="vs-an-help">Fonte: conteúdo a definir. Nenhuma fonte de mercado ou de logística está conectada; {d?.sourceNote ?? "dados simulados"}.</p>
        </Band>
      </AnalystBody>
    </>
  );
}
