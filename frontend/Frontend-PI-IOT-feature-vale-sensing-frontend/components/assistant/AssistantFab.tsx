"use client";
import { forwardRef } from "react";
import { useAssistant } from "./AssistantProvider";

function ChatIcon() {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden="true" focusable="false">
      <path d="M4 5.5A2.5 2.5 0 0 1 6.5 3h11A2.5 2.5 0 0 1 20 5.5v8a2.5 2.5 0 0 1-2.5 2.5H10l-4.2 3.6A.6.6 0 0 1 4.8 19V16A2.5 2.5 0 0 1 4 14V5.5z" fill="currentColor" opacity=".18" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" />
      <path d="M7.5 12.5l2.6-3 2 2 3.4-4.2" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx="15.5" cy="7.3" r="1.3" fill="currentColor" />
    </svg>
  );
}

/** Botão flutuante do assistente virtual (em preparação). */
export const AssistantFab = forwardRef<HTMLButtonElement, { open: boolean; controls: string; onClick: () => void }>(function AssistantFab({ open, controls, onClick }, ref) {
  const { availability } = useAssistant();
  const suffix = availability === "available" ? "IA informativa" : "em preparação";
  return (
    <button
      ref={ref}
      type="button"
      className="vs-as__fab"
      aria-haspopup="dialog"
      aria-expanded={open}
      aria-controls={open ? controls : undefined}
      aria-label={open ? "Fechar assistente virtual" : `Abrir assistente virtual (${suffix})`}
      title={`Assistente virtual (${suffix})`}
      onClick={onClick}
    >
      <ChatIcon />
    </button>
  );
});
