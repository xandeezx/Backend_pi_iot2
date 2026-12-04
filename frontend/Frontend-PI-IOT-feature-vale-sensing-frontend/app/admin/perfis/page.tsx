import { PageHeader } from "@/components/shell/PageHeader";
import { ProfilesView } from "@/components/panels/admin/ProfilesView";
import { EnvelopeGate } from "@/components/panels/admin/states";
import { contextFromSearchParams, getProfiles } from "@/lib/data";

export const metadata = { title: "Perfis" };

export default async function Page({ searchParams }: { searchParams: Promise<{ state?: string }> }) {
  const env = await getProfiles(contextFromSearchParams(await searchParams));
  return (
    <>
      <PageHeader title="Perfis" subtitle={process.env.NEXT_PUBLIC_DATA_SOURCE === 'api' ? 'Papéis e permissões verificadas no servidor' : 'O que cada perfil vê · descrição, não controle de acesso'} />
      <div className="vs-page vs-adm">
        <EnvelopeGate env={env} retryHref="/admin/perfis" emptyMessage="Nenhum perfil descrito." isEmpty={(p) => p.length === 0}>
          {(p) => <ProfilesView profiles={p} />}
        </EnvelopeGate>
      </div>
    </>
  );
}
