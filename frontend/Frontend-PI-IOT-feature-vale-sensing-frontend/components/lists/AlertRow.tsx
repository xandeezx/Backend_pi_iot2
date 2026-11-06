"use client";
import Link from "next/link";
import { AlertStatusChip } from "@/components/status/AlertStatusChip";
import { SeverityPill } from "@/components/status/SeverityPill";
import { cx } from "@/lib/cx";
import type { AlertRaw } from "@/lib/types";
import { AlertActions } from "./AlertActions";

/** Linha completa e expansível (Alertas). Um item expandido por vez (controlado pela página). */
export function AlertRow({ alert, expanded, onToggle }: { alert: AlertRaw; expanded: boolean; onToggle: () => void }) {
  return (
    <div className={cx("vs-alert", expanded && "is-expanded")} id={alert.id} data-tone={alert.tone}>
      <button type="button" className="vs-alert__head" aria-expanded={expanded} aria-controls={`panel-${alert.id}`} onClick={onToggle}>
        <span className="vs-alert__bar" aria-hidden="true" />
        <SeverityPill alert={alert} className="vs-alert__sev" />
        <span className="vs-alert__title">{alert.title}</span>
        <span className="vs-alert__status"><AlertStatusChip status={alert.status} /></span>
        <span className="vs-alert__time">{alert.time}</span>
        <span className="vs-alert__chev" aria-hidden="true">▾</span>
        <span className="vs-alert__meta">{alert.device} · {alert.place} · {alert.time}</span>
      </button>
      {expanded && <AlertActions alert={alert} />}
    </div>
  );
}

/** Variante compacta ("Requer atenção"). */
export function AlertCompact({ alert }: { alert: AlertRaw }) {
  return (
    <Link href={`/alertas?open=${alert.id}`} className="vs-alertc">
      <span className="vs-alertc__top"><SeverityPill alert={alert} className="vs-alertc__sev" /><span className="vs-alertc__time vs-mono">{alert.time}</span></span>
      <span className="vs-alertc__text">
        <span className="vs-alertc__title">{alert.title}</span>
        <span className="vs-alertc__meta vs-mono"><span className="vs-alertc__metad">{alert.device} · {alert.place} · {alert.time}</span><span className="vs-alertc__metam">{alert.device} · {alert.place}</span></span>
      </span>
    </Link>
  );
}
