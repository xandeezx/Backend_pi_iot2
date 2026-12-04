import { SectionHeader } from "@/components/ui/SectionHeader";
import { CULTURE_LABEL, type Envelope, type ProducerAlerts } from "@/lib/data";
import { AlertList } from "./AlertList";
import { FilterGroup } from "./FilterBar";
import { Gate } from "./Gate";
import { NotificationsTable } from "./NotificationsTable";
import { ALERT_SITUATIONS, ALERT_TYPES, SITUATION_LABEL, TYPE_LABEL, filterAlerts, hrefWith, type ProducerFilters } from "./filters";

/** Filtros específicos de avisos (tipo e situação), como links que preservam os demais parâmetros. */
export function AlertFilters({ filters }: { filters: ProducerFilters }) {
  const p = "/produtor/alertas", q = filters.query;
  return (
    <>
      <FilterGroup label="Tipo" options={ALERT_TYPES.map((t) => ({ key: t, label: TYPE_LABEL[t], active: t === filters.type, href: hrefWith(p, q, { tipo: t === "todos" ? null : t }) }))} />
      <FilterGroup label="Situação" options={ALERT_SITUATIONS.map((s) => ({ key: s, label: SITUATION_LABEL[s], active: s === filters.situation, href: hrefWith(p, q, { situacao: s === "abertos" ? null : s }) }))} />
    </>
  );
}

export function AlertsPanel({ env, filters }: { env: Envelope<ProducerAlerts>; filters: ProducerFilters }) {
  const retry = hrefWith("/produtor/alertas", filters.query);
  const cultura = CULTURE_LABEL[filters.culture].toLowerCase();
  return (
    <Gate env={env} isEmpty={(a) => a.alerts.length === 0 && a.notifications.length === 0} emptyMessage={`Nenhum aviso para ${cultura}.`} retryHref={retry}>
      {(a) => {
        const list = filterAlerts(a.alerts, filters.type, filters.situation);
        const ofType = a.alerts.filter((x) => filters.type === "todos" || x.category === filters.type).map((x) => x.id);
        const notes = a.notifications.filter((n) => ofType.includes(n.alertId));
        return (
          <>
            <section className="vs-pd-band" aria-labelledby="pa-lista">
              <SectionHeader id="pa-lista" title={`${SITUATION_LABEL[filters.situation]} (${list.length})`} subtitle="Toque num aviso para ver o que aconteceu e o que observar" demo />
              <AlertList alerts={list} emptyText={filters.situation === "abertos" ? "Nenhum aviso aberto. Tudo certo por enquanto." : "Nenhum aviso encerrado neste filtro."} />
            </section>
            <section className="vs-pd-band" aria-labelledby="pa-hist">
              <SectionHeader id="pa-hist" title="Avisos enviados" subtitle="Lista simulada. Nenhuma notificação foi realmente enviada." demo />
              <NotificationsTable items={notes} />
            </section>
          </>
        );
      }}
    </Gate>
  );
}
