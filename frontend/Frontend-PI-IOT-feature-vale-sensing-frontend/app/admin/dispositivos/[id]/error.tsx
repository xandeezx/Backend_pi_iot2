"use client";
import { AdminError } from "@/components/panels/admin/AdminError";
export default function Error({ reset }: { error: Error; reset: () => void }) { return <AdminError title="Detalhe do dispositivo" reset={reset} />; }
