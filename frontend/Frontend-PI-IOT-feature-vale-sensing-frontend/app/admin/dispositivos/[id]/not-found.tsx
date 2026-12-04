import Link from "next/link";
import { PageHeader } from "@/components/shell/PageHeader";

export default function NotFound() {
  return (
    <>
      <PageHeader title="Dispositivo não encontrado" subtitle="O identificador informado não existe na rede de demonstração." back={{ href: "/admin/dispositivos", label: "Dispositivos" }} />
      <div className="vs-page vs-adm"><div className="vs-adm-band"><Link href="/admin/dispositivos" className="vs-link-md">← Voltar à lista de dispositivos</Link></div></div>
    </>
  );
}
