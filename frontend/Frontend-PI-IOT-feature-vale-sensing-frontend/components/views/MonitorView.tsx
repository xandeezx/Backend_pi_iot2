"use client";
import Link from "next/link";
import { useState, type KeyboardEvent } from "react";
import { PageHeader } from "@/components/shell/PageHeader";
import { StatusPill } from "@/components/status/StatusPill";
import { DEVICES, MAP, MAP_M, NETWORK, PARCELS } from "@/lib/mock";
import { fmtPct, fmtTemp } from "@/lib/format";
import { STATUS_LABEL, TONE_VAR } from "@/lib/status";
import type { Device } from "@/lib/types";
import { StateView } from "@/components/status/StateView";
import { useForcedState } from "@/lib/useForcedState";

const RIVER_D = "M0 600 C 200 560, 340 660, 520 630 C 720 596, 860 690, 1220 640";
const RIVER_M = "M0 380 C 100 350, 180 420, 260 400 C 320 386, 350 430, 390 410";

export function MonitorView({ initial }: { initial?: string }) {
  const [forced, clearForced] = useForcedState();
  const [sel, setSel] = useState<string>(DEVICES.some((d) => d.id === initial) ? initial! : "ESP32-003");
  const dev = DEVICES.find((d) => d.id === sel) as Device;
  const key = (id: string) => (e: KeyboardEvent) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); setSel(id); } };
  const label = (d: Device) => `${d.id}, ${d.place}, ${STATUS_LABEL[d.state]}`;

  if (forced) {
    return (
      <>
        <PageHeader title="Monitoramento" subtitle={`Território monitorado · ${NETWORK.perimeterTotal} dispositivos no perímetro irrigado`} />
        <div className="vs-page vs-map">
          {forced === "loading" ? <StateView kind="loading" height={320} />
            : forced === "error" ? <StateView kind="error" height={320} action={{ label: "Tentar novamente", onClick: clearForced }} />
            : <StateView kind="empty" message="Nenhum dispositivo para exibir no mapa" height={320} />}
        </div>
      </>
    );
  }

  return (
    <>
      <PageHeader title="Monitoramento" subtitle={`Território monitorado · ${NETWORK.perimeterTotal} dispositivos no perímetro irrigado`} />
      <div className="vs-page vs-map">
        <svg className="vs-map__svg vs-map__svg--d" viewBox="0 0 1220 824" role="group" aria-label="Mapa do perímetro irrigado com dispositivos">
          <rect width="1220" height="824" fill="var(--vs-surface)" />
          <path d={RIVER_D} fill="none" stroke="var(--vs-info)" strokeWidth="34" opacity="0.09" strokeLinecap="round" />
          <path d={RIVER_D} fill="none" stroke="var(--vs-info)" strokeWidth="2" opacity="0.45" />
          <text x="24" y="716" fontFamily="var(--vs-font-mono)" fontSize="12" fill="var(--vs-info)" letterSpacing="1.6">RIO SÃO FRANCISCO</text>
          {PARCELS.map((p) => (
            <g key={p.name}>
              <rect x={p.x} y={p.y} width={p.w} height={p.h} rx="6" fill="var(--vs-elevated)" stroke="var(--vs-border-strong)" />
              <text x={p.tx} y={p.ty} fontFamily="var(--vs-font-mono)" fontSize="11" fill="var(--vs-text-muted)" letterSpacing="1.2">{p.name}</text>
            </g>
          ))}
          {DEVICES.map((d) => {
            const [x, y] = MAP[d.id];
            const c = TONE_VAR[d.state];
            return (
              <g key={d.id} className="vs-marker" role="button" tabIndex={0} aria-label={label(d)} aria-pressed={sel === d.id} onClick={() => setSel(d.id)} onKeyDown={key(d.id)}>
                <circle className="vs-marker__focus" cx={x} cy={y} r="19.5" />
                {sel === d.id && <circle cx={x} cy={y} r="19.5" fill="none" stroke="var(--vs-accent)" strokeWidth="1.5" />}
                <circle cx={x} cy={y} r="16" fill={c} opacity="0.14" />
                <circle cx={x} cy={y} r="5" fill={c} />
                <text x={x + 22} y={y + 4} fontFamily="var(--vs-font-mono)" fontSize="11.5" fontWeight="500" fill="var(--vs-text)">{d.id}</text>
              </g>
            );
          })}
        </svg>

        <svg className="vs-map__svg vs-map__svg--m" viewBox="0 0 390 560" role="group" aria-label="Mapa do perímetro irrigado com dispositivos">
          <rect width="390" height="560" fill="var(--vs-surface)" />
          <path d={RIVER_M} fill="none" stroke="var(--vs-info)" strokeWidth="20" opacity="0.09" />
          <path d={RIVER_M} fill="none" stroke="var(--vs-info)" strokeWidth="1.5" opacity="0.45" />
          {DEVICES.map((d) => {
            const [x, y] = MAP_M[d.id];
            const c = TONE_VAR[d.state];
            return (
              <g key={d.id} className="vs-marker" role="button" tabIndex={0} aria-label={label(d)} aria-pressed={sel === d.id} onClick={() => setSel(d.id)} onKeyDown={key(d.id)}>
                <circle cx={x} cy={y} r="22" fill="transparent" />
                <circle className="vs-marker__focus" cx={x} cy={y} r="17" />
                {sel === d.id && <circle cx={x} cy={y} r="17" fill="none" stroke="var(--vs-accent)" strokeWidth="1.5" />}
                <circle cx={x} cy={y} r="12" fill={c} opacity="0.14" />
                <circle cx={x} cy={y} r="4.5" fill={c} />
              </g>
            );
          })}
        </svg>

        <aside className="vs-map__panel" aria-label="Dispositivo selecionado" aria-live="polite">
          <div className="vs-map__panelhead"><span className="vs-mono" style={{ fontSize: 13 }}>{dev.id}</span><StatusPill state={dev.state} /></div>
          <span style={{ fontSize: 12, color: "var(--vs-text-3)" }}>{dev.place}</span>
          <div className="vs-map__panelvals">
            <div><span className="vs-mono" style={{ fontSize: 17, color: "var(--vs-accent)" }}>{fmtTemp(dev.temp)}</span><span>Temperatura</span></div>
            <div><span className="vs-mono" style={{ fontSize: 17, color: "var(--vs-info)" }}>{fmtPct(dev.hum)}</span><span>Umidade</span></div>
          </div>
          <Link href={`/dispositivos/${dev.id}`} className="vs-link-md">Abrir dispositivo →</Link>
        </aside>

        <Link href={`/dispositivos/${dev.id}`} className="vs-map__card" aria-label={`Abrir ${dev.id}, ${dev.place}`}>
          <span style={{ display: "flex", flexDirection: "column", gap: 2 }}>
            <span className="vs-mono" style={{ fontSize: 12.5 }}>{dev.id}</span>
            <span style={{ fontSize: 10.5, color: "var(--vs-text-3)" }}>{dev.place}</span>
          </span>
          <StatusPill state={dev.state} />
        </Link>

        <div className="vs-map__legend" aria-label="Legenda">
          {(["ok", "warn", "down"] as const).map((s) => (<span key={s}><i style={{ background: TONE_VAR[s] }} />{s === "ok" ? "Online" : s === "warn" ? "Atenção" : "Offline"}</span>))}
        </div>
      </div>
    </>
  );
}
