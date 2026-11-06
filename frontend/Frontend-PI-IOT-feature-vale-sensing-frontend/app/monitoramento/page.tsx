import { MonitorView } from "@/components/views/MonitorView";
export const metadata = { title: "Monitoramento" };
export default async function Page({ searchParams }: { searchParams: Promise<{ device?: string }> }) {
  const { device } = await searchParams;
  return <MonitorView initial={device} />;
}
