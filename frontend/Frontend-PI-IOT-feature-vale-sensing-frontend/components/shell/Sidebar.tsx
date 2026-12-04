"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useId } from "react";
import { cx } from "@/lib/cx";
import { FOOTER_NAV, OPERATION_NAV, PANEL_NAV, isNavActive, type NavItem } from "@/lib/nav";
import { PROFILE_META } from "@/lib/profile";
import { useProfile } from "@/components/providers/ProfileProvider";
import { Tooltip } from "@/components/ui/Tooltip";
import { Logo, NavIcon } from "./icons";

/** `dedupe`: rótulos que também existem no painel atual ganham sufixo no aria-label (texto visível não muda). */
function NavGroup({ title, items, pathname, dedupe = [] }: { title: string; items: readonly NavItem[]; pathname: string; dedupe?: readonly string[] }) {
  const titleId = useId();
  return (
    <nav className="vs-sidebar__nav vs-sidebar__group" aria-labelledby={titleId}>
      <p id={titleId} className="vs-sidebar__title">{title}</p>
      {items.map((n) => {
        const active = isNavActive(pathname, n);
        return (
          <Tooltip key={n.href} label={n.label}>
            <Link href={n.href} className={cx("vs-nav-item", active && "is-active")} aria-current={active ? "page" : undefined} aria-label={dedupe.includes(n.label) ? `${n.label} (operação)` : n.label}>
              <span className="vs-nav-item__mark" /><NavIcon k={n.icon} size={18} className="vs-nav-item__icon" /><span className="vs-nav-item__label">{n.label}</span>
            </Link>
          </Tooltip>
        );
      })}
    </nav>
  );
}

/** Desktop: 220px com rótulos. Tablet (≤1199): rail 64px só ícones + tooltip (CSS). Itens vêm de lib/nav.ts. */
export function Sidebar() {
  const pathname = usePathname();
  const { profile } = useProfile();
  return (
    <aside className="vs-sidebar" aria-label="Navegação principal">
      <div className="vs-sidebar__brand"><Logo /><span>Vale Sensing</span></div>
      <div className="vs-sidebar__body">
        <NavGroup title={PROFILE_META[profile].panelTitle} items={PANEL_NAV[profile]} pathname={pathname} />
        <NavGroup title={process.env.NEXT_PUBLIC_DATA_SOURCE === 'api' ? 'Protótipo demonstrativo' : 'Operação'} items={OPERATION_NAV} pathname={pathname} dedupe={PANEL_NAV[profile].map((i) => i.label)} />
      </div>
      <div className="vs-sidebar__bottom">
        {FOOTER_NAV.map((n) => {
          const active = isNavActive(pathname, n);
          return (
            <Tooltip key={n.href} label={n.label}>
              <Link href={n.href} className={cx("vs-nav-item", active && "is-active")} aria-current={active ? "page" : undefined}>
                <span className="vs-nav-item__mark" /><NavIcon k={n.icon} size={18} className="vs-nav-item__icon" /><span className="vs-nav-item__label">{n.label}</span>
              </Link>
            </Tooltip>
          );
        })}
      </div>
    </aside>
  );
}
