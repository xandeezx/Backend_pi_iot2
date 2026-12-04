import { cx } from "@/lib/cx";

export function SearchField({ value, onChange, placeholder = "Buscar por ID ou local…", className, label = "Buscar dispositivos" }: {
  value: string; onChange: (v: string) => void; placeholder?: string; className?: string; label?: string;
}) {
  return (
    <label className={cx("vs-search", className)}>
      <svg width="14" height="14" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
        <circle cx="11" cy="11" r="7" fill="none" stroke="var(--vs-text-3)" strokeWidth="2" />
        <line x1="21" y1="21" x2="16.6" y2="16.6" stroke="var(--vs-text-3)" strokeWidth="2" strokeLinecap="round" />
      </svg>
      <input type="search" aria-label={label} value={value} placeholder={placeholder} onChange={(e) => onChange(e.target.value)} />
    </label>
  );
}
