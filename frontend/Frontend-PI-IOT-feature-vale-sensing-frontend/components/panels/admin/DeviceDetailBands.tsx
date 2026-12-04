import { CULTURE_LABEL, SENSOR_LABEL, type AdminDevice } from "@/lib/data";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { Pill } from "@/components/ui/Pill";
import { CONNECTION_META, FRESHNESS_LABEL, ROLE_LABEL, fmtDateTime } from "./format";

export function ConnectionPill({ connection }: { connection: AdminDevice["connection"] }) {
  const m = CONNECTION_META[connection];
  return <Pill tone={m.tone}><span aria-hidden="true">{m.glyph}&nbsp;</span>{m.label}</Pill>;
}

export function DeviceSheet({ device: d }: { device: AdminDevice }) {
  const rows: [string, string][] = [
    ["ID do dispositivo", d.id], ["Local", d.place], ["Propriedade", d.propertyName], ["Cultura", d.culture ? CULTURE_LABEL[d.culture] : 'Não cadastrada'],
    ["Função", ROLE_LABEL[d.role]], ["Pontos de medição", d.sensors.length ? d.sensors.map((s) => SENSOR_LABEL[s]).join(", ") : "Nenhum"],
    ["Conexão", CONNECTION_META[d.connection].label], ["Dados", FRESHNESS_LABEL[d.freshness]], ["Última comunicação", fmtDateTime(d.lastSeenAt)],
    ["Firmware", d.firmware], ["Sinal (RSSI)", d.rssi === null ? "—" : `${d.rssi} dBm`], ["Tempo ligado", d.uptime],
  ];
  return (
    <section className="vs-adm-band" aria-labelledby="adm-ficha">
      <SectionHeader id="adm-ficha" title="Ficha do dispositivo" demo />
      <dl className="vs-adm-dl">
        {rows.map(([k, v]) => <div key={k} className="vs-adm-dl__row"><dt>{k}</dt><dd>{v}</dd></div>)}
      </dl>
      {!d.sensors.includes("solo") && <p className="vs-adm-note">Este dispositivo não mede umidade do solo.</p>}
    </section>
  );
}

export function DeviceEvents({ device: d }: { device: AdminDevice }) {
  return (
    <section className="vs-adm-band" aria-labelledby="adm-dev-ev">
      <SectionHeader id="adm-dev-ev" title="Eventos do dispositivo" demo />
      {d.recentEvents.length === 0
        ? <p className="vs-adm-note">Nenhum evento recente para este dispositivo.</p>
        : <ul className="vs-adm-events">{d.recentEvents.map((e, i) => <li key={i} className="vs-adm-event"><span className="vs-adm-event__t">{e.time}</span><span className="vs-adm-event__x">{e.text}</span></li>)}</ul>}
      <p className="vs-adm-note"><button type="button" className="vs-btn vs-btn--secondary" disabled>Reiniciar dispositivo</button> Comando remoto de hardware não implementado.</p>
    </section>
  );
}
