"use client";
import { useEffect, useState } from "react";
import { PageHeader } from "@/components/shell/PageHeader";
import { AlertRow } from "@/components/lists/AlertRow";
import { FilterChip } from "@/components/ui/FilterChip";
import { StateView } from "@/components/status/StateView";
import { useAlerts } from "@/components/providers/AlertsProvider";
import { useForcedState } from "@/lib/useForcedState";
import type { Severity } from "@/lib/types";

const SEVS: ("Todos" | Severity)[] = ["Todos", "Crítico", "Atenção", "Informativo"];

export function AlertsView({ open }: { open?: string }) {
  const { alerts, markSeen } = useAlerts();
  const [sev, setSev] = useState<"Todos" | Severity>("Todos");
  const [expanded, setExpanded] = useState<string | null>(open ?? "AL-01");
  const [forced, clearForced] = useForcedState();
  useEffect(() => { markSeen(); }, [markSeen]);
  useEffect(() => {
    if (!open) return;
    document.getElementById(open)?.scrollIntoView({ block: "nearest" });
  }, [open]);

  const count = (s: "Todos" | Severity) => (s === "Todos" ? alerts.length : alerts.filter((a) => a.severity === s).length);
  const list = forced === "empty" ? [] : alerts.filter((a) => sev === "Todos" || a.severity === sev);
  return (
    <>
      <PageHeader title="Alertas" subtitle="Central de eventos dos pontos de medição (dados simulados)" />
      <div className="vs-page vs-alerts">
        <div className="vs-sevchips" role="group" aria-label="Filtrar por severidade">
          {SEVS.map((s) => <FilterChip key={s} active={sev === s} onClick={() => setSev(s)}>{s} · {count(s)}</FilterChip>)}
        </div>
        <div className="vs-alertlist">
          {forced === "loading" ? <StateView kind="loading" height={200} />
            : forced === "error" ? <StateView kind="error" height={200} action={{ label: "Tentar novamente", onClick: clearForced }} />
            : list.length === 0 ? <StateView kind="empty" message="Nenhum alerta registrado no período" height={200} /> : list.map((a) => (
            <AlertRow key={a.id} alert={a} expanded={expanded === a.id} onToggle={() => setExpanded((e) => (e === a.id ? null : a.id))} />
          ))}
        </div>
      </div>
    </>
  );
}
