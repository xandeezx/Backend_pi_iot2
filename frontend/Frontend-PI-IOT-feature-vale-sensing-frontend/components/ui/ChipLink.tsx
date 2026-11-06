import Link from "next/link";
import type { ReactNode } from "react";
import { cx } from "@/lib/cx";

/**
 * Chip de filtro como link (filtros na URL, ex.: `?cultura=uva&periodo=30d`). Mesmo visual do FilterChip.
 * Quando `active`, expõe `aria-current="true"` (além do estilo).
 */
export function ChipLink({ href, active, children, prefetch, scroll, replace, className }: {
  href: string; active?: boolean; children: ReactNode; prefetch?: boolean; scroll?: boolean; replace?: boolean; className?: string;
}) {
  return (
    <Link href={href} prefetch={prefetch} scroll={scroll} replace={replace} aria-current={active ? "true" : undefined} className={cx("vs-chip", "vs-chiplink", active && "is-active", className)}>
      {children}
    </Link>
  );
}
