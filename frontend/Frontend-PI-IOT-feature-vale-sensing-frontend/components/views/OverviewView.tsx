"use client";
import Image from "next/image";
import Link from "next/link";
import { PageHeader } from "@/components/shell/PageHeader";
import { Metric } from "@/components/data/Metric";
import { Sparkline } from "@/components/data/Sparkline";
import { CompositionBar } from "@/components/data/CompositionBar";
import { BulletRow } from "@/components/data/BulletRow";
import { TimeSeriesChart, type TipData } from "@/components/data/TimeSeriesChart";
import { AlertCompact } from "@/components/lists/AlertRow";
import { StateView } from "@/components/status/StateView";
import { useAlerts } from "@/components/providers/AlertsProvider";
import { isOpen } from "@/lib/alertMachine";
import { fmt1, fmtPct, fmtTemp } from "@/lib/format";
import { useForcedState } from "@/lib/useForcedState";
import { DEVICES, NETWORK, OV_HOURS, OV_HUM, OV_LUX, OV_TEMP, PERIMETER, REGIONS } from "@/lib/mock";

const last = (a: number[]) => a[a.length - 1];
const arrow = (d: number) => (d >= 0 ? "▲" : "▼");
const T_DELTA = last(OV_TEMP) - OV_TEMP[OV_TEMP.length - 2];
const H_DELTA = last(OV_HUM) - OV_HUM[OV_HUM.length - 2];
const L_DELTA = last(OV_LUX) - OV_LUX[OV_LUX.length - 2];

function tipFor(i: number): TipData {
  const v = OV_TEMP[i];
  const context = i === 23 ? "Leitura atual · média de 24 dispositivos" : v > 32 ? "Acima do limite · origem ESP32-003" : v < 22 ? "Abaixo da faixa (noite)" : "Dentro da faixa esperada";
  return { time: OV_HOURS[i], timeCompact: OV_HOURS[i].replace("agora · ", ""), value: fmtTemp(v), context };
}

