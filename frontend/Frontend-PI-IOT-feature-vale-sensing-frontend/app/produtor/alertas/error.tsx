"use client";
import { RouteError } from "@/components/panels/produtor/RouteError";

export default function Error({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return <RouteError title="Avisos" subtitle="O que aconteceu e o que observar" reset={reset} />;
}
