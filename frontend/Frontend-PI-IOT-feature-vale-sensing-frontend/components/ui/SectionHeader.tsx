import type { ReactNode } from "react";
import { DemoTag } from "@/components/ui/DemoTag";
import { cx } from "@/lib/cx";

/**
 * Cabeçalho de seção semântico (h2 por padrão, h3 com `level={3}`), com DemoTag opcional e área de ações
 * (filtros, links). Quebra em linhas no mobile. `id` vai no título (use para aria-labelledby da seção).
 */
export function SectionHeader({ title, subtitle, demo, actions, level = 2, id, className }: {
  title: string; subtitle?: string; demo?: boolean; actions?: ReactNode; level?: 2 | 3; id?: string; className?: string;
}) {
  const H = level === 3 ? "h3" : "h2";
  return (
    <header className={cx("vs-sh", level === 3 && "vs-sh--sub", className)}>
      <div className="vs-sh__text">
        <div className="vs-sh__title">
          <H id={id} className="vs-sh__h">{title}</H>
          {demo && process.env.NEXT_PUBLIC_DATA_SOURCE !== 'api' && <DemoTag />}
        </div>
        {subtitle && <p className="vs-sh__sub">{subtitle}</p>}
      </div>
      {actions && <div className="vs-sh__actions">{actions}</div>}
    </header>
  );
}
