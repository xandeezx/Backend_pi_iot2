import { ChipLink } from "@/components/ui/ChipLink";
import { CULTURES, CULTURE_LABEL, PERIOD_KEYS, PERIOD_LABEL, type Culture, type PeriodKey } from "@/lib/data";
import { hrefWith, type Query } from "./filters";

export interface FilterOption { key: string; label: string; active: boolean; href: string }
export function FilterGroup({ label, options }: { label: string; options: FilterOption[] }) {
  return (
    <div className="vs-pd-fgroup" role="group" aria-label={label}>
      <span className="vs-pd-flabel" aria-hidden="true">{label}</span>
      {options.map((o) => <ChipLink key={o.key} href={o.href} active={o.active} scroll={false}>{o.label}</ChipLink>)}
    </div>
  );
}

/** Cultura (e opcionalmente período): links reais que preservam os demais parâmetros. */
export function FilterBar({ pathname, query, culture, period, unknownCulture, extra }: {
  pathname: string; query: Query; culture: Culture; period?: PeriodKey; unknownCulture?: boolean; extra?: React.ReactNode;
}) {
  return (
    <div className="vs-pd-filters">
      <FilterGroup label="Cultura" options={CULTURES.map((c) => ({ key: c, label: CULTURE_LABEL[c], active: c === culture, href: hrefWith(pathname, query, { cultura: c }) }))} />
      {period && <FilterGroup label="Período" options={PERIOD_KEYS.map((p) => ({ key: p, label: PERIOD_LABEL[p], active: p === period, href: hrefWith(pathname, query, { periodo: p }) }))} />}
      {extra}
      <p className="vs-pd-live" aria-live="polite">
        {unknownCulture ? "Cultura não reconhecida. Mostrando manga." : `Mostrando ${CULTURE_LABEL[culture].toLowerCase()}.`}
        {culture === "manga" && !unknownCulture && " (cultura padrão para demonstração)"}
      </p>
    </div>
  );
}
