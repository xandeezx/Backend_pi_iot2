"use client";
/* Tabelas do painel: client components porque DataTable recebe funções de render. Recebem só dados simples. */
import { DataTable, type DataColumn } from "@/components/data/DataTable";

export interface AnomalyRow { id: string; when: string; culture: string; value: string; reason: string; severity: string }
export function AnomaliesTable({ rows, caption }: { rows: AnomalyRow[]; caption: string }) {
  const columns: DataColumn<AnomalyRow>[] = [
    { key: "when", header: "Data" },
    { key: "culture", header: "Cultura", sortable: true },
    { key: "value", header: "Valor" },
    { key: "reason", header: "Ocorrência" },
    { key: "severity", header: "Classe", render: (r) => <span><span aria-hidden="true">{r.severity === "Crítica" ? "▲ " : "● "}</span>{r.severity}</span> },
  ];
  return <DataTable columns={columns} rows={rows} rowKey={(r) => r.id} caption={caption} emptyMessage="Nenhuma ocorrência marcada neste período." />;
}

export interface ComparisonTableRow { id: string; label: string; manga: string; uva: string; diff: string; note: string }
export function ComparisonTable({ rows }: { rows: ComparisonTableRow[] }) {
  const columns: DataColumn<ComparisonTableRow>[] = [
    { key: "label", header: "Indicador" },
    { key: "manga", header: "Manga", align: "right" },
    { key: "uva", header: "Uva", align: "right" },
    { key: "diff", header: "Diferença (Manga − Uva)" },
    { key: "note", header: "Observação" },
  ];
  return <DataTable columns={columns} rows={rows} rowKey={(r) => r.id} caption="Diferenças entre Manga e Uva por indicador (dados simulados)" emptyMessage="Sem dados para comparar." />;
}

export interface PropertyRow { id: string; name: string; culture: string; devices: number; temp: string; hum: string }
export function PropertiesTable({ rows }: { rows: PropertyRow[] }) {
  const columns: DataColumn<PropertyRow>[] = [
    { key: "name", header: "Propriedade", sortable: true },
    { key: "culture", header: "Cultura", sortable: true },
    { key: "devices", header: "Dispositivos", align: "right", sortable: true },
    { key: "temp", header: "Temperatura média", align: "right" },
    { key: "hum", header: "Umidade do ar média", align: "right" },
  ];
  return <DataTable columns={columns} rows={rows} rowKey={(r) => r.id} caption="Médias por propriedade (dados simulados)" emptyMessage="Nenhuma propriedade para esta seleção." />;
}

export interface RouteRow { id: string; label: string; transit: string; cold: string; delay: string }
export function RoutesTable({ rows }: { rows: RouteRow[] }) {
  const columns: DataColumn<RouteRow>[] = [
    { key: "label", header: "Rota simulada" },
    { key: "transit", header: "Tempo estimado", align: "right" },
    { key: "cold", header: "Ocupação da cadeia fria", align: "right" },
    { key: "delay", header: "Atrasos", align: "right" },
  ];
  return <DataTable columns={columns} rows={rows} rowKey={(r) => r.id} caption="Rotas logísticas simuladas" emptyMessage="Sem rotas simuladas para esta seleção." />;
}

export interface SourceRow { id: string; name: string; kind: string; availability: string; availabilityKey: "disponivel" | "desatualizada" | "ausente"; last: string; origin: string; completeness: number | null }
const MARK = { disponivel: "●", desatualizada: "▲", ausente: "■" } as const;
export function SourcesTable({ rows }: { rows: SourceRow[] }) {
  const columns: DataColumn<SourceRow>[] = [
    { key: "name", header: "Fonte", sortable: true },
    { key: "kind", header: "Tipo", sortable: true },
    { key: "availability", header: "Situação", sortable: true, render: (r) => <span><span aria-hidden="true">{MARK[r.availabilityKey]} </span>{r.availability}</span> },
    { key: "last", header: "Última atualização" },
    { key: "completeness", header: "Completude", align: "right", sortable: true, render: (r) => (r.completeness == null ? "sem medição" : `${r.completeness} %`) },
    { key: "origin", header: "Origem" },
  ];
  return <DataTable columns={columns} rows={rows} rowKey={(r) => r.id} caption="Fontes de dados: situação, última atualização, completude e origem" initialSort={{ key: "completeness", dir: "asc" }} emptyMessage="Nenhuma fonte para esta seleção." />;
}
