"use client";
import { useEffect, useId, useRef, useState, type KeyboardEvent } from "react";
import { useNotifications } from "@/components/providers/NotificationsProvider";
import { cx } from "@/lib/cx";
import { NotificationPanel } from "./NotificationPanel";

function BellIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true" focusable="false">
      <path d="M6 16V11a6 6 0 1 1 12 0v5l1.5 2h-15L6 16z" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" />
      <path d="M10 20.5a2 2 0 0 0 4 0" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  );
}

/**
 * Acesso à central de notificações DEMONSTRATIVA, no cabeçalho. Popover não modal: Escape e clique fora fecham
 * (Escape devolve o foco ao botão). Não há notificações reais nem do navegador.
 */
export function NotificationBell({ compact = false, className }: { compact?: boolean; className?: string }) {
  const { unreadCount } = useNotifications();
  const [open, setOpen] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const panelId = useId();
  const titleId = useId();

  const close = (restoreFocus: boolean) => { setOpen(false); if (restoreFocus) trigger.current?.focus(); };

  useEffect(() => {
    if (!open) return;
    panel.current?.focus();
    const onPointerDown = (e: PointerEvent) => {
      if (root.current?.contains(e.target as Node)) return;
      setOpen(false);
    };
    document.addEventListener("pointerdown", onPointerDown);
    return () => document.removeEventListener("pointerdown", onPointerDown);
  }, [open]);

  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => { if (e.key === "Escape" && open) { e.stopPropagation(); close(true); } };
  const onBlur = (e: React.FocusEvent<HTMLDivElement>) => {
    if (open && e.relatedTarget && !root.current?.contains(e.relatedTarget as Node)) setOpen(false);
  };

  const label = unreadCount > 0
    ? `Notificações (demonstração): ${unreadCount} ${unreadCount === 1 ? "não lida" : "não lidas"}`
    : "Notificações (demonstração): nenhuma não lida";

  return (
    <div ref={root} className={cx("vs-notif", compact && "is-compact", className)} onKeyDown={onKeyDown} onBlur={onBlur}>
      <button
        ref={trigger}
        type="button"
        className={cx("vs-theme-toggle", "vs-notif__btn", compact && "is-compact")}
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-controls={open ? panelId : undefined}
        aria-label={label}
        title={label}
        onClick={() => setOpen((o) => !o)}
      >
        <BellIcon />
        {unreadCount > 0 && <span className="vs-notif__badge" aria-hidden="true">{unreadCount > 9 ? "9+" : unreadCount}</span>}
      </button>
      {open && (
        <div ref={panel} id={panelId} role="dialog" aria-labelledby={titleId} tabIndex={-1} className="vs-notif__panel">
          <NotificationPanel titleId={titleId} onNavigate={() => setOpen(false)} />
        </div>
      )}
    </div>
  );
}
