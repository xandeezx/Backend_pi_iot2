import { PageHeader } from "@/components/shell/PageHeader";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { Metric } from "@/components/data/Metric";
import { MetricStrip } from "@/components/data/MetricStrip";
import { CompositionBar } from "@/components/data/CompositionBar";
import { AnalystBody, Band, BlockGate } from "@/components/panels/analista/shared";
import { SourcesTable } from "@/components/panels/analista/tables";
import { buildHref, filtersToContext, parseFilters, type RawParams } from "@/components/panels/analista/params";
import { fmtDateTime, viewState } from "@/components/panels/analista/view";
import { getDataQuality, type SourceAvailability } from "@/lib/data";

export const metadata = { title: "Qualidade dos dados" };
const LABEL: Record<SourceAvailability, string> = { disponivel: "Disponível", desatualizada: "Desatualizada", ausente: "Ausente" };

export default async function Page({ searchParams }: { searchParams: Promise<RawParams> }) {
  const f = parseFilters(await searchParams);
  const here = buildHref("/analista/qualidade", f, {}, []);
  const env = await getDataQuality(filtersToContext(f, { useCulture: false, usePeriod: false }));
  const state = viewState(env, (d) => d.sources.length === 0);
  const d = env.data;

  return (
    <>
      <PageHeader title="Qualidade dos dados" subtitle="Disponibilidade, atualização e origem das fontes" />
      <AnalystBody>
        <Band labelledBy="qu-sum">
          <SectionHeader id="qu-sum" title="Cobertura das fontes" subtitle="Disponível, desatualizada e ausente" demo />
          <BlockGate state={state} env={env} empty="Nenhuma fonte para esta seleção." retryHref={here}>
            {d && (
              <>
                <CompositionBar segments={[
                  { value: d.summary.available, tone: "var(--vs-ok)", shape: "dot", label: "disponíveis" },
                  { value: d.summary.stale, tone: "var(--vs-warn)", shape: "tri", label: "desatualizadas" },
                  { value: d.summary.absent, tone: "var(--vs-crit)", shape: "sq", label: "ausentes" },
                ]} />
                <MetricStrip columns={4}>
                  <Metric label="Disponíveis" value={String(d.summary.available)} tone="var(--vs-ok)" caption="● fontes" />
                  <Metric label="Desatualizadas" value={String(d.summary.stale)} tone="var(--vs-warn)" caption="▲ fontes" />
                  <Metric label="Ausentes" value={String(d.summary.absent)} tone="var(--vs-crit)" caption="■ fontes" />
                  <Metric label="Completude média" value={d.summary.completenessPct == null ? "—" : `${d.summary.completenessPct} %`} tone="var(--vs-text)" state={d.summary.completenessPct == null ? "no-data" : "default"} caption="só fontes com medição" />
                </MetricStrip>
              </>
            )}
          </BlockGate>
        </Band>

        <Band labelledBy="qu-src">
          <SectionHeader id="qu-src" title="Por fonte" subtitle="Pior completude primeiro" demo />
          <BlockGate state={state} env={env} empty="Nenhuma fonte para esta seleção." retryHref={here}>
            {d && <SourcesTable rows={d.sources.map((s) => ({ id: s.id, name: s.name, kind: s.kind === "dispositivo" ? "Dispositivo" : "Fonte externa", availability: LABEL[s.availability], availabilityKey: s.availability, last: fmtDateTime(s.lastUpdate), origin: s.origin, completeness: s.completenessPct }))} />}
          </BlockGate>
        </Band>

        <details className="vs-an-how">
          <summary>Como ler</summary>
          <p>Disponível: a fonte respondeu dentro do esperado. Desatualizada: respondeu, porém há mais tempo que o esperado. Ausente: sem comunicação ou não integrada. Critérios de qualidade: conteúdo a definir.</p>
        </details>
      </AnalystBody>
    </>
  );
}
