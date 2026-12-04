"use client";
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { ALERTS_RAW, UNSEEN_ALERT_IDS } from "@/lib/mock";
import { AlertAction, AlertOverride, canTransition, transition } from "@/lib/alertMachine";
import type { ActionCategory, AlertRaw } from "@/lib/types";

interface AlertsCtx {
  alerts: AlertRaw[];
  unseenCount: number;
  markSeen: () => void;
  act: (id: string, action: AlertAction) => void;
  setCategory: (id: string, c: ActionCategory) => void;
  setNote: (id: string, note: string) => void;
  error?: string;
}
const Ctx = createContext<AlertsCtx | null>(null);
export const useAlerts = () => {
  const c = useContext(Ctx);
  if (!c) throw new Error("useAlerts fora de AlertsProvider");
  return c;
};

/** Estado de alertas compartilhado (Alertas, Detalhes, Visão Geral, badge da MobileNav). */
export function AlertsProvider({ children }: { children: React.ReactNode }) {
  const real = process.env.NEXT_PUBLIC_DATA_SOURCE === 'api';
  const [remote, setRemote] = useState<AlertRaw[]>([]);
  const [error, setError] = useState('');
  useEffect(() => {
    if (!real) return;
    let active = true;
    fetch('/api/backend/alertas').then(async r => { if (!r.ok) throw new Error('Alertas indisponíveis.'); const data = await r.json(); if (active && Array.isArray(data)) setRemote(data); }).catch(() => { if (active) setError('Não foi possível carregar os alertas.'); });
    return () => { active = false; };
  }, [real]);
  const persist = useCallback(async (id: string, method: string, body: object, action = false) => {
    setError('');
    try {
      const r = await fetch(`/api/backend/alertas/${encodeURIComponent(id)}${action ? '/acao' : ''}`, { method, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
      const data = await r.json(); if (!r.ok) throw new Error(data.erro || 'Ação indisponível.');
      setRemote(s => s.some(a => a.id === data.id) ? s.map(a => a.id === data.id ? data : a) : [...s, data]);
    } catch (e) { setError(e instanceof Error ? e.message : 'Não foi possível salvar a ação.'); }
  }, []);
  const [overrides, setOverrides] = useState<Record<string, AlertOverride>>({});
  const [unseen, setUnseen] = useState<string[]>(UNSEEN_ALERT_IDS);

  const alerts = useMemo(
    () => ALERTS_RAW.map((a) => {
      const o = overrides[a.id] ?? {};
      return { ...a, status: o.status ?? a.status, category: o.category !== undefined ? o.category : a.category, note: o.note !== undefined ? o.note : a.note };
    }),
    [overrides],
  );
  const patch = useCallback((id: string, p: AlertOverride) => setOverrides((s) => ({ ...s, [id]: { ...s[id], ...p } })), []);
  const act = useCallback((id: string, action: AlertAction) => {
    setOverrides((s) => {
      const base = ALERTS_RAW.find((a) => a.id === id);
      if (!base) return s;
      const cur = { status: s[id]?.status ?? base.status, category: s[id]?.category !== undefined ? s[id]!.category! : base.category };
      if (!canTransition(cur.status, action, cur.category ?? null)) return s;
      return { ...s, [id]: { ...s[id], status: transition(cur.status, action) } };
    });
  }, []);
  const markSeen = useCallback(() => setUnseen((u) => (u.length ? [] : u)), []);
  const setCategory = useCallback((id: string, c: ActionCategory) => patch(id, { category: c }), [patch]);
  const setNote = useCallback((id: string, note: string) => patch(id, { note }), [patch]);
  const value: AlertsCtx = real ? { alerts: remote, unseenCount: remote.filter(a => a.status === 'pendente').length, error,
    markSeen: () => { fetch('/api/backend/alertas/marcar-vistos', { method: 'POST' }).catch(() => setError('Não foi possível marcar os alertas.')); },
    act: (id, acao) => { void persist(id, 'POST', { acao }, true); },
    setCategory: (id, categoria) => { void persist(id, 'PATCH', { categoria }); },
    setNote: (id, nota) => { void persist(id, 'PATCH', { nota }); },
  } : { alerts, unseenCount: unseen.length, markSeen, act, setCategory, setNote };
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}
