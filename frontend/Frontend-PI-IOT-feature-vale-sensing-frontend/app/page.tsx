import { OverviewView } from "@/components/views/OverviewView";
// O `template` do layout raiz não vale para a página do próprio segmento raiz: o sufixo vai explícito.
export const metadata = { title: { absolute: "Visão geral · Vale Sensing" } };
export default function Page() { return <OverviewView />; }
