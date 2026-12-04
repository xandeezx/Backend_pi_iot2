import type { ButtonHTMLAttributes } from "react";
import { cx } from "@/lib/cx";

export function FilterChip({ active, className, children, ...rest }: ButtonHTMLAttributes<HTMLButtonElement> & { active?: boolean }) {
  return <button type="button" aria-pressed={!!active} className={cx("vs-chip", active && "is-active", className)} {...rest}>{children}</button>;
}
