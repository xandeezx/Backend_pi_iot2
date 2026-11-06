"use client";
import { createContext, useCallback, useContext, useReducer, type ReactNode } from "react";
import type { UserInput, UserRecord } from "@/lib/data";

/** Flags de alteracao nao persistida usadas somente no modo mock. A API confirma as gravacoes antes de atualizar a lista. */
export type LocalUser = UserRecord & { local?: boolean; edited?: boolean };

type Action =
  | { type: "add"; user: LocalUser }
  | { type: "update"; id: string; value: UserInput; persisted?: boolean }
  | { type: "remove"; id: string };

export function usersReducer(state: LocalUser[], a: Action): LocalUser[] {
  switch (a.type) {
    case "add": return [a.user, ...state];
    case "update": return state.map((u) => (u.id === a.id ? { ...u, ...a.value, edited: !a.persisted, ...(a.persisted ? { local: false } : {}) } : u));
    case "remove": return state.filter((u) => u.id !== a.id);
  }
}

interface Ctx {
  users: LocalUser[];
  addUser: (value: UserInput) => LocalUser | Promise<LocalUser>;
  updateUser: (id: string, value: UserInput) => void | Promise<void>;
  removeUser: (id: string) => void | Promise<void>;
}
const UsersContext = createContext<Ctx | null>(null);

/** Em modo API, persiste no Express; em modo mock, as alteracoes ficam na memoria do cliente. */
export function UsersProvider({ initial, children }: { initial: UserRecord[]; children: ReactNode }) {
  const [users, dispatch] = useReducer(usersReducer, initial as LocalUser[]);
  const live = process.env.NEXT_PUBLIC_DATA_SOURCE === 'api';
  async function save(method: string, id: string | undefined, value?: UserInput): Promise<LocalUser> {
    if (value?.status === 'pendente') throw new Error('O backend aceita somente ativo ou inativo.');
    const r = await fetch(`/api/backend/usuarios${id ? `/${encodeURIComponent(id)}` : ''}`, { method, headers: { 'Content-Type': 'application/json' }, body: value ? JSON.stringify({ nome: value.name, email: value.email, perfil: value.profile === 'administrador' ? 'admin' : value.profile, ativo: value.status === 'ativo', ...(value.password ? { senha: value.password } : {}) }) : undefined });
    const u = await r.json(); if (!r.ok) throw new Error(u.erro || 'Não foi possível salvar.');
    return { id: u.id, name: u.nome, email: u.email, profile: u.perfil === 'admin' ? 'administrador' : u.perfil, status: u.ativo ? 'ativo' : 'inativo', createdAt: u.createdAt, lastAccess: null };
  }
  const addUser = useCallback((value: UserInput): LocalUser => {
    const stamp = Date.now();
    const user: LocalUser = { ...value, id: `usr-local-${stamp}-${Math.round(Math.random() * 1e4)}`, createdAt: new Date(stamp).toISOString(), lastAccess: null, local: true };
    dispatch({ type: "add", user });
    return user;
  }, []);
  const updateUser = useCallback((id: string, value: UserInput) => dispatch({ type: "update", id, value }), []);
  const removeUser = useCallback((id: string) => dispatch({ type: "remove", id }), []);
  const ctx = live ? { users,
    addUser: async (value: UserInput) => { const u = await save('POST', undefined, value); dispatch({ type: 'add', user: u }); return u; },
    updateUser: async (id: string, value: UserInput) => { const u = await save('PATCH', id, value); dispatch({ type: 'update', id, value: u, persisted: true }); },
    removeUser: async (id: string) => { const u = await save('DELETE', id); dispatch({ type: 'update', id, value: u, persisted: true }); },
  } : { users, addUser, updateUser, removeUser };
  return <UsersContext.Provider value={ctx}>{children}</UsersContext.Provider>;
}

export function useUsers(): Ctx {
  const c = useContext(UsersContext);
  if (!c) throw new Error("useUsers deve ser usado dentro de UsersProvider.");
  return c;
}
