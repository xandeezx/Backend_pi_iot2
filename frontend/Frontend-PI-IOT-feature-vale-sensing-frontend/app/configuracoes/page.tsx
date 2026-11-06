import type { Metadata } from "next";
import { PageHeader } from "@/components/shell/PageHeader";
import { SettingsPanel } from "@/components/panels/conta/SettingsPanel";

export const metadata: Metadata = { title: "Configurações" };

export default function Page() {
  return (
    <>
      <PageHeader title="Configurações" subtitle={process.env.NEXT_PUBLIC_DATA_SOURCE === 'api' ? 'Aparência local e informações do sistema' : 'Preferências desta demonstração'} />
      <SettingsPanel />
    </>
  );
}
