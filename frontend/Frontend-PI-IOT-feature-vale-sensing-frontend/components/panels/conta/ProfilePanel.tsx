"use client";
import Link from "next/link";
import { useProfile } from "@/components/providers/ProfileProvider";
import { DemoTag } from "@/components/ui/DemoTag";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { PANEL_NAV } from "@/lib/nav";
import { PROFILE_META, PROFILE_NOTICE } from "@/lib/profile";
import { ProfileChoices } from "./ProfileChoices";
import { ProfileSwitcher } from '@/components/shell/ProfileSwitcher';
import type { Profile } from '@/lib/profile';
export interface AccountSummary { name: string; email: string; profile: Profile }

/** Perfil DEMONSTRATIVO atual. Não há conta, e-mail nem dados pessoais. */
export function ProfilePanel({ account }: { account?: AccountSummary | null }) {
  const { preference } = useProfile();
  const meta = PROFILE_META[preference];
  if (process.env.NEXT_PUBLIC_DATA_SOURCE === 'api') {
    if (!account) return <div className="vs-page"><div className="vs-ct"><p className="vs-ct-help">Entre na sua conta para consultar o perfil verificado pelo servidor.</p><Link href="/login" className="vs-link-md">Entrar</Link></div></div>;
    const actual = PROFILE_META[account.profile];
    return <div className="vs-page"><div className="vs-ct">
      <section aria-labelledby="pf-atual" className="vs-ct-card">
        <p className="vs-ct-card__eyebrow">Conta autenticada</p>
        <h2 id="pf-atual" className="vs-ct-card__title">{actual.label}</h2>
        <p className="vs-ct-card__desc">{account.name} · {account.email}</p>
        <p className="vs-ct-help">Perfil verificado no Express. Alterações de papel exigem autorização administrativa.</p>
      </section>
      <section aria-labelledby="pf-ve"><SectionHeader id="pf-ve" title="Meu painel" subtitle={actual.description} />
        <ul className="vs-ct-links">{PANEL_NAV[account.profile].map(n => <li key={n.href}><Link href={n.href} className="vs-link-md">{n.label}</Link></li>)}</ul>
      </section>
      <section aria-labelledby="pf-sair"><SectionHeader id="pf-sair" title="Encerrar sessão" subtitle="Encerra a sessão deste navegador e volta ao login." /><ProfileSwitcher /></section>
    </div></div>;
  }
  return (
    <div className="vs-page">
      <div className="vs-ct">
        <section aria-labelledby="pf-atual" className="vs-ct-card">
          <p className="vs-ct-card__eyebrow">Você está usando</p>
          <h2 id="pf-atual" className="vs-ct-card__title">{meta.label} <DemoTag /></h2>
          <p className="vs-ct-card__desc">{meta.description}</p>
          <p className="vs-ct-help">Usuário de demonstração · sem e-mail, senha ou conta real.</p>
        </section>

        <section aria-labelledby="pf-ve">
          <SectionHeader id="pf-ve" title="O que este perfil mostra" subtitle="Atalhos do painel escolhido." />
          <ul className="vs-ct-links">
            {PANEL_NAV[preference].map((n) => <li key={n.href}><Link href={n.href} className="vs-link-md">{n.label}</Link></li>)}
          </ul>
        </section>

        <section aria-labelledby="pf-trocar">
          <SectionHeader id="pf-trocar" title="Trocar de perfil" subtitle="Escolha como quer ver o sistema nesta demonstração." demo />
          <ProfileChoices label="Trocar de perfil demonstrativo" />
          <p className="vs-ct-help">{PROFILE_NOTICE}</p>
        </section>

        <section aria-labelledby="pf-sair">
          <SectionHeader id="pf-sair" title="Encerrar a demonstração" subtitle="Volta à tela de entrada. Nada é desconectado, porque não há sessão." />
          <p className="vs-ct-help"><Link href="/login" className="vs-link-md">← Voltar à tela de entrada</Link></p>
        </section>
      </div>
    </div>
  );
}
