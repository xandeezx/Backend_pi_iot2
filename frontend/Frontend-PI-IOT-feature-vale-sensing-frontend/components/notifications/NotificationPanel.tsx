"use client";
import Link from "next/link";
import { useState } from "react";
import { useNotifications } from "@/components/providers/NotificationsProvider";
import { DemoTag } from "@/components/ui/DemoTag";
import { cx } from "@/lib/cx";
import { NOTIFICATIONS_DISCLAIMER, categoriesOf } from "@/lib/notifications";

type Filter = "all" | "unread" | string;

/** Conteúdo da central de notificações DEMONSTRATIVA: filtros, lista, ações de leitura e estado vazio. */
export function NotificationPanel({ titleId, onNavigate }: { titleId: string; onNavigate: () => void }) {
  const { items, unreadCount, markRead, markAllRead, resetDemo } = useNotifications();
  const [filter, setFilter] = useState<Filter>("all");
  const categories = categoriesOf(items);
  const shown = items.filter((n) => (filter === "all" ? true : filter === "unread" ? !n.read : n.category === filter));
  const chip = (value: Filter, label: string) => (
    <button key={value} type="button" className="vs-notif__chip" aria-pressed={filter === value} onClick={() => setFilter(value)}>{label}</button>
  );

  return (
    <>
      <div className="vs-notif__head">
        <h2 id={titleId} className="vs-notif__title">Notificações <DemoTag /></h2>
        <button type="button" className="vs-notif__link" onClick={markAllRead} disabled={unreadCount === 0}>Marcar todas como lidas</button>
      </div>

      <div className="vs-notif__chips" role="group" aria-label="Filtrar notificações">
        {chip("all", "Todas")}
        {chip("unread", `Não lidas${unreadCount ? ` · ${unreadCount}` : ""}`)}
        {categories.map((c) => chip(c, c))}
      </div>

      {shown.length === 0 ? (
        <p className="vs-notif__empty" role="status">{filter === "unread" ? "Nenhuma notificação não lida." : "Nenhuma notificação."}</p>
      ) : (
        <ul className="vs-notif__list" aria-label="Lista de notificações">
          {shown.map((n) => (
            <li key={n.id} className={cx("vs-notif__item", !n.read && "is-unread")}>
              <span className="vs-notif__dot" aria-hidden="true" />
              <div className="vs-notif__body">
                <p className="vs-notif__itemtitle">{n.title}{!n.read && <span className="vs-sr"> (não lida)</span>}</p>
                <p className="vs-notif__text">{n.body}</p>
                <p className="vs-notif__meta">{n.category} · {n.timeText} · <span>Demonstrativa</span></p>
                <div className="vs-notif__actions">
                  <Link href={n.href} className="vs-notif__link" onClick={() => { markRead(n.id); onNavigate(); }}>Ver tela</Link>
                  {!n.read && <button type="button" className="vs-notif__link" onClick={() => markRead(n.id)}>Marcar como lida</button>}
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}

      <div className="vs-notif__foot">
        <p className="vs-notif__note">{NOTIFICATIONS_DISCLAIMER}</p>
        <button type="button" className="vs-notif__link" onClick={resetDemo}>Reiniciar demonstração</button>
      </div>
    </>
  );
}
