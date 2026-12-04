"use client";
import { PanelRouteError } from "@/components/status/PanelRouteError";

/** error.tsx do Produtor: falha total da tela. */
export function RouteError({ title, subtitle, reset }: { title: string; subtitle: string; reset: () => void }) {
  return <PanelRouteError title={title} subtitle={subtitle} reset={reset} innerClass="vs-pd" />;
}
