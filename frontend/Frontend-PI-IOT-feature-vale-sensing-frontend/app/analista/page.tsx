import Link from "next/link";
import { WeatherForecast } from '@/components/data/WeatherForecast';
import { PageHeader } from "@/components/shell/PageHeader";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { Metric } from "@/components/data/Metric";
import { MetricStrip } from "@/components/data/MetricStrip";
import { BarChart } from "@/components/data/BarChart";
import { AnalystBody, Band, BlockGate, FilterBar } from "@/components/panels/analista/shared";
import { AnomaliesTable, PropertiesTable } from "@/components/panels/analista/tables";
import { buildHref, filtersToContext, parseFilters, type RawParams } from "@/components/panels/analista/params";
import { fmt1, fmtInt, viewState } from "@/components/panels/analista/view";
import { CULTURE_LABEL, getAnalyticsOverview, getHistoricalAnalysis } from "@/lib/data";
import { dayLabelOf } from "@/components/panels/analista/anomalies";

export const metadata = { title: "Visão geral" };
const KEYS = ["cultura"] as const;

export default async function Page({ searchParams }: { searchParams: Promise<RawParams> }) {
  const f = parseFilters(await searchParams);
  const here = buildHref("/analista", f, {}, KEYS);
  const [ov, hist] = await Promise.all([
    getAnalyticsOverview(filtersToContext(f, { usePeriod: false })),
    getHistoricalAnalysis(filtersToContext(f), { variable: "temperatura" }),
  ]);
  const ovState = viewState(ov, (d) => d.deviceCount === 0 && d.perProperty.length === 0);
  const histState = viewState(hist, (d) => d.anomalies.length === 0);
  const o = ov.data;
  const stale = ovState === "stale";
  const anomalies = (hist.data?.anomalies ?? []).slice(0, 5).map((a) => ({
    id: a.id, when: dayLabelOf(a.t), culture: CULTURE_LABEL[a.culture], value: `${fmt1(a.value)} °C`, reason: a.reason, severity: a.severity === "critico" ? "Crítica" : "Informativa",
  }));

  return (
    <>
      <PageHeader title="Visão geral" subtitle="Dispositivos, conectividade e médias por cultura" />
      <AnalystBody>
        {process.env.NEXT_PUBLIC_DATA_SOURCE === 'api' && <WeatherForecast />}
        <FilterBar groups={[{ label: "Cultura", options: [
          { label: "Todas", href: buildHref("/analista", f, { cultura: "todas" }, KEYS), active: f.cultura === "todas" },
          { label: "Manga", href: buildHref("/analista", f, { cultura: "manga" }, KEYS), active: f.cultura === "manga" },
          { label: "Uva", href: buildHref("/analista", f, { cultura: "uva" }, KEYS), active: f.cultura === "uva" },
        ] }]} />

        <Band labelledBy="an-ind">
          <SectionHeader id="an-ind" title="Indicadores consolidados" subtitle="Dispositivos e conectividade da rede" demo />
          <BlockGate state={ovState} env={ov} empty="Sem dispositivos para este filtro. Tente outra cultura." retryHref={here}>
            {o && (
              <MetricStrip columns={5}>
                <Metric label="Dispositivos" value={fmtInt(o.deviceCount)} tone="var(--vs-text)" state={stale ? "stale" : "default"} staleLabel="desatualizado" caption="no filtro atual" />
                <Metric label="Online" value={`${o.connectivity.onlinePercent} %`} tone="var(--vs-ok)" state={stale ? "stale" : "default"} staleLabel="desatualizado" caption={`${o.connectivity.online} de ${o.connectivity.total}`} />
                <Metric label="Atenção" value={fmtInt(o.connectivity.atencao)} tone="var(--vs-warn)" state={stale ? "stale" : "default"} staleLabel="desatualizado" caption="dispositivos" />
                <Metric label="Sem comunicação" shortLabel="Offline" value={fmtInt(o.connectivity.offline)} tone="var(--vs-crit)" state={stale ? "stale" : "default"} staleLabel="desatualizado" caption="dispositivos" />
                <Metric label="Dados desatualizados" shortLabel="Defasados" value={fmtInt(o.connectivity.desatualizados)} tone="var(--vs-warn)" state={stale ? "stale" : "default"} staleLabel="desatualizado" caption="dispositivos" />
              </MetricStrip>
            )}
          </BlockGate>
        </Band>

        <Band labelledBy="an-cult">
          <SectionHeader id="an-cult" title="Médias atuais por cultura" subtitle="Temperatura e umidade do ar" demo />
          <BlockGate state={ovState} env={ov} empty="Sem médias para este filtro." retryHref={here}>
            {o && (
              <MetricStrip columns={4}>
                {o.perCulture.flatMap((c) => [
                  <Metric key={`${c.culture}-t`} label={`${c.label} · temperatura`} shortLabel={`${c.label} · temp.`} value={c.avgTemperature == null ? "—" : `${fmt1(c.avgTemperature)} °C`} tone="var(--vs-text)" state={c.avgTemperature == null ? "no-data" : "default"} caption={`${c.devices} dispositivos`} />,
                  <Metric key={`${c.culture}-u`} label={`${c.label} · umidade do ar`} shortLabel={`${c.label} · umid.`} value={c.avgHumidity == null ? "—" : `${fmt1(c.avgHumidity)} %`} tone="var(--vs-text)" state={c.avgHumidity == null ? "no-data" : "default"} caption={`${c.properties} propriedades`} />,
                ])}
              </MetricStrip>
            )}
          </BlockGate>
        </Band>

        <div className="vs-an-split">
          <Band labelledBy="an-an">
            <SectionHeader id="an-an" title="Ocorrências recentes" subtitle="Temperatura · marcadas nos dados (critério a definir)" demo />
            <BlockGate state={histState} env={hist} empty="Nenhuma ocorrência marcada neste período." retryHref={here}>
              <AnomaliesTable rows={anomalies} caption="Ocorrências marcadas na série de temperatura, até 5 itens" />
              <p className="vs-an-link"><Link href={buildHref("/analista/historico", f, { periodo: "30d" }, ["cultura"])}>Ver no histórico →</Link></p>
            </BlockGate>
          </Band>
          <Band labelledBy="an-prop">
            <SectionHeader id="an-prop" title="Por propriedade" subtitle="Temperatura média atual" demo />
            <BlockGate state={ovState} env={ov} empty="Nenhuma propriedade para esta seleção." retryHref={here}>
              {o && (
                <>
                  <BarChart
                    ariaLabel="Temperatura média atual por propriedade, em graus Celsius (dados simulados)"
                    unit="°C"
                    series={[{ id: "t", label: "Temperatura média", tone: "accent" }]}
                    items={o.perProperty.map((p) => ({ id: p.propertyId, label: `${p.name} · ${CULTURE_LABEL[p.culture]}`, values: [{ seriesId: "t", value: p.avgTemperature }] }))}
                  />
                  <PropertiesTable rows={o.perProperty.map((p) => ({ id: p.propertyId, name: p.name, culture: CULTURE_LABEL[p.culture], devices: p.devices, temp: p.avgTemperature == null ? "—" : `${fmt1(p.avgTemperature)} °C`, hum: p.avgHumidity == null ? "—" : `${fmt1(p.avgHumidity)} %` }))} />
                </>
              )}
            </BlockGate>
          </Band>
        </div>

        <nav className="vs-an-shortcuts" aria-label="Atalhos do painel">
          <Link href="/analista/historico">Histórico</Link>
          <Link href="/analista/culturas">Manga × Uva</Link>
          <Link href="/analista/mercado">Mercado e logística</Link>
          <Link href="/analista/qualidade">Qualidade dos dados</Link>
        </nav>
      </AnalystBody>
    </>
  );
}
