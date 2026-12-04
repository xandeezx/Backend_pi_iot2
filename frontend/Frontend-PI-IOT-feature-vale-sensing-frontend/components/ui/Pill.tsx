import type { CSSProperties, ReactNode } from "react";
import { cx } from "@/lib/cx";

/** Primitive de pill semântica: cor via --tone (token), fundo/borda derivados. */
export function Pill({ tone, children, className, style }: { tone: string; children: ReactNode; className?: string; style?: CSSProperties }) {
  return <span className={cx("vs-pill", className)} style={{ "--tone": tone, ...style } as CSSProperties}>{children}</span>;
}
