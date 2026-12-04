"use client";
import { createContext, useCallback, useContext, useEffect, useLayoutEffect, useMemo, useState } from "react";

const useIsoLayoutEffect = typeof window !== "undefined" ? useLayoutEffect : useEffect;

export type Theme = "dark" | "light";
const STORAGE_KEY = "vs-theme";
const Ctx = createContext<{ theme: Theme; toggle: () => void }>({ theme: "dark", toggle: () => {} });
export const useTheme = () => useContext(Ctx);

/** Script inline (antes da pintura) — evita flash. Default dark, ignora prefers-color-scheme. */
export const themeInitScript = `try{var t=localStorage.getItem('${STORAGE_KEY}');document.documentElement.setAttribute('data-theme',t==='light'?'light':'dark')}catch(e){document.documentElement.setAttribute('data-theme','dark')}`;

export function ThemeProvider({ children, defaultTheme = "dark" }: { children: React.ReactNode; defaultTheme?: Theme }) {
  const [theme, setTheme] = useState<Theme>(defaultTheme);
  useIsoLayoutEffect(() => {
    // Fonte da verdade = localStorage. Em respostas 404 de rota dinâmica o Next serve o shell
    // `<html id="__next_error__">` sem o script de init e o cliente reaplica o data-theme="dark" do JSX.
    let t: Theme = document.documentElement.getAttribute("data-theme") === "light" ? "light" : "dark";
    try { t = localStorage.getItem(STORAGE_KEY) === "light" ? "light" : "dark"; } catch {}
    document.documentElement.setAttribute("data-theme", t);
    setTheme(t);
  }, []);
  const toggle = useCallback(() => {
    const next: Theme = document.documentElement.getAttribute("data-theme") === "light" ? "dark" : "light";
    document.documentElement.setAttribute("data-theme", next);
    try { localStorage.setItem(STORAGE_KEY, next); } catch {}
    setTheme(next);
  }, []);
  const value = useMemo(() => ({ theme, toggle }), [theme, toggle]);
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}
