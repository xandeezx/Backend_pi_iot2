"use client";
import { createContext, useCallback, useContext, useMemo, useSyncExternalStore } from "react";
import { usePathname } from "next/navigation";
import { isProfile, profileFromPathname, type Profile } from "@/lib/profile";

/** Perfil DEMONSTRATIVO (simulação de interface). Não é login, sessão nem permissão. */
export const PROFILE_STORAGE_KEY = "vs-profile";
export const PROFILE_EVENT = "vs-profile-change";
const DEFAULT_PROFILE: Profile = "produtor";

// Se o localStorage estiver indisponível, a escolha vale até recarregar a página.
let memoryPreference: Profile = DEFAULT_PROFILE;

function readPreference(): Profile {
  try {
    const v = localStorage.getItem(PROFILE_STORAGE_KEY);
    if (isProfile(v)) return v;
    return DEFAULT_PROFILE;
  } catch {
    return memoryPreference;
  }
}
const readServer = (): Profile => DEFAULT_PROFILE;

function subscribe(onChange: () => void) {
  window.addEventListener("storage", onChange);
  window.addEventListener(PROFILE_EVENT, onChange);
  return () => {
    window.removeEventListener("storage", onChange);
    window.removeEventListener(PROFILE_EVENT, onChange);
  };
}

function writePreference(p: Profile) {
  memoryPreference = p;
  try { localStorage.setItem(PROFILE_STORAGE_KEY, p); } catch {}
  window.dispatchEvent(new Event(PROFILE_EVENT));
}

interface ProfileCtx {
  /** Perfil efetivo: o da rota em painéis; fora deles, a preferência salva. */
  profile: Profile;
  /** Preferência salva (usada fora dos painéis). */
  preference: Profile;
  /** Grava a preferência. Não navega e não protege rota alguma. */
  setProfile: (p: Profile) => void;
}
const Ctx = createContext<ProfileCtx>({ profile: DEFAULT_PROFILE, preference: DEFAULT_PROFILE, setProfile: () => {} });
export const useProfile = () => useContext(Ctx);

export function ProfileProvider({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const preference = useSyncExternalStore(subscribe, readPreference, readServer);
  const profile = profileFromPathname(pathname) ?? preference;
  const setProfile = useCallback((p: Profile) => writePreference(p), []);
  const value = useMemo(() => ({ profile, preference, setProfile }), [profile, preference, setProfile]);
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}
