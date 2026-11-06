"use client";
import { RouteError } from "@/components/panels/analista/RouteError";

export default function Error({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return <RouteError heading="Mercado e logística" error={error} reset={reset} title="Mercado e logística" />;
}
