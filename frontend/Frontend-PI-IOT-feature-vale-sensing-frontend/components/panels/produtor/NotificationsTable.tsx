"use client";
import { DataTable, type DataColumn } from "@/components/data/DataTable";
import type { NotificationEntry } from "@/lib/data";
import { fmtDateTime } from "./format";

interface Row { id: string; at: string; atText: string; text: string; channel: string }
const COLUMNS: DataColumn<Row>[] = [
  { key: "at", header: "Data e hora", sortable: true, render: (r) => r.atText, sortValue: (r) => r.at, width: "140px" },
  { key: "text", header: "Mensagem", sortable: true },
  { key: "channel", header: "Canal", sortable: true, width: "170px" },
];

/** Histórico de notificações (simulado). Ordem inicial: mais recentes primeiro. */
export function NotificationsTable({ items }: { items: NotificationEntry[] }) {
  const rows: Row[] = items.map((n) => ({ id: n.id, at: n.at, atText: fmtDateTime(n.at), text: n.text, channel: n.channel }));
  return <DataTable columns={COLUMNS} rows={rows} rowKey={(r) => r.id} caption="Avisos enviados (lista simulada)" initialSort={{ key: "at", dir: "desc" }} emptyMessage="Nenhum aviso enviado neste filtro." />;
}
