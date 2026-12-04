import { Metric } from "@/components/data/Metric";
import { MetricStrip } from "@/components/data/MetricStrip";
import { MultiLineChart, type LineSeries } from "@/components/data/MultiLineChart";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { StateView } from "@/components/status/StateView";
import { CULTURE_LABEL, PERIOD_LABEL, type ClimateVariable, type Envelope, type ProducerClimate } from "@/lib/data";
import { Gate } from "./Gate";
import { compareText, fmtNum, fmtWithUnit, seriesStats } from "./format";
import { hrefWith, type ProducerFilters } from "./filters";

const TONE: Record<string, string> = { temperatura: "var(--vs-accent)", "umidade-ar": "var(--vs-info)", "umidade-solo": "var(--vs-ok)", luminosidade: "var(--vs-warn)" };
const CHART_TONE: Record<string, "accent" | "info" | "ok" | "warn"> = { temperatura: "accent", "umidade-ar": "info", "umidade-solo": "ok", luminosidade: "warn" };
const WORDS: Record<string, [string, string]> = { temperatura: ["mais quente", "mais fria"], "umidade-ar": ["mais úmido", "mais seco"], "umidade-solo": ["mais úmido", "mais seco"], luminosidade: ["mais claro", "mais escuro"] };
const SHORT: Record<string, string> = { luminosidade: "Luz" };
const TITLE: Record<string, string> = { temperatura: "Temperatura", "umidade-ar": "Umidade do ar", "umidade-solo": "Umidade do solo", luminosidade: "Luz do dia" };

const isEmptyClimate = (c: ProducerClimate) => c.variables.every((v) => v.series === null && v.current === null);

export function ClimatePanel({ env, filters }: { env: Envelope<ProducerClimate>; filters: ProducerFilters }) {
  const label = CULTURE_LABEL[filters.culture].toLowerCase();
  const retry = hrefWith("/produtor/clima", filters.query);
  return (
    <Gate env={env} isEmpty={isEmptyClimate} emptyMessage="Sem dados para este filtro. Tente outro período ou outra cultura." retryHref={retry}>
      {(c) => (
        <>
          <section className="vs-pd-band" aria-labelledby="pc-resumo">
            <SectionHeader id="pc-resumo" title="Resumo do período" subtitle={`${PERIOD_LABEL[c.period]} · ${env.provenance.source === 'mock' ? 'comparado ao período anterior' : 'leituras persistidas; comparação anterior indisponível'}`} demo />
            <MetricStrip columns={4}>
              {c.variables.map((v) => (
                <Metric key={v.id} label={(TITLE[v.id] ?? v.label).toUpperCase()} shortLabel={SHORT[v.id] ?? TITLE[v.id] ?? v.label} value={fmtWithUnit(v.current, v.unit)} tone={TONE[v.id] ?? "var(--vs-text)"}
                  state={v.current === null ? "no-data" : "default"}
                  caption={v.current === null ? (v.unavailableReason ?? "Sem medição") : v.id === "umidade-solo" ? "Valor derivado por fórmula (demonstração)" : v.id === "luminosidade" ? "Índice de luz (demonstração)" : "Agora"}
                  delta={v.series ? compareText(v.series, v.previousSeries, WORDS[v.id]![0], WORDS[v.id]![1]) : undefined} />
              ))}
            </MetricStrip>
          </section>

          {c.variables.map((v) => <ChartBand key={v.id} v={v} label={label} />)}

          <p className="vs-pd-help">Faixas ideais para {label}: conteúdo a definir com a equipe agronômica. {c.disclaimer}</p>

          <section className="vs-pd-band" aria-labelledby="pc-recente">
            <SectionHeader id="pc-recente" title="Últimos 7 dias" subtitle="Valores diários, sem depender do período escolhido" demo />
            {c.recent.length === 0 ? <StateView kind="empty" message="Sem histórico recente." /> : (
              <div className="vs-pd-tablewrap" role="region" aria-label="Histórico recente de clima" tabIndex={0}>
                <table className="vs-pd-table">
                  <caption className="vs-sr">Histórico dos últimos 7 dias</caption>
                  <thead><tr><th scope="col">Dia</th><th scope="col">Temperatura</th><th scope="col">Umidade do ar</th><th scope="col">Luz (índice)</th></tr></thead>
                  <tbody>
                    {c.recent.map((r) => (
                      <tr key={r.t}><th scope="row">{r.label}</th><td>{fmtWithUnit(r.temperatura, "°C")}</td><td>{fmtWithUnit(r.umidadeAr, "%")}</td><td>{fmtWithUnit(r.luminosidade, "%")}</td></tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        </>
      )}
    </Gate>
  );
}

function ChartBand({ v, label }: { v: ClimateVariable; label: string }) {
  const id = `pc-${v.id}`;
  const title = TITLE[v.id] ?? v.label;
  if (!v.series) {
    return (
      <section className="vs-pd-band" aria-labelledby={id}>
        <SectionHeader id={id} title={title} level={2} demo />
        <StateView kind="empty" message={v.unavailableReason ?? `Nenhuma área de ${label} mede isto.`} height={64} />
      </section>
    );
  }
  const cur = v.series;
  const series: LineSeries[] = [{ id: v.id, label: title, tone: CHART_TONE[v.id] ?? "accent", data: cur.points.map((p) => p.v) }];
  if (v.previousSeries) series.push({ id: `${v.id}-prev`, label: "Período anterior", tone: "muted", dashed: true, data: v.previousSeries.points.map((p) => p.v) });
  const st = seriesStats(cur);
  const ticks = cur.points.length > 1 ? [cur.points[0]!.label, cur.points[Math.floor((cur.points.length - 1) / 2)]!.label, cur.points[cur.points.length - 1]!.label] : undefined;
  return (
    <section className="vs-pd-band" aria-labelledby={id}>
      <SectionHeader id={id} title={title} subtitle={cur.derivation} level={2} demo />
      <MultiLineChart series={series} xLabels={cur.points.map((p) => p.label)} xTicks={ticks} domain={v.domain} unit={v.unit === "%" ? "%" : ` ${v.unit}`} height="md"
        ariaLabel={st ? `${title}: média de ${fmtNum(st.avg)} ${v.unit}, mínima de ${fmtNum(st.min)} em ${st.minLabel}, máxima de ${fmtNum(st.max)} em ${st.maxLabel}.` : `${title}: sem dados`} />
      {st && <p className="vs-pd-help">Média de {fmtNum(st.avg)} {v.unit}; mínima de {fmtNum(st.min)} em {st.minLabel}; máxima de {fmtNum(st.max)} em {st.maxLabel}.{v.previousNote ? ` ${v.previousNote}` : ""}</p>}
    </section>
  );
}
