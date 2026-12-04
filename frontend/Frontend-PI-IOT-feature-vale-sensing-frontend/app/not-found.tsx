import Link from "next/link";
import { PageHeader } from "@/components/shell/PageHeader";

export default function NotFound() {
  return (
    <>
      <PageHeader title="Página não encontrada" subtitle="O endereço informado não existe neste sistema." />
      <div className="vs-page" style={{ padding: 36 }}><Link href="/" className="vs-link-md">← Voltar para a Visão Geral</Link></div>
    </>
  );
}
