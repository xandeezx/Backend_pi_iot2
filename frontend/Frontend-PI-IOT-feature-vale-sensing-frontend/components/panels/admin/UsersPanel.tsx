"use client";
import { useMemo, useRef, useState } from "react";
import { PROFILE_IDS, type ProfileId, type UserInput } from "@/lib/data";
import { Button } from "@/components/ui/Button";
import { DataTable, type DataColumn } from "@/components/data/DataTable";
import { FilterChip } from "@/components/ui/FilterChip";
import { Pill } from "@/components/ui/Pill";
import { SearchField } from "@/components/ui/SearchField";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { StateView } from "@/components/status/StateView";
import { PROFILE_LABEL, STATUS_LABEL, fmtDate } from "./format";
import { RemoveUserDialog } from "./RemoveUserDialog";
import { UserForm } from "./UserForm";
import { useUsers, type LocalUser } from "./UsersProvider";

const STATUS_TONE = { ativo: "var(--vs-ok)", inativo: "var(--vs-text-3)", pendente: "var(--vs-warn)" } as const;
const STATUS_GLYPH = { ativo: "●", inativo: "○", pendente: "▲" } as const;

type Editing = { kind: "create" } | { kind: "edit"; id: string } | null;

export function UsersPanel() {
  const live = process.env.NEXT_PUBLIC_DATA_SOURCE === 'api';
  const { users, addUser, updateUser, removeUser } = useUsers();
  const [editing, setEditing] = useState<Editing>(null);
  const [removing, setRemoving] = useState<LocalUser | null>(null);
  const [profile, setProfile] = useState<"todos" | ProfileId>("todos");
  const [q, setQ] = useState("");
  const [message, setMessage] = useState("");
  const opener = useRef<HTMLButtonElement | null>(null);

  const close = () => { setEditing(null); opener.current?.focus(); };
  const editedUser = editing?.kind === "edit" ? users.find((u) => u.id === editing.id) : undefined;

  const submit = async (v: UserInput) => {
    if (editing?.kind === "edit") { await updateUser(editing.id, v); setMessage(live ? `${v.name} atualizado no backend.` : `${v.name} atualizado na lista de demonstração. Não foi salvo.`); }
    else { await addUser(v); setMessage(live ? `${v.name} cadastrado no backend.` : `${v.name} adicionado à lista de demonstração. Não foi salvo.`); }
    close();
  };

  const rows = useMemo(() => {
    const t = q.trim().toLowerCase();
    return users.filter((u) => (profile === "todos" || u.profile === profile) && (!t || u.name.toLowerCase().includes(t) || u.email.toLowerCase().includes(t)));
  }, [users, profile, q]);

  const columns: DataColumn<LocalUser>[] = [
    { key: "name", header: "Nome", sortable: true, render: (u) => <>{u.name}{u.local && <> <span className="vs-adm-tag">Novo · não salvo</span></>}{u.edited && !u.local && <> <span className="vs-adm-tag">Editado · não salvo</span></>}</> },
    { key: "email", header: "E-mail", sortable: true },
    { key: "profile", header: "Perfil", sortable: true, sortValue: (u) => PROFILE_LABEL[u.profile], render: (u) => PROFILE_LABEL[u.profile] },
    { key: "status", header: "Situação", sortable: true, sortValue: (u) => STATUS_LABEL[u.status],
      render: (u) => <Pill tone={STATUS_TONE[u.status]}><span aria-hidden="true">{STATUS_GLYPH[u.status]}&nbsp;</span>{STATUS_LABEL[u.status]}</Pill> },
    { key: "createdAt", header: "Criado em", sortable: true, render: (u) => fmtDate(u.createdAt) },
    { key: "actions", header: "Ações", mobileLabel: "Ações", render: (u) => (
      <span className="vs-adm-actions">
        <Button variant="secondary" aria-label={`Editar ${u.name}`} onClick={(e) => { opener.current = e.currentTarget; setRemoving(null); setEditing({ kind: "edit", id: u.id }); }}>Editar</Button>
        <Button variant="secondary" aria-label={`Remover ${u.name}`} onClick={(e) => { opener.current = e.currentTarget; setEditing(null); setRemoving(u); }}>Remover</Button>
      </span>) },
  ];

  return (
    <section className="vs-adm-band" aria-labelledby="adm-usuarios">
      <SectionHeader id="adm-usuarios" title={live ? 'Usuários' : 'Usuários de demonstração'} subtitle={live ? 'Contas cadastradas no backend. Remover desativa a conta.' : 'Nomes e e-mails fictícios. Nada é salvo e não há controle de acesso real.'} demo={!live}
        actions={<Button id="adm-new-user" variant="primary" onClick={(e) => { opener.current = e.currentTarget; setRemoving(null); setEditing({ kind: "create" }); }}>{live ? 'Novo usuário' : 'Novo usuário (demonstração)'}</Button>} />
      <p className="vs-sr" role="status" aria-live="polite">{message}</p>
      {message && <p className="vs-adm-note" aria-hidden="true">{message}</p>}

      {editing && (editing.kind === "create" || editedUser) && (
        <UserForm key={editing.kind === "edit" ? editing.id : "novo"} mode={editing.kind} initial={editedUser && { name: editedUser.name, email: editedUser.email, profile: editedUser.profile, status: editedUser.status }}
          existingEmails={users.filter((u) => u.id !== editedUser?.id).map((u) => u.email.toLowerCase())} onSubmit={submit} onCancel={close} />
      )}

      {removing && (
        <RemoveUserDialog
          name={removing.name}
          onCancel={() => { setRemoving(null); opener.current?.focus(); }}
          onConfirm={async () => {
            try { await removeUser(removing.id); }
            catch (e) { setMessage(e instanceof Error ? e.message : 'Falha ao desativar.'); return; }
            setMessage(live ? `${removing.name} desativado no backend.` : `${removing.name} removido da lista de demonstração.`);
            setRemoving(null);
            // O botão da linha removida sai da tela: o foco vai para um ponto estável da página.
            requestAnimationFrame(() => document.getElementById("adm-new-user")?.focus());
          }}
        />
      )}

      <div className="vs-adm-filters" role="group" aria-label="Filtrar por perfil">
        <FilterChip active={profile === "todos"} onClick={() => setProfile("todos")}>Todos</FilterChip>
        {PROFILE_IDS.map((p) => <FilterChip key={p} active={profile === p} onClick={() => setProfile(p)}>{PROFILE_LABEL[p]}</FilterChip>)}
        <SearchField value={q} onChange={setQ} label="Buscar usuários" placeholder="Buscar por nome ou e-mail…" />
      </div>
      {users.length === 0
        ? <StateView kind="empty" message={live ? 'Nenhum usuário cadastrado. Use “Novo usuário” para criar uma conta no backend.' : 'A lista está vazia. Use “Novo usuário (demonstração)” para testar o formulário.'} />
        : rows.length === 0
          ? <StateView kind="empty" message="Nenhum usuário com estes filtros."><button type="button" className="vs-btn vs-btn--secondary" onClick={() => { setProfile("todos"); setQ(""); }}>Limpar filtros</button></StateView>
          : <DataTable columns={columns} rows={rows} rowKey={(u) => u.id} caption={live ? 'Usuários cadastrados' : 'Usuários de demonstração'} emptyMessage="Nenhum usuário." pageSize={10} />}
    </section>
  );
}
