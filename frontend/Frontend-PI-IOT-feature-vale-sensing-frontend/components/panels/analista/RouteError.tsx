"use client";
import { PanelRouteError } from "@/components/status/PanelRouteError";

/** error.tsx do Analista: falha total da página. O erro por bloco é tratado nas próprias páginas. */
export function RouteError({ reset, heading }: { error?: Error & { digest?: string }; reset: () => void; title?: string; heading: string }) {
  return <PanelRouteError title={heading} reset={reset} innerClass="vs-an" />;
}
