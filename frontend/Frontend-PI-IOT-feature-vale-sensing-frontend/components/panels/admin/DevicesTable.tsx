"use client";
import { useMemo, useState } from "react";
import type { AdminDeviceSummary, ConnectionState } from "@/lib/data";
import { CULTURE_LABEL } from "@/lib/data";
import { DataTable, type DataColumn } from "@/components/data/DataTable";
import { FilterChip } from "@/components/ui/FilterChip";
import { SearchField } from "@/components/ui/SearchField";
import { Pill } from "@/components/ui/Pill";
import { StateView } from "@/components/status/StateView";
import { CONNECTION_META, FRESHNESS_LABEL, fmtDateTime } from "./format";

type Filter = "todos" | ConnectionState;
const FILTERS: { id: Filter; label: string }[] = [
  { id: "todos", label: "Todos" }, { id: "online", label: "Online" }, { id: "atencao", label: "Atenção" }, { id: "offline", label: "Sem comunicação" },
];

export const deviceColumns: DataColumn<AdminDeviceSummary>[] = [
  { key: "id", header: "ID", sortable: true, render: (d) => <span className="vs-mono">{d.id}</span> },
  { key: "place", header: "Local", sortable: true },
  { key: "propertyName", header: "Propriedade", sortable: true },
  { key: "culture", header: "Cultura", sortable: true, sortValue: (d) => d.culture ? CULTURE_LABEL[d.culture] : 'Não cadastrada', render: (d) => d.culture ? CULTURE_LABEL[d.culture] : 'Não cadastrada' },
  { key: "connection", header: "Conexão", sortable: true, sortValue: (d) => CONNECTION_META[d.connection].label,
    render: (d) => { const m = CONNECTION_META[d.connection]; return <Pill tone={m.tone}><span aria-hidden="true">{m.glyph}&nbsp;</span>{m.label}</Pill>; } },
  { key: "freshness", header: "Dados", render: (d) => FRESHNESS_LABEL[d.freshness] },
  { key: "lastSeenAt", header: "Última comunicação", sortable: true, render: (d) => fmtDateTime(d.lastSeenAt) },
];

/** Lista de dispositivos com busca e filtro de conexão (estado local; nada vai à URL ou ao servidor). */
export function DevicesTable({ devices }: { devices: AdminDeviceSummary[] }) {
  const [q, setQ] = useState("");
  const [filter, setFilter] = useState<Filter>("todos");
  const rows = useMemo(() => {
    const t = q.trim().toLowerCase();
    return devices.filter((d) => (filter === "todos" || d.connection === filter)
      && (!t || [d.id, d.place, d.propertyName].some((x) => x.toLowerCase().includes(t))));
  }, [devices, q, filter]);

  return (
    <div className="vs-adm-devices">
      <div className="vs-adm-filters" role="group" aria-label="Filtrar por conexão">
        {FILTERS.map((f) => <FilterChip key={f.id} active={filter === f.id} onClick={() => setFilter(f.id)}>{f.label}</FilterChip>)}
        <SearchField value={q} onChange={setQ} label="Buscar dispositivos" placeholder="Buscar por ID, local ou propriedade…" />
      </div>
      <p className="vs-adm-count" role="status">{rows.length} de {devices.length} dispositivos</p>
      {rows.length === 0 && devices.length > 0
        ? <StateView kind="empty" message="Nenhum dispositivo com estes filtros."><button type="button" className="vs-btn vs-btn--secondary" onClick={() => { setQ(""); setFilter("todos"); }}>Limpar filtros</button></StateView>
        : <DataTable columns={deviceColumns} rows={rows} rowKey={(d) => d.id} caption={process.env.NEXT_PUBLIC_DATA_SOURCE === 'api' ? 'Dispositivos cadastrados no backend' : 'Dispositivos da rede (demonstração)'} initialSort={{ key: "id", dir: "asc" }}
            rowHref={(d) => `/admin/dispositivos/${encodeURIComponent(d.id)}`} emptyMessage="Nenhum dispositivo cadastrado." pageSize={10} />}
    </div>
  );
}
