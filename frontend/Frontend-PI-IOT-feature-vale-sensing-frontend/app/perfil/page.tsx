import type { Metadata } from "next";
import { PageHeader } from "@/components/shell/PageHeader";
import { ProfilePanel, type AccountSummary } from "@/components/panels/conta/ProfilePanel";
import { backendFetch } from '@/lib/backend';
import { isProfile } from '@/lib/profile';

export const metadata: Metadata = { title: "Perfil" };

export default async function Page() {
  const live = process.env.NEXT_PUBLIC_DATA_SOURCE === 'api';
  let account: AccountSummary | null = null;
  if (live) {
    try { const r = await backendFetch('auth/me'); if (r.ok) { const u = await r.json(); if (isProfile(u.perfil)) account = { name: u.nome, email: u.email, profile: u.perfil }; } } catch {}
  }
  return (
    <>
      <PageHeader title="Perfil" subtitle={live ? 'Conta e perfil verificados no servidor' : 'Perfil demonstrativo atual'} />
      <ProfilePanel account={account} />
    </>
  );
}
