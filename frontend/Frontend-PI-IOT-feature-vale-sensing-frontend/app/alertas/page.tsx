import { AlertsView } from "@/components/views/AlertsView";
export const metadata = { title: "Alertas" };
export default async function Page({ searchParams }: { searchParams: Promise<{ open?: string }> }) {
  const { open } = await searchParams;
  return <AlertsView open={open} />;
}
