"use client";
import { RouteError } from "@/components/panels/analista/RouteError";

export default function Error({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return <RouteError heading="Visão geral" error={error} reset={reset} title="a Visão geral" />;
}
