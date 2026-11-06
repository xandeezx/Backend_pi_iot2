import type { ReactNode } from "react";
import { notFound } from "next/navigation";
import { getAdminDevice } from "@/lib/data";
import { contextFromSearchParams } from "@/lib/data";

/**
 * Valida o id ANTES do limite de Suspense do loading.tsx. Se o `notFound()` só rodasse no page.tsx,
 * o Next já teria enviado o cabeçalho HTTP 200 ao começar a transmitir o esqueleto (soft 404).
 * No layout, a resposta sai com HTTP 404 de verdade. A checagem é só de existência (não depende de `?state=`).
 */
export default async function DeviceLayout({ children, params }: { children: ReactNode; params: Promise<{ id: string }> }) {
  const { id } = await params;
  const env = await getAdminDevice(contextFromSearchParams({}), id);
  if (env.error?.kind === "not-found") notFound();
  return children;
}
