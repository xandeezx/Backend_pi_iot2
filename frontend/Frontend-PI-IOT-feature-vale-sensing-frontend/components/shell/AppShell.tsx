"use client";
import type { ReactNode } from "react";
import { usePathname } from "next/navigation";
import { AssistantWidget } from "@/components/assistant/AssistantWidget";
import { MobileNav } from "./MobileNav";
import { Sidebar } from "./Sidebar";

/** Rotas sem menu: a tela de entrada ocupa a janela inteira nos modos API e mock. */
const BARE_ROUTES = ["/login"];

export function AppShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  if (BARE_ROUTES.includes(pathname)) return <main id="conteudo" className="vs-bare">{children}</main>;
  return (
    <div className="vs-shell">
      <a href="#conteudo" className="vs-skip">Pular para o conteúdo</a>
      <Sidebar />
      <main id="conteudo" className="vs-main">{children}</main>
      <MobileNav />
      <AssistantWidget />
    </div>
  );
}
