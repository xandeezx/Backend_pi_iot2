"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { useAlerts } from "@/components/providers/AlertsProvider";
import { useProfile } from "@/components/providers/ProfileProvider";
import { cx } from "@/lib/cx";
import { ALERTS_BADGE_KEY, FOOTER_NAV, getMobileNav, isAlertsRoute, isMoreActive, isNavActive, type NavItem } from "@/lib/nav";
import { PROFILE_META } from "@/lib/profile";
import { NavIcon } from "./icons";

const MORE = "more";

/** Navegação inferior (mobile): até 4 itens do perfil + "Mais". Microinterações: pressed, bell wiggle, badge pop, pulso, blink. */
export function MobileNav() {
  const pathname = usePathname();
  const { profile } = useProfile();
  const { unseenCount, markSeen } = useAlerts();
  const [pressed, setPressed] = useState<string | null>(null);
  const [burst, setBurst] = useState<string | null>(null);
  // O sheet "Mais" é vinculado à rota em que foi aberto: navegar o fecha sem efeito.
  const [moreOpenAt, setMoreOpenAt] = useState<string | null>(null);
  const moreOpen = moreOpenAt === pathname;
  const closeMore = () => setMoreOpenAt(null);
  const moreBtn = useRef<HTMLButtonElement>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const { bar, overflow, operation } = getMobileNav(profile);
  const moreActive = isMoreActive(pathname, bar);

  useEffect(() => { if (isAlertsRoute(pathname)) markSeen(); }, [pathname, markSeen]);
  useEffect(() => {
    if (!moreOpen) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") { setMoreOpenAt(null); moreBtn.current?.focus(); } };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [moreOpen]);
  useEffect(() => () => clearTimeout(timer.current), []);

  const tap = (id: string) => {
    setBurst(id);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setBurst(null), 380);
  };

  const sheetLink = (n: NavItem) => (
    <Link key={n.href} href={n.href} className={cx("vs-mnav__sheet-item", isNavActive(pathname, n) && "is-active")} aria-current={isNavActive(pathname, n) ? "page" : undefined} onClick={closeMore}>
      <NavIcon k={n.icon} size={18} /> {n.label}
    </Link>
  );

  return (
    <div className="vs-mnav">
      {moreOpen && (
        <>
          <div className="vs-mnav__scrim" onClick={closeMore} />
          <div className="vs-mnav__sheet" role="group" aria-label="Mais opções">
            {overflow.length > 0 && <p className="vs-mnav__sheet-title">{PROFILE_META[profile].panelTitle}</p>}
            {overflow.map(sheetLink)}
            <p className="vs-mnav__sheet-title">Operação</p>
            {operation.map(sheetLink)}
            <span className="vs-mnav__sheet-sep" aria-hidden="true" />
            {FOOTER_NAV.map(sheetLink)}
          </div>
        </>
      )}
      <nav className="vs-mnav__bar" aria-label="Navegação principal">
        {[...bar, null].map((n) => {
          const id = n ? n.href : MORE;
          const isAct = n ? isNavActive(pathname, n) : moreActive;
          const bursting = burst === id;
          const color = isAct ? "var(--vs-text)" : "var(--vs-text-muted)";
          const hasBadge = n?.key === ALERTS_BADGE_KEY;
          const label = n ? n.label : "Mais";
          const inner = (
            <>
              <span className={cx("vs-mnav__icon", isAct && "is-active", pressed === id && "is-pressed")}>
                {n?.icon === "monitor" ? (
                  <span className="vs-mnav__pulsewrap"><span className={cx("vs-mnav__pulse", bursting && "is-burst")} /><NavIcon k="monitor" size={20} color={color} /></span>
                ) : n?.icon === "alerts" ? (
                  <span className="vs-mnav__bellwrap">
                    <NavIcon k="alerts" color={color} className={cx("vs-mnav__bell", bursting && "is-burst")} />
                    {hasBadge && unseenCount > 0 && <span className={cx("vs-mnav__badge", bursting && "is-burst")} aria-hidden="true">{unseenCount}</span>}
                  </span>
                ) : n?.icon === "devices" ? (
                  <NavIcon k="devices" color={color} dotR={bursting ? 3 : 2.4} className={cx(bursting && "is-burst-dev")} />
                ) : (
                  <NavIcon k={n ? n.icon : "more"} color={color} className={cx(n?.icon === "home" && bursting && "is-burst-pop")} />
                )}
              </span>
              <span className="vs-mnav__label" style={{ color, fontWeight: isAct ? 600 : 400 }}>{n ? n.short : "Mais"}</span>
              <span className="vs-mnav__dot" style={{ background: isAct ? "var(--vs-accent)" : "transparent" }} />
            </>
          );
          const handlers = {
            onPointerDown: () => setPressed(id), onPointerUp: () => setPressed(null), onPointerLeave: () => setPressed(null), onPointerCancel: () => setPressed(null),
          };
          return n ? (
            <Link key={id} href={n.href} className="vs-mnav__btn" aria-label={hasBadge && unseenCount > 0 ? `${label}, ${unseenCount} novos` : label} aria-current={isAct ? "page" : undefined} onClick={() => tap(id)} {...handlers}>{inner}</Link>
          ) : (
            <button key={id} ref={moreBtn} type="button" className="vs-mnav__btn" aria-label={label} aria-expanded={moreOpen} onClick={() => { tap(id); setMoreOpenAt((o) => (o === pathname ? null : pathname)); }} {...handlers}>{inner}</button>
          );
        })}
      </nav>
    </div>
  );
}
