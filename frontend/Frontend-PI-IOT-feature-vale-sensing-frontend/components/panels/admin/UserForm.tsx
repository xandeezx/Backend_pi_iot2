"use client";
import { useState, type FormEvent, type KeyboardEvent } from "react";
import { PROFILE_IDS, USER_STATUSES, validateUserInput, type UserInput, type UserInputErrors } from "@/lib/data";
import { Button } from "@/components/ui/Button";
import { DemoTag } from "@/components/ui/DemoTag";
import { FormActions } from "@/components/ui/FormActions";
import { SelectField } from "@/components/ui/SelectField";
import { TextField } from "@/components/ui/TextField";
import { PROFILE_LABEL, STATUS_LABEL } from "./format";

const EMPTY: UserInput = { name: "", email: "", profile: "produtor", status: "ativo" };
const FIELD_LABEL: Record<keyof UserInput, string> = { name: "Nome completo", email: "E-mail", profile: "Perfil", status: "Situação da conta", password: 'Senha' };

/** Formulário DEMONSTRATIVO de usuário: valida com validateUserInput; não envia nada a servidor. */
export function UserForm({ initial, mode, existingEmails, onSubmit, onCancel }: {
  initial?: UserInput; mode: "create" | "edit"; existingEmails: string[]; onSubmit: (v: UserInput) => void | Promise<void>; onCancel: () => void;
}) {
  const [values, setValues] = useState<UserInput>(initial ?? EMPTY);
  const [errors, setErrors] = useState<UserInputErrors>({});
  const [summary, setSummary] = useState<string | null>(null);
  const live = process.env.NEXT_PUBLIC_DATA_SOURCE === 'api';
  const [password, setPassword] = useState('');
  const [pending, setPending] = useState(false);
  const set = <K extends keyof UserInput>(k: K, v: UserInput[K]) => setValues((s) => ({ ...s, [k]: v }));

  const run = (v: UserInput): { errors: UserInputErrors; value?: UserInput } => {
    const r = validateUserInput(v);
    if (!r.valid) return { errors: r.errors };
    if (existingEmails.includes(r.value.email)) return { errors: { email: "Este e-mail já está na lista." } };
    return { errors: {}, value: r.value };
  };
  const blur = (k: keyof UserInput) => setErrors((e) => { const n = { ...e }; const r = run(values).errors[k]; if (r) n[k] = r; else delete n[k]; return n; });

  const submit = async (ev: FormEvent) => {
    ev.preventDefault();
    const r = run(values);
    const keys = Object.keys(r.errors) as (keyof UserInput)[];
    setErrors(r.errors);
    if (!r.value) { setSummary(`Corrija ${keys.length} ${keys.length === 1 ? "campo" : "campos"} para continuar: ${keys.map((k) => FIELD_LABEL[k]).join(", ")}.`); return; }
    setSummary(null);
    if (live && mode === 'create' && password.length < 8) { setSummary('Informe uma senha de pelo menos 8 caracteres.'); return; }
    setPending(true);
    try { await onSubmit({ ...r.value, ...(live && password ? { password } : {}) }); }
    catch (e) { setSummary(e instanceof Error ? e.message : 'Falha ao salvar.'); }
    finally { setPending(false); }
  };
  const esc = (ev: KeyboardEvent) => { if (ev.key === "Escape") { ev.stopPropagation(); onCancel(); } };

  return (
    <form className="vs-adm-form" onSubmit={submit} onKeyDown={esc} noValidate aria-labelledby="adm-form-title">
      <div className="vs-adm-form__head">
        <h2 id="adm-form-title" className="vs-sh__h">{live ? (mode === 'create' ? 'Novo usuário' : 'Editar usuário') : mode === "create" ? "Novo usuário (demonstração)" : "Editar usuário (demonstração)"}</h2>
        {!live && <DemoTag />}
      </div>
      <p className="vs-adm-note">{live ? 'Alterações são persistidas no backend. Remover desativa a conta e mantém o histórico.' : 'Este cadastro é uma demonstração. O usuário aparece só na lista abaixo e não é salvo: ao recarregar a página, desaparece. Não há campo de senha.'}</p>
      {summary && <p role="alert" className="vs-adm-summary">{summary}</p>}
      <div className="vs-adm-form__grid">
        {live && <TextField label="Senha" name="password" type="password" value={password} onChange={setPassword} autoComplete="new-password" required={mode === 'create'} hint={mode === 'edit' ? 'Deixe vazio para manter a senha atual.' : 'Mínimo de 8 caracteres.'} />}
        <TextField label="Nome completo" name="name" value={values.name} onChange={(v) => set("name", v)} onBlur={() => blur("name")} error={errors.name} required autoComplete="off" autoFocus />
        <TextField label="E-mail" name="email" type="email" value={values.email} onChange={(v) => set("email", v)} onBlur={() => blur("email")} error={errors.email} required autoComplete="off"
          hint={live ? 'Informe o e-mail de acesso da conta. Para a apresentação, use uma conta local de teste.' : 'Use um e-mail fictício, como nome@exemplo.invalid. Não digite dados reais.'} />
        <SelectField label="Perfil" name="profile" value={values.profile} onChange={(v) => set("profile", v as UserInput["profile"])} error={errors.profile} required
          options={PROFILE_IDS.map((p) => ({ value: p, label: PROFILE_LABEL[p] }))} />
        <SelectField label="Situação da conta" name="status" value={values.status} onChange={(v) => set("status", v as UserInput["status"])} error={errors.status} required
          options={USER_STATUSES.filter(s => !live || s !== 'pendente').map((s) => ({ value: s, label: STATUS_LABEL[s] }))} />
      </div>
      <FormActions>
        <Button variant="secondary" onClick={onCancel}>Cancelar</Button>
        <Button type="submit" disabled={pending} variant="primary">{live ? (pending ? 'Salvando…' : 'Salvar') : mode === "create" ? "Adicionar à lista (demonstração)" : "Salvar alterações (demonstração)"}</Button>
      </FormActions>
    </form>
  );
}
