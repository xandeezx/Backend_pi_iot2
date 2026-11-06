"use client";
import { useMemo, useState } from "react";
import { PageHeader } from "@/components/shell/PageHeader";
import { DeviceRow } from "@/components/lists/DeviceRow";
import { DeviceCard } from "@/components/lists/DeviceCard";
import { FilterChip } from "@/components/ui/FilterChip";
import { Pagination } from "@/components/ui/Pagination";
import { SearchField } from "@/components/ui/SearchField";
import { StateView } from "@/components/status/StateView";
import { DEVICES, NETWORK } from "@/lib/mock";
import { useForcedState } from "@/lib/useForcedState";
import type { DeviceState } from "@/lib/types";

const PAGE_SIZE = 6;
type Filter = "all" | DeviceState;
type SortKey = "id" | "seen";
const FILTERS: { key: Filter; label: string; count: number }[] = [
  { key: "all", label: "Todos", count: NETWORK.total },
  { key: "ok", label: "Online", count: NETWORK.online },
  { key: "warn", label: "Atenção", count: NETWORK.warn },
  { key: "down", label: "Offline", count: NETWORK.down },
];

export function DevicesView() {
  const [q, setQ] = useState("");
  const [filter, setFilter] = useState<Filter>("all");
  const [sort, setSort] = useState<{ key: SortKey; dir: 1 | -1 } | null>(null);
  const [page, setPage] = useState(1);
  const [forced, clearForced] = useForcedState();

  const list = useMemo(() => {
    const term = q.trim().toLowerCase();
    let out = DEVICES.filter((d) => (filter === "all" || d.state === filter) && (!term || d.id.toLowerCase().includes(term) || d.place.toLowerCase().includes(term)));
    if (sort) out = [...out].sort((a, b) => (sort.key === "id" ? a.id.localeCompare(b.id) : a.lastSeenSec - b.lastSeenSec) * sort.dir);
    return forced === "empty" ? [] : out;
  }, [q, filter, sort, forced]);

  const pages = Math.max(1, Math.ceil(list.length / PAGE_SIZE));
  const cur = Math.min(page, pages);
  const rows = list.slice((cur - 1) * PAGE_SIZE, cur * PAGE_SIZE);
  const filtered = q.trim() !== "" || filter !== "all";
  const toggleSort = (key: SortKey) => { setSort((s) => (s?.key === key ? { key, dir: (s.dir * -1) as 1 | -1 } : { key, dir: 1 })); setPage(1); };
  const ariaSort = (k: SortKey) => (sort?.key === k ? (sort.dir === 1 ? "ascending" : "descending") : "none");
  const arrow = (k: SortKey) => (sort?.key === k && sort.dir === -1 ? "▴" : "▾");

  const chips = FILTERS.map((f) => (
    <FilterChip key={f.key} active={filter === f.key} onClick={() => { setFilter(f.key); setPage(1); }}>{f.label} · {f.count}</FilterChip>
  ));
  const empty = (
    <StateView kind="empty" message="Nenhum dispositivo encontrado" height={200} />
  );

  return (
    <>
      <PageHeader title="Dispositivos" subtitle={`${NETWORK.perimeterOnline} de ${NETWORK.perimeterTotal} dispositivos online · ${NETWORK.total} dispositivos no total`} />
      <div className="vs-page vs-devices">
        <div className="vs-toolbar">
          <SearchField className="vs-toolbar__search" value={q} onChange={(v) => { setQ(v); setPage(1); }} />
          <div className="vs-toolbar__chips" role="group" aria-label="Filtrar por status">{chips}</div>
        </div>

        <div className="vs-table" role="table" aria-label="Dispositivos">
          <div className="vs-devhead vs-devgrid" role="row">
            <span role="columnheader" aria-sort={ariaSort("id")}><button type="button" className="vs-sorthead" onClick={() => toggleSort("id")}>DISPOSITIVO <span aria-hidden="true">{arrow("id")}</span></button></span>
            <span role="columnheader">LOCAL</span>
            <span role="columnheader">STATUS</span>
            <span role="columnheader">TEMPERATURA</span>
            <span role="columnheader" aria-sort={ariaSort("seen")}><button type="button" className="vs-sorthead" onClick={() => toggleSort("seen")}>ÚLTIMA COMUNICAÇÃO <span aria-hidden="true">{arrow("seen")}</span></button></span>
            <span role="columnheader">MEDIÇÕES</span>
          </div>
          {forced === "loading" ? <StateView kind="loading" height={200} />
            : forced === "error" ? <StateView kind="error" height={200} action={{ label: "Tentar novamente", onClick: clearForced }} />
            : rows.length ? <div role="rowgroup">{rows.map((d) => <DeviceRow key={d.id} d={d} />)}</div> : empty}
        </div>

        <ul className="vs-devcards" aria-label="Lista de dispositivos">
          {rows.length ? rows.map((d) => <DeviceCard key={d.id} d={d} />) : <li>{empty}</li>}
        </ul>

        <div className="vs-listfoot">
          <span style={{ fontSize: 11.5, color: "var(--vs-text-3)" }} aria-live="polite">{filtered ? `Mostrando ${rows.length} de ${list.length} dispositivos` : `Mostrando ${rows.length} de ${list.length} dispositivos de amostra · rede com ${NETWORK.total}`}</span>
          <Pagination page={cur} pages={pages} onPage={setPage} />
        </div>
      </div>
    </>
  );
}
