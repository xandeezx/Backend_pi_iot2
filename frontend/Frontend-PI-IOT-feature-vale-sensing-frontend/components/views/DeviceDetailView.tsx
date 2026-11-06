"use client";
import Link from "next/link";
import { PageHeader } from "@/components/shell/PageHeader";
import { StatusPill } from "@/components/status/StatusPill";
import { ReliabilityTag } from "@/components/status/ReliabilityTag";
import { AlertStatusChip } from "@/components/status/AlertStatusChip";
import { StateView } from "@/components/status/StateView";
import { TimeSeriesChart } from "@/components/data/TimeSeriesChart";
import { useAlerts } from "@/components/providers/AlertsProvider";
import { DEVICE_DETAILS, OV_HOURS } from "@/lib/mock";
import { deviceSeries } from "@/lib/series";
import { fmtAgo, fmtPct, fmtTemp } from "@/lib/format";
import { freshnessOf, TONE_VAR } from "@/lib/status";
import { useForcedState } from "@/lib/useForcedState";
import type { Device } from "@/lib/types";

export function DeviceDetailView({ device: d }: { device: Device }) {
  const { alerts } = useAlerts();
  const [forced, clear] = useForcedState();
  const detail = DEVICE_DETAILS[d.id];
  const fresh = freshnessOf(d.state, d.lastSeenSec);
  const series = deviceSeries(d);
  const down = d.state === "down";
  const stale = fresh === "desatualizado";
  const related = alerts.filter((a) => a.device === d.id);
  const upShort = detail.uptime.split(" ").slice(0, 2).join(" ");
  const sub = `${d.place} · ${down ? `sem comunicação ${fmtAgo(d.lastSeenSec)}` : `online há ${upShort}`}`;
  const dim = down ? "var(--vs-text-muted)" : stale ? "var(--vs-text-3)" : null;
  const metrics = [
    { label: "TEMPERATURA", value: fmtTemp(d.temp), tone: dim ?? (d.state === "warn" ? "var(--vs-crit)" : "var(--vs-text)") },
    { label: "UMIDADE", value: fmtPct(d.hum), tone: dim ?? "var(--vs-info)" },
    { label: "LUMINOSIDADE", value: fmtPct(detail.lux), tone: dim ?? "var(--vs-warn)" },
    { label: "CONEXÃO", value: detail.rssi == null ? "—" : `${detail.rssi} dBm`, tone: dim ?? "var(--vs-text)" },
  ];
  const tech = [
    ["ID do dispositivo", d.id], ["Localização", d.place], ["Pontos de medição", d.sensors],
    ["Última comunicação", fmtAgo(d.lastSeenSec)], ["Tempo online", detail.uptime], ["Firmware", detail.firmware],
  ];
  const chartState = forced === "loading" ? "loading" : forced === "error" ? "error" : forced === "empty" ? "empty" : "default";

  return (
    <>
      <PageHeader title={d.id} mono badge={<StatusPill state={d.state} />} subtitle={sub} back={{ href: "/dispositivos", label: "Dispositivos" }} mobile="back" />
      <div className="vs-page vs-page--fill">
        <section className="vs-detmetrics" aria-label="Leituras atuais">
          {metrics.map((m) => (
            <div key={m.label} className="vs-detmetric"><span className="vs-label">{m.label}</span><span className="vs-detmetric__value" style={{ color: m.tone }}>{m.value}</span></div>
          ))}
        </section>
        <div className="vs-detbody">
          <div className="vs-detmain">
            <div className="vs-detchart">
            <h2 className="vs-h3"><span className="vs-d">Histórico de temperatura — 24 horas</span><span className="vs-m">Histórico · 24h</span></h2>
            {down || !series ? (
              <StateView kind="offline" message={`Sem comunicação ${fmtAgo(d.lastSeenSec)} — histórico indisponível`} height={170} />
            ) : (
              <TimeSeriesChart size="detail" data={series} domain={[18, 36]} padBottom={18 / 170} grid={[8 / 170, 80 / 170, 160 / 170]}
                ariaLabel={`Histórico de temperatura de ${d.id} nas últimas 24 horas. Use as setas para ler cada hora.`}
                tip={(i) => ({ time: OV_HOURS[i], timeCompact: OV_HOURS[i].replace("agora · ", ""), value: fmtTemp(series[i]) })}
                state={chartState} onRetry={clear} />
            )}
            </div>
            <div className="vs-detevents">
            <h2 className="vs-h3 vs-detmain__events">Eventos</h2>
            <ul className="vs-events">
              {detail.events.map((e) => (<li key={e.time + e.text}><span className="vs-mono vs-events__time">{e.time}</span><span>{e.text}</span></li>))}
            </ul>
            </div>
          </div>
          <aside className="vs-detside">
            <h2 className="vs-h3" style={{ paddingBottom: 10 }}>Informações técnicas</h2>
            <ReliabilityTag freshness={fresh} suffix={`última leitura ${fmtAgo(d.lastSeenSec)}`} className="vs-detside__rel" />
            {tech.map(([k, v]) => (<div key={k} className="vs-kv"><span>{k}</span><span className="vs-mono">{v}</span></div>))}
            <h2 className="vs-h3" style={{ paddingTop: 16, paddingBottom: 6 }}>Alertas relacionados</h2>
            {related.length === 0 ? <StateView kind="empty" message="Nenhum alerta registrado no período" height={64} /> : related.map((a) => (
              <Link key={a.id} href={`/alertas?open=${a.id}`} className="vs-relalert">
                <span className="vs-dot" style={{ background: TONE_VAR[a.tone] }} aria-hidden="true" />
                <span className="vs-relalert__title">{a.title}</span>
                <AlertStatusChip status={a.status} />
                <span className="vs-mono vs-relalert__time">{a.time}</span>
              </Link>
            ))}
          </aside>
        </div>
      </div>
    </>
  );
}
