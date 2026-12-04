import Link from "next/link";
import { PageHeader } from "@/components/shell/PageHeader";

export default function NotFound() {
  return (
    <>
      <PageHeader title="Dispositivo não encontrado" subtitle="O identificador informado não existe na rede." />
      <div className="vs-page" style={{ padding: 36 }}><Link href="/dispositivos" className="vs-link-md">← Voltar para Dispositivos</Link></div>
    </>
  );
}
