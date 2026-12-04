import { PageHeader } from "@/components/shell/PageHeader";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { Metric } from "@/components/data/Metric";
import { MetricStrip } from "@/components/data/MetricStrip";
import { MultiLineChart } from "@/components/data/MultiLineChart";
import { AnalystBody, Band, BlockGate, FilterBar } from "@/components/panels/analista/shared";
import { AnomaliesTable } from "@/components/panels/analista/tables";
import { HISTORICAL_VARIABLES, VARIABLE_META, buildHref, culturesOf, filtersToContext, parseFilters, type RawParams } from "@/components/panels/analista/params";
import { hasPoints, seriesLabels, summarize, toLineAnomalies, toLineSeries, unionDomain } from "@/components/panels/analista/charts";
import { dayLabelOf } from "@/components/panels/analista/anomalies";
import { fmt1, viewState } from "@/components/panels/analista/view";
import { CULTURE_LABEL, PERIOD_KEYS, PERIOD_LABEL, getHistoricalAnalysis } from "@/lib/data";

export const metadata = { title: "Histórico" };
const PATH = "/analista/historico";
const KEYS = ["periodo", "cultura", "variavel"] as const;

export default async function Page({ searchParams }: { searchParams: Promise<RawParams> }) {
  const f = parseFilters(await searchParams);
  const here = buildHref(PATH, f, {}, KEYS);
  const meta = VARIABLE_META[f.variavel];
  const env = await getHistoricalAnalysis(filtersToContext(f), { variable: f.variavel });
  const state = viewState(env, (d) => !hasPoints(d.series));
  const d = env.data;
  const cultures = culturesOf(f);
  const sums = d ? d.series.map((s, i) => ({ c: cultures[i]!, s: summarize(s) })) : [];
  const rows = (d?.anomalies ?? []).map((a) => ({
    id: a.id, when: dayLabelOf(a.t), culture: CULTURE_LABEL[a.culture], value: `${fmt1(a.value)} ${meta.unit}`, reason: a.reason, severity: a.severity === "critico" ? "Crítica" : "Informativa",
  }));

  return (
    <>
      <PageHeader title="Histórico" subtitle={`${meta.label} · ${PERIOD_LABEL[f.periodo]} · séries por cultura`} />
      <AnalystBody>
        <FilterBar
          help="Safra: intervalo demonstrativo (120 dias arbitrários). A definição oficial está a definir. A comparação com o período anterior depende de dado que o contrato atual não fornece."
          groups={[
            { label: "Variável", options: HISTORICAL_VARIABLES.map((v) => ({ label: VARIABLE_META[v].label, href: buildHref(PATH, f, { variavel: v }, KEYS), active: f.variavel === v })) },
            { label: "Período", options: PERIOD_KEYS.map((p) => ({ label: PERIOD_LABEL[p], href: buildHref(PATH, f, { periodo: p }, KEYS), active: f.periodo === p })) },
            { label: "Cultura", options: [
              { label: "Todas", href: buildHref(PATH, f, { cultura: "todas" }, KEYS), active: f.cultura === "todas" },
              { label: "Manga", href: buildHref(PATH, f, { cultura: "manga" }, KEYS), active: f.cultura === "manga" },
              { label: "Uva", href: buildHref(PATH, f, { cultura: "uva" }, KEYS), active: f.cultura === "uva" },
            ] },
          ]}
        />

        <Band labelledBy="hi-chart">
          <SectionHeader id="hi-chart" title={`${meta.label} no período`} subtitle={`Média diária em ${meta.unit} · ocorrências marcadas com losango`} demo />
          <BlockGate state={state} env={env} empty="Sem dados para este filtro. Tente outro período ou outra cultura." retryHref={here}>
            {d && (
              <MultiLineChart
                ariaLabel={`${meta.label} por dia, ${PERIOD_LABEL[f.periodo]}, ${cultures.map((c) => CULTURE_LABEL[c]).join(" e ")} (dados simulados)`}
                series={toLineSeries(d.series, cultures)}
                anomalies={toLineAnomalies(d.anomalies)}
                xLabels={seriesLabels(d.series)}
                xTicks={d.xLabels}
                domain={unionDomain(d.series)}
                unit={meta.unit}
                height="lg"
              />
            )}
          </BlockGate>
        </Band>

        <Band labelledBy="hi-sum">
          <SectionHeader id="hi-sum" title="Resumo do período" subtitle="Mínimo, média e máximo da série" demo />
          <BlockGate state={state} env={env} empty="Sem dados para resumir." retryHref={here}>
            <MetricStrip columns={4}>
              {sums.flatMap(({ c, s }) => s ? [
                <Metric key={`${c}-min`} label={`${CULTURE_LABEL[c]} · mínimo`} shortLabel={`${CULTURE_LABEL[c]} mín.`} value={`${fmt1(s.min)} ${meta.unit}`} tone="var(--vs-text)" />,
                <Metric key={`${c}-mean`} label={`${CULTURE_LABEL[c]} · média`} shortLabel={`${CULTURE_LABEL[c]} méd.`} value={`${fmt1(s.mean)} ${meta.unit}`} tone="var(--vs-text)" />,
                <Metric key={`${c}-max`} label={`${CULTURE_LABEL[c]} · máximo`} shortLabel={`${CULTURE_LABEL[c]} máx.`} value={`${fmt1(s.max)} ${meta.unit}`} tone="var(--vs-text)" />,
              ] : [<Metric key={c} label={CULTURE_LABEL[c]} value="—" tone="var(--vs-text)" state="no-data" />])}
            </MetricStrip>
          </BlockGate>
        </Band>

        <Band labelledBy="hi-an">
          <SectionHeader id="hi-an" title="Ocorrências no período" subtitle="Fornecidas como dado; o critério de detecção está a definir" demo />
          <BlockGate state={viewState(env, (x) => x.anomalies.length === 0)} env={env} empty="Nenhuma ocorrência marcada neste período." retryHref={here}>
            <AnomaliesTable rows={rows} caption={`Ocorrências marcadas em ${meta.label.toLowerCase()}, ${PERIOD_LABEL[f.periodo]}`} />
          </BlockGate>
        </Band>
      </AnalystBody>
    </>
  );
}
