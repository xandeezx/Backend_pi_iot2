"use client";
import { RouteError } from "@/components/panels/analista/RouteError";

export default function Error({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return <RouteError heading="Histórico" error={error} reset={reset} title="o Histórico" />;
}
