import { notFound } from "next/navigation";
import { DeviceDetailView } from "@/components/views/DeviceDetailView";
import { DEVICES } from "@/lib/mock";

export function generateStaticParams() { return DEVICES.map((d) => ({ id: d.id })); }
export async function generateMetadata({ params }: { params: Promise<{ id: string }> }) { return { title: `Dispositivo ${(await params).id}` }; }
export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const device = DEVICES.find((d) => d.id === id);
  if (!device) notFound();
  return <DeviceDetailView device={device} />;
}
