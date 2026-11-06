import { PageHeader } from "@/components/shell/PageHeader";
import { StateView } from "@/components/status/StateView";

/** loading.tsx do painel: esqueleto com a geometria final (sem spinner de tela cheia). */
export function RouteLoading({ title, subtitle }: { title: string; subtitle: string }) {
  return (
    <>
      <PageHeader title={title} subtitle={subtitle} />
      <div className="vs-page">
        <div className="vs-pd" aria-busy="true">
          <p className="vs-pd-help" role="status">Carregando informações...</p>
          <StateView kind="loading" height={72} />
          <StateView kind="loading" height={160} />
          <StateView kind="loading" height={240} />
        </div>
      </div>
    </>
  );
}
