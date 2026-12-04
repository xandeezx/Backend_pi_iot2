import type { ButtonHTMLAttributes } from "react";
import { cx } from "@/lib/cx";

type Variant = "primary" | "secondary" | "ghost" | "destructive";
interface Props extends ButtonHTMLAttributes<HTMLButtonElement> { variant?: Variant; loading?: boolean }

export function Button({ variant = "primary", loading, disabled, className, children, ...rest }: Props) {
  return (
    <button type="button" className={cx("vs-btn", `vs-btn--${variant}`, className)} disabled={disabled || loading} aria-busy={loading || undefined} {...rest}>
      {children}{loading && <span aria-hidden="true"> …</span>}
    </button>
  );
}
