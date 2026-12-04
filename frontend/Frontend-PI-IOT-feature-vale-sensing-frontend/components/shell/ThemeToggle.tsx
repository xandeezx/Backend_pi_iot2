"use client";
import { useTheme } from "@/components/providers/ThemeProvider";
import { cx } from "@/lib/cx";

/** Mostra o tema ATIVO (lua = escuro, sol = claro). aria-pressed = tema claro. */
export function ThemeToggle({ compact = false, className }: { compact?: boolean; className?: string }) {
  const { theme, toggle } = useTheme();
  const light = theme === "light";
  const label = light ? "Tema claro ativo — alternar para tema escuro" : "Tema escuro ativo — alternar para tema claro";
  return (
    <button type="button" onClick={toggle} aria-label={label} aria-pressed={light} title={label} className={cx("vs-theme-toggle", compact && "is-compact", className)}>
      {light ? (
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true"><circle cx="12" cy="12" r="4" stroke="currentColor" strokeWidth="1.8" /><path d="M12 2.5v2.2M12 19.3v2.2M2.5 12h2.2M19.3 12h2.2M5.3 5.3l1.6 1.6M17.1 17.1l1.6 1.6M5.3 18.7l1.6-1.6M17.1 6.9l1.6-1.6" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" /></svg>
      ) : (
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" /></svg>
      )}
    </button>
  );
}
