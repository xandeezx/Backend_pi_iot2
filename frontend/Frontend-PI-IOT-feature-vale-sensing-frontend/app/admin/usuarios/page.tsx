import { PageHeader } from "@/components/shell/PageHeader";
import { EnvelopeGate } from "@/components/panels/admin/states";
import { UsersPanel } from "@/components/panels/admin/UsersPanel";
import { UsersProvider } from "@/components/panels/admin/UsersProvider";
import { contextFromSearchParams, listUsers } from "@/lib/data";

export const metadata = { title: "Usuários" };

export default async function Page({ searchParams }: { searchParams: Promise<{ state?: string }> }) {
  const env = await listUsers(contextFromSearchParams(await searchParams));
  return (
    <>
      <PageHeader title="Usuários" subtitle={process.env.NEXT_PUBLIC_DATA_SOURCE === 'api' ? 'Contas persistidas · acesso restrito ao Administrador' : 'Usuários de demonstração · nada é salvo'} />
      <div className="vs-page vs-adm">
        <EnvelopeGate env={env} retryHref="/admin/usuarios" emptyMessage="">
          {(users) => <UsersProvider initial={users}><UsersPanel /></UsersProvider>}
        </EnvelopeGate>
      </div>
    </>
  );
}