export function OverviewView() {
  const { alerts } = useAlerts();
  const [forced, clearForced] = useForcedState();
  const attention = alerts.filter((a) => isOpen(a.status)).slice(0, 3);
  const above = REGIONS.filter((r) => r.v > r.hi);
  const heroStatus = above.length === 0 ? "Todas as regiões dentro da faixa" : `${above.length} ${above.length === 1 ? "região acima" : "regiões acima"} do limite · ${above.map((r) => r.name).join(", ")}`;
  const maxDevice = DEVICES.filter((d) => d.temp != null).sort((a, b) => b.temp! - a.temp!)[0];
  const peak = Math.max(...OV_LUX);
  const mstate = forced === "loading" ? "loading" : "default";
  const pct = Math.round((PERIMETER.ok / NETWORK.perimeterTotal) * 100);

  return (
    <>
      <PageHeader title="Visão Geral" subtitle="O que está acontecendo agora · atualizado às 09:42" mobile="brand" mobileTime="09:42" />
      <div className="vs-page">
        <section className="vs-hero" aria-label="Território monitorado">
          <Image src="/vale-hero-still.jpg" alt="Território monitorado — Vale do São Francisco" fill priority sizes="100vw" className="vs-hero__img" />
          <div className="vs-hero__scrim" />
          <div className="vs-hero__text vs-hero__text--d">
            <span className="vs-hero__label">TERRITÓRIO MONITORADO</span>
            <span className="vs-hero__title">Perímetro irrigado · Petrolina–Juazeiro</span>
          </div>
          <div className="vs-hero__text vs-hero__text--m">
            <span className="vs-hero__label">OPERAÇÃO</span>
            <span className="vs-hero__title">{heroStatus}</span>
          </div>
        </section>

        <section className="vs-metrics" aria-label="Indicadores principais">
          <Metric state={mstate} label="TEMPERATURA MÉDIA" shortLabel="Temperatura" value={fmtTemp(last(OV_TEMP))} tone="var(--vs-accent)" delta={`${arrow(T_DELTA)} ${fmt1(Math.abs(T_DELTA))} °C/h`}
            viz={<Sparkline data={OV_TEMP} min={18} max={36} band={[22, 32]} color="var(--vs-accent)" label="Temperatura nas últimas 24 horas" />}
            caption={`Máx. regional ${fmtTemp(maxDevice.temp)} · ${maxDevice.id}`} href={`/dispositivos/${maxDevice.id}`} />
          <Metric state={mstate} label="UMIDADE DO AR" shortLabel="Umidade" value={fmtPct(last(OV_HUM))} tone="var(--vs-info)" delta={`${arrow(H_DELTA)} ${Math.abs(H_DELTA)} p.p./h`}
            viz={<Sparkline data={OV_HUM} min={40} max={90} band={[50, 80]} color="var(--vs-info)" label="Umidade nas últimas 24 horas" />} caption="Faixa esperada 50–80%" />
          <Metric state={mstate} label="LUMINOSIDADE" shortLabel="Luminosidade" value={fmtPct(last(OV_LUX))} tone="var(--vs-warn)" delta={`${arrow(L_DELTA)} ${Math.abs(L_DELTA)} p.p./h`}
            viz={<Sparkline data={OV_LUX} min={0} max={100} color="var(--vs-warn)" label="Luminosidade nas últimas 24 horas" />} caption={`Ciclo diurno normal · pico ${peak}% às ${OV_HOURS[OV_LUX.indexOf(peak)]}`} />
          <Metric state={mstate} label="DISPOSITIVOS" shortLabel="Dispositivos" value={`${NETWORK.perimeterOnline} / ${NETWORK.perimeterTotal}`} tone="var(--vs-text)" delta={`${pct}% online`}
            viz={<CompositionBar segments={[
              { value: PERIMETER.ok, tone: "var(--vs-ok)", shape: "dot", label: "online" },
              { value: PERIMETER.warn, tone: "var(--vs-warn)", shape: "tri", label: "em atenção" },
              { value: PERIMETER.down, tone: "var(--vs-crit)", shape: "sq", label: "offline" },
            ]} />} caption={`Rede simulada · ${PERIMETER.warn + PERIMETER.down} requerem verificação`} />
        </section>

        <div className="vs-ov-body">
          <section className="vs-ov-chart" aria-labelledby="ov-temp-title">
            <div className="vs-ov-chart__head">
              <h2 id="ov-temp-title" className="vs-h3"><span className="vs-d">Temperatura nas últimas 24 horas · média do perímetro</span><span className="vs-m">Temperatura · 24h</span></h2>
              <div className="vs-legend vs-d">
                <span><i className="vs-legend__line" style={{ background: "var(--vs-accent)" }} />Média</span>
                <span><i className="vs-legend__band" />Faixa 22–32 °C</span>
                <span><i className="vs-legend__dash" />Limite 32 °C</span>
              </div>
              <div className="vs-legend vs-m"><span><i className="vs-legend__dash" />Limite 32 °C</span></div>
            </div>
            <TimeSeriesChart
              size="overview" data={OV_TEMP} domain={[18, 36]} ariaLabel="Temperatura média do perímetro nas últimas 24 horas. Use as setas para ler cada hora."
              yTicks={[35, 30, 25, 20].map((v) => ({ value: v, label: `${v}°` }))}
              band={[22, 32]} threshold={32} exceed={[[0.5, 3.5]]} exceedLabel="▲ acima do limite" nowDot
              xLabels={["10h", "16h", "22h", "04h", "agora"]} xLabelsCompact={["10h", "22h", "agora"]}
              tip={tipFor} state={forced === "loading" ? "loading" : forced === "error" ? "error" : forced === "empty" ? "empty" : "default"} onRetry={clearForced}
            />
            <p className="vs-ov-chart__note vs-d">Ontem ficou 3 h acima do limite (11h–13h). Agora 28,4 °C, subindo 1,6 °C/h — mesma trajetória de ontem.</p>
          </section>

          <div className="vs-ov-aside">
            <section className="vs-regions" aria-labelledby="regions-title">
              <h2 id="regions-title" className="vs-h3">Condição por região</h2>
              <p className="vs-regions__sub">Temperatura atual vs. faixa esperada de cada região</p>
              {forced === "loading" ? <StateView kind="loading" height={150} /> : forced === "error" ? <StateView kind="error" height={150} action={{ label: "Tentar novamente", onClick: clearForced }} /> : (
                <>
                  {REGIONS.map((r) => <BulletRow key={r.name} name={r.name} sub={r.sub} value={r.v} range={[r.lo, r.hi]} />)}
                  <div className="vs-legend vs-regions__legend">
                    <span><i className="vs-shape vs-shape--dot" style={{ background: "var(--vs-ok)" }} />Dentro da faixa</span>
                    <span><i className="vs-shape vs-shape--tri" style={{ background: "var(--vs-crit)" }} />Acima do limite</span>
                    <span><i style={{ width: 2, height: 10, background: "var(--vs-crit)", display: "inline-block" }} />Limite</span>
                  </div>
                </>
              )}
            </section>
            <section className="vs-attention" aria-labelledby="att-title">
              <div className="vs-attention__head">
                <h2 id="att-title" className="vs-h3">Requer atenção</h2>
                <Link href="/alertas" className="vs-link-md"><span className="vs-d">Ver todos →</span><span className="vs-m">Ver todos</span></Link>
              </div>
              {forced === "empty" || attention.length === 0
                ? <StateView kind="empty" message="Nenhum alerta aberto no período" height={80} />
                : attention.map((a) => <AlertCompact key={a.id} alert={a} />)}
            </section>
          </div>
        </div>
      </div>
    </>
  );
}
