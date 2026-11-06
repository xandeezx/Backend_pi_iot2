import { PageHeader } from "@/components/shell/PageHeader";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { MultiLineChart } from "@/components/data/MultiLineChart";
import { BarChart } from "@/components/data/BarChart";
import { AnalystBody, Band, BlockGate, FilterBar } from "@/components/panels/analista/shared";
import { ComparisonTable } from "@/components/panels/analista/tables";
import { HISTORICAL_VARIABLES, VARIABLE_META, buildHref, filtersToContext, parseFilters, type RawParams } from "@/components/panels/analista/params";
import { hasPoints, seriesLabels, toLineSeries, unionDomain } from "@/components/panels/analista/charts";
import { fmt1, signed, viewState } from "@/components/panels/analista/view";
import { CULTURE_LABEL, CULTURES, PERIOD_KEYS, PERIOD_LABEL, getAnalyticsOverview, getCultureComparison, getHistoricalAnalysis } from "@/lib/data";

export const metadata = { title: "Manga × Uva" };
const PATH = "/analista/culturas";
const KEYS = ["periodo", "variavel"] as const;

export default async function Page({ searchParams }: { searchParams: Promise<RawParams> }) {
  const f = parseFilters(await searchParams);
  const here = buildHref(PATH, f, {}, KEYS);
  const meta = VARIABLE_META[f.variavel];
  // Esta tela sempre compara as duas culturas: o filtro de cultura não se aplica.
  const ctx = filtersToContext({ ...f, cultura: "todas" });
  const [hist, cmp, ov] = await Promise.all([
    getHistoricalAnalysis(ctx, { variable: f.variavel }),
    getCultureComparison(ctx),
    getAnalyticsOverview(filtersToContext({ ...f, cultura: "todas" }, { usePeriod: false })),
  ]);
  const hState = viewState(hist, (d) => !hasPoints(d.series));
  const cState = viewState(cmp, (d) => d.rows.length === 0);
  const oState = viewState(ov, (d) => d.perProperty.length === 0);
  const rows = (cmp.data?.rows ?? []).map((r) => ({
    id: r.id, label: `${r.label} (${r.unit})`, manga: r.manga == null ? "sem dado" : fmt1(r.manga), uva: r.uva == null ? "sem dado" : fmt1(r.uva),
    diff: r.manga == null || r.uva == null ? "sem dado" : `${signed(r.manga - r.uva)} ${r.unit}`, note: r.note ?? "—",
  }));

  return (
    <>
      <PageHeader title="Manga × Uva" subtitle={`${meta.label} · ${PERIOD_LABEL[f.periodo]} · comparação entre culturas`} />
      <AnalystBody>
        <FilterBar
          help="Comparação descritiva. Não indica qual cultura está melhor."
          groups={[
            { label: "Variável", options: HISTORICAL_VARIABLES.map((v) => ({ label: VARIABLE_META[v].label, href: buildHref(PATH, f, { variavel: v }, KEYS), active: f.variavel === v })) },
            { label: "Período", options: PERIOD_KEYS.map((p) => ({ label: PERIOD_LABEL[p], href: buildHref(PATH, f, { periodo: p }, KEYS), active: f.periodo === p })) },
          ]}
        />

        <Band labelledBy="cu-chart">
          <SectionHeader id="cu-chart" title={`${meta.label}: Manga e Uva`} subtitle={`Média diária em ${meta.unit}`} demo />
          <BlockGate state={hState} env={hist} empty="Sem dados para este período." retryHref={here}>
            {hist.data && (
              <MultiLineChart
                ariaLabel={`${meta.label} por dia, Manga e Uva, ${PERIOD_LABEL[f.periodo]} (dados simulados)`}
                series={toLineSeries(hist.data.series, [...CULTURES])}
                xLabels={seriesLabels(hist.data.series)}
                xTicks={hist.data.xLabels}
                domain={unionDomain(hist.data.series)}
                unit={meta.unit}
                height="lg"
              />
            )}
          </BlockGate>
        </Band>

        <Band labelledBy="cu-diff">
          <SectionHeader id="cu-diff" title="Diferenças atuais" subtitle="Valores do momento, não dependem do período" demo />
          <BlockGate state={cState} env={cmp} empty="Sem dados para comparar." retryHref={here}>
            <ComparisonTable rows={rows} />
            {cmp.data?.note && <p className="vs-an-help">{cmp.data.note}</p>}
          </BlockGate>
        </Band>

        <Band labelledBy="cu-prop">
          <SectionHeader id="cu-prop" title="Por propriedade" subtitle="Temperatura média atual" demo />
          <BlockGate state={oState} env={ov} empty="Nenhuma propriedade para comparar." retryHref={here}>
            {ov.data && (
              <BarChart
                ariaLabel="Temperatura média atual por propriedade e cultura, em graus Celsius (dados simulados)"
                unit="°C"
                series={[{ id: "t", label: "Temperatura média", tone: "accent" }]}
                items={ov.data.perProperty.map((p) => ({ id: p.propertyId, label: `${p.name} · ${CULTURE_LABEL[p.culture]}`, values: [{ seriesId: "t", value: p.avgTemperature }] }))}
              />
            )}
          </BlockGate>
        </Band>
      </AnalystBody>
    </>
  );
}
