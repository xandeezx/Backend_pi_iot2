"use client";
import { createContext, useCallback, useContext, useMemo, useSyncExternalStore, type ReactNode } from "react";
import { useProfile } from "@/components/providers/ProfileProvider";
import { notificationsFor, type DemoNotification } from "@/lib/notifications";

/** Quais notificações DEMONSTRATIVAS já foram lidas. Persistência só local (localStorage deste navegador). */
export const NOTIF_STORAGE_KEY = "vs-notif-read";
export const NOTIF_EVENT = "vs-notif-change";

// Se o localStorage estiver indisponível, o estado vale até recarregar a página.
let memory = "[]";
function read(): string {
  try { return localStorage.getItem(NOTIF_STORAGE_KEY) ?? "[]"; } catch { return memory; }
}
function write(ids: string[]) {
  memory = JSON.stringify(ids);
  try { localStorage.setItem(NOTIF_STORAGE_KEY, memory); } catch {}
  window.dispatchEvent(new Event(NOTIF_EVENT));
}
function parse(raw: string): string[] {
  try { const v = JSON.parse(raw); return Array.isArray(v) ? v.filter((x): x is string => typeof x === "string") : []; } catch { return []; }
}
function subscribe(onChange: () => void) {
  window.addEventListener("storage", onChange);
  window.addEventListener(NOTIF_EVENT, onChange);
  return () => { window.removeEventListener("storage", onChange); window.removeEventListener(NOTIF_EVENT, onChange); };
}

export interface NotificationItem extends DemoNotification { read: boolean }
interface Ctx {
  items: NotificationItem[];
  unreadCount: number;
  markRead: (id: string) => void;
  markAllRead: () => void;
  /** Volta as notificações do perfil atual ao estado "não lidas" (útil para repetir a demonstração). */
  resetDemo: () => void;
}
const Ctx = createContext<Ctx>({ items: [], unreadCount: 0, markRead: () => {}, markAllRead: () => {}, resetDemo: () => {} });
export const useNotifications = () => useContext(Ctx);

export function NotificationsProvider({ children }: { children: ReactNode }) {
  const { profile } = useProfile();
  const raw = useSyncExternalStore(subscribe, read, () => "[]");
  const readIds = useMemo(() => new Set(parse(raw)), [raw]);

  const items = useMemo<NotificationItem[]>(() => process.env.NEXT_PUBLIC_DATA_SOURCE === 'api' ? [] : notificationsFor(profile).map((n) => ({ ...n, read: readIds.has(n.id) })), [profile, readIds]);
  const unreadCount = items.filter((n) => !n.read).length;

  const markRead = useCallback((id: string) => { const s = new Set(parse(read())); if (!s.has(id)) { s.add(id); write([...s]); } }, []);
  const markAllRead = useCallback(() => { const s = new Set(parse(read())); notificationsFor(profile).forEach((n) => s.add(n.id)); write([...s]); }, [profile]);
  const resetDemo = useCallback(() => { const own = new Set(notificationsFor(profile).map((n) => n.id)); write(parse(read()).filter((id) => !own.has(id))); }, [profile]);

  const value = useMemo(() => ({ items, unreadCount, markRead, markAllRead, resetDemo }), [items, unreadCount, markRead, markAllRead, resetDemo]);
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}
