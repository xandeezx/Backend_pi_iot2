"use client";
import Link from "next/link";
import { useRef } from "react";
import { useAlerts } from "@/components/providers/AlertsProvider";
import { Button } from "@/components/ui/Button";
import { canTransition, primaryActionFor } from "@/lib/alertMachine";
import { ACTION_CATEGORIES } from "@/lib/mock";
import type { AlertRaw } from "@/lib/types";
import { STATUS_META } from "@/lib/alertMachine";
import { cx } from "@/lib/cx";

/** Painel expandido: categoria da ação, observação, ação primária da máquina de estados e "falso alerta". */
export function AlertActions({ alert }: { alert: AlertRaw }) {
  const { act, setCategory, setNote } = useAlerts();
  const panel = useRef<HTMLDivElement>(null);
  /* botões somem ao encerrar: devolve o foco ao painel para não cair no <body> */
  const finish = (a: "resolver" | "falso") => { act(alert.id, a); setTimeout(() => panel.current?.focus(), 0); };
  const { status, category, note } = alert;
  const showCategories = status === "reconhecido" || status === "tratamento";
  const readonly = status === "resolvido" || status === "falso";
  const primary = primaryActionFor(status);
  const disabled = primary ? !canTransition(status, primary.action, category) : false;
  const categoryLabel = status === "falso" ? "Encerrado como falso alerta" : category || "—";
  return (
    <div className="vs-alert__panel" id={`panel-${alert.id}`} ref={panel} tabIndex={-1}>
      <span className="vs-sr" role="status">Status: {STATUS_META[status].label}</span>
      <span className="vs-alert__where vs-mono">{alert.device} · {alert.place}</span>
      <Link href={`/dispositivos/${alert.device}`} className="vs-link-md">Ver dispositivo →</Link>
      {showCategories && (
        <div className="vs-alert__cats">
          <span className="vs-label" id={`cat-${alert.id}`}>CATEGORIA DA AÇÃO</span>
          <div className="vs-alert__chips" role="group" aria-labelledby={`cat-${alert.id}`}>
            {ACTION_CATEGORIES.map((c) => (
              <button key={c} type="button" aria-pressed={category === c} className={cx("vs-chip", "vs-chip--sm", category === c && "is-active")} onClick={() => setCategory(alert.id, c)}>{c}</button>
            ))}
          </div>
          <input className="vs-input" aria-label="Observação" placeholder="Observação (opcional)" value={note} onChange={(e) => setNote(alert.id, e.target.value)} />
        </div>
      )}
      {readonly && (
        <div className="vs-alert__done">
          <span className="vs-label">AÇÃO REGISTRADA</span>
          <span style={{ fontSize: 12.5, color: "var(--vs-text-2)" }}>{categoryLabel}{note ? ` — ${note}` : ""}</span>
        </div>
      )}
      <div className="vs-alert__buttons">
        {primary && <Button variant={status === "pendente" ? "secondary" : "primary"} disabled={disabled} onClick={() => (primary.action === "resolver" ? finish("resolver") : act(alert.id, primary.action))}>{primary.label}</Button>}
        {(status === "pendente" || status === "reconhecido" || status === "tratamento") && (
          <button type="button" className="vs-btn-text" onClick={() => finish("falso")}>Marcar como falso alerta</button>
        )}
      </div>
    </div>
  );
}
