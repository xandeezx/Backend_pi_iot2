"use client";
import { useMemo, useState } from "react";
import { PageHeader } from "@/components/shell/PageHeader";
import { FilterChip } from "@/components/ui/FilterChip";
import { TimeSeriesChart } from "@/components/data/TimeSeriesChart";
import { fmt1 } from "@/lib/format";
import { buildHistory, DEVICE_FILTERS, PERIODS, VARIABLES, type DeviceFilter, type Period, type Variable } from "@/lib/history";
import { useForcedState } from "@/lib/useForcedState";

const TONE: Record<string, string> = { accent: "var(--vs-accent)", muted: "var(--vs-text-3)", crit: "var(--vs-crit)", ok: "var(--vs-ok)" };

export function HistoryView() {
  const [period, setPeriod] = useState<Period>("30 dias");
  const [variable, setVariable] = useState<Variable>("Temperatura");
  const [device, setDevice] = useState<DeviceFilter>("Todos");
  const [forced, clear] = useForcedState();
  const h = useMemo(() => buildHistory(period, variable, device), [period, variable, device]);
  const groups = [
    { label: "PERÍODO", options: PERIODS, value: period, set: (v: string) => setPeriod(v as Period) },
    { label: "VARIÁVEL", options: VARIABLES, value: variable, set: (v: string) => setVariable(v as Variable) },
    { label: "DISPOSITIVO", options: DEVICE_FILTERS, value: device, set: (v: string) => setDevice(v as DeviceFilter) },
  ];
  return (
    <>
      <PageHeader title="Histórico" subtitle="Como isso mudou ao longo do tempo — comparação e tendência por período" />
      <div className="vs-page vs-page--fill">
        <div className="vs-histfilters">
          {groups.map((g) => (
            <div key={g.label} className="vs-histfilters__group" role="group" aria-label={g.label.toLowerCase()}>
              <span className="vs-label">{g.label}</span>
              <div className="vs-histfilters__opts">
                {g.options.map((o) => <FilterChip key={o} active={g.value === o} onClick={() => g.set(o)}>{o}</FilterChip>)}
              </div>
            </div>
          ))}
        </div>
        <section className="vs-histchart" aria-labelledby="hist-title">
          <div className="vs-histchart__head">
            <h2 id="hist-title" className="vs-h3">{h.title}</h2>
          </div>
          <TimeSeriesChart
            size="history" data={h.vals} domain={h.domain} padBottom={18 / 210} grid={[8 / 210, 100 / 210, 192 / 210]} bars={h.bars} events={h.events}
            ariaLabel={`${h.title}. Média diária de ${fmt1(h.vals[0])} a ${fmt1(h.vals[h.n - 1])} ${h.unit}.`}
            state={forced === "loading" ? "loading" : forced === "error" ? "error" : forced === "empty" ? "empty" : "default"} onRetry={clear}
          />
        </section>
        <section className="vs-insights" aria-label="Leituras do período">
          {h.insights.map((i) => (
            <div key={i.label} className="vs-insight"><span className="vs-label" style={{ color: TONE[i.tone] }}>{i.label}</span><p>{i.text}</p></div>
          ))}
        </section>
      </div>
    </>
  );
}
