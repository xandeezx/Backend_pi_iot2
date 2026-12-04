"use client";
import { RouteError } from "@/components/panels/produtor/RouteError";

export default function Error({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return <RouteError title="Colheita" subtitle="Condições dos próximos dias · demonstração" reset={reset} />;
}
