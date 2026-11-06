import Link from "next/link";
import type { ProfileId, ProfileInfo } from "@/lib/data";
import { SectionHeader } from "@/components/ui/SectionHeader";

const SCREENS: Record<ProfileId, { who: string; sees: { href: string; label: string }[]; not: string }> = {
  produtor: {
    who: "Quem cuida da lavoura e quer saber se precisa agir hoje.",
    sees: [{ href: "/produtor", label: "Início" }, { href: "/produtor/clima", label: "Clima" }, { href: "/produtor/colheita", label: "Colheita" }, { href: "/produtor/alertas", label: "Avisos" }],
    not: "Não vê a gestão de usuários, de dispositivos nem os relatórios do Administrador.",
  },
  analista: {
    who: "Quem compara períodos e culturas e avalia a confiança nos dados.",
    sees: [{ href: "/analista", label: "Visão geral" }, { href: "/analista/historico", label: "Histórico" }, { href: "/analista/culturas", label: "Manga × Uva" }, { href: "/analista/mercado", label: "Mercado e logística" }, { href: "/analista/qualidade", label: "Qualidade dos dados" }],
    not: "Não vê a gestão de usuários nem de dispositivos.",
  },
  administrador: {
    who: "Quem cuida da rede de dispositivos e do cadastro de usuários.",
    sees: [{ href: "/admin", label: "Painel" }, { href: "/admin/dispositivos", label: "Dispositivos" }, { href: "/admin/usuarios", label: "Usuários" }, { href: "/admin/perfis", label: "Perfis" }, { href: "/admin/relatorios", label: "Relatórios" }],
    not: "Não altera dispositivos reais nem concede acessos: não há controle de acesso nesta fase.",
  },
};

export function ProfilesView({ profiles }: { profiles: ProfileInfo[] }) {
  const live = process.env.NEXT_PUBLIC_DATA_SOURCE === 'api';
  return (
    <>
      <p className="vs-adm-callout" role="note">{live ? 'Login e permissões são verificados no Express. Esta tela descreve os papéis; não permite editar suas regras. O isolamento entre propriedades ainda não está implementado.' : <>Esta tela só <strong>descreve</strong> o que cada perfil vê. Não define nem bloqueia acessos. Controle de acesso real depende de autenticação e do servidor, que ainda não existem.</>}</p>
      {profiles.map((p) => {
        const s = SCREENS[p.id];
        return (
          <section key={p.id} className="vs-adm-band" aria-labelledby={`perfil-${p.id}`}>
            <SectionHeader id={`perfil-${p.id}`} title={p.label} demo />
            <p>{p.description}</p>
            <h3 className="vs-adm-h3">Para quem é</h3>
            <p>{s.who}</p>
            <h3 className="vs-adm-h3">O que vê (telas)</h3>
            <ul className="vs-adm-list">{s.sees.map((x) => <li key={x.href}><Link href={x.href} className="vs-link-md">{x.label}</Link></li>)}</ul>
            <h3 className="vs-adm-h3">{live ? 'Limites deste papel' : 'O que não faz na demonstração'}</h3>
            <p>{live ? (p.id === 'administrador' ? 'Gerencia contas e cadastros autorizados. Não altera regras de RBAC por esta tela e não reinicia hardware.' : p.id === 'analista' ? 'Não gerencia usuários ou dispositivos e não executa ações sobre alertas.' : 'Não acessa a administração ou os painéis analíticos; pode consultar seus painéis e agir sobre alertas autorizados.') : s.not}</p>
            <p className="vs-adm-note">{p.note}</p>
          </section>
        );
      })}
    </>
  );
}
