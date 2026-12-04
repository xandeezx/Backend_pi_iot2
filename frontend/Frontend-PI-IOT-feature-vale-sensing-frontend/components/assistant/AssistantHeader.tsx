"use client";
import { forwardRef } from "react";
import { useAssistant } from "./AssistantProvider";

/** Cabeçalho da conversa: nome, selo "Em preparação" e botão de fechar. */
export const AssistantHeader = forwardRef<HTMLButtonElement, { titleId: string; onClose: () => void }>(function AssistantHeader({ titleId, onClose }, closeRef) {
  const { availability } = useAssistant();
  return (
    <header className="vs-as__head">
      <div className="vs-as__headtext">
        <h2 id={titleId} className="vs-as__title">Assistente Vale Sensing</h2>
        <span className="vs-as__badge">{availability === "available" ? "IA informativa" : "Em preparação"}</span>
      </div>
      <button ref={closeRef} type="button" className="vs-as__close" aria-label="Fechar janela do assistente" onClick={onClose}>
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" stroke="currentColor" strokeWidth="2" strokeLinecap="round" /></svg>
      </button>
    </header>
  );
});
