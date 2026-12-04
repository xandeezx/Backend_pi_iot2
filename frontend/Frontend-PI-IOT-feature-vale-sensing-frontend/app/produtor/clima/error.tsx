"use client";
import { RouteError } from "@/components/panels/produtor/RouteError";

export default function Error({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return <RouteError title="Clima" subtitle="Temperatura, umidade e luz" reset={reset} />;
}
