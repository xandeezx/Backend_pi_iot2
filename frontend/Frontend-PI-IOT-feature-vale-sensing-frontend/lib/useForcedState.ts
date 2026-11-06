"use client";
import { useCallback, useSyncExternalStore } from "react";

export type ForcedState = "loading" | "error" | "empty" | null;
/** Chave de QA para forçar estados de dado (?state=loading|error|empty) enquanto não há API real. */
/* Só ativo fora de produção (ou com NEXT_PUBLIC_STATE_PREVIEW=1 no build de testes). */
const ENABLED = process.env.NODE_ENV !== "production" || process.env.NEXT_PUBLIC_STATE_PREVIEW === "1";
const CLEARED_EVENT = "vs-forced-state-cleared";

/** Lê o estado da URL a cada render (fonte externa): sem efeito e sem primeiro desenho "normal" no cliente. */
function read(): ForcedState {
  if (!ENABLED || typeof window === "undefined") return null;
  const v = new URLSearchParams(window.location.search).get("state");
  return v === "loading" || v === "error" || v === "empty" ? v : null;
}
function subscribe(onChange: () => void) {
  window.addEventListener("popstate", onChange);
  window.addEventListener(CLEARED_EVENT, onChange);
  return () => { window.removeEventListener("popstate", onChange); window.removeEventListener(CLEARED_EVENT, onChange); };
}

export function useForcedState(): [ForcedState, () => void] {
  const state = useSyncExternalStore(subscribe, read, () => null);
  const clear = useCallback(() => {
    const u = new URL(window.location.href);
    u.searchParams.delete("state");
    window.history.replaceState(null, "", u.toString());
    window.dispatchEvent(new Event(CLEARED_EVENT));
  }, []);
  return [state, clear];
}
