"use client";
import { useEffect, useId, useRef } from "react";
import { useFocusTrap } from "@/lib/useFocusTrap";
import { useMediaQuery } from "@/lib/useMediaQuery";
import { useAssistant } from "./AssistantProvider";
import { AssistantFab } from "./AssistantFab";
import { AssistantHeader } from "./AssistantHeader";
import { AssistantStatus } from "./AssistantStatus";
import { MessageInput } from "./MessageInput";
import { MessageList } from "./MessageList";
import { Suggestions } from "./Suggestions";

/**
 * Botão flutuante + janela de conversa do assistente virtual (EM PREPARAÇÃO: sem IA, sem respostas).
 * Painel flutuante não modal: não desloca o dashboard. Escape e o botão fecham e devolvem o foco ao botão flutuante.
 */
export function AssistantWidget() {
  const { open, setOpen, messages } = useAssistant();
  const panelId = useId();
  const titleId = useId();
  const fab = useRef<HTMLButtonElement>(null);
  const panel = useRef<HTMLElement>(null);
  // No mobile a janela é uma folha com fundo escurecido: vira modal (foco preso, aria-modal). No desktop segue não modal.
  const sheet = useMediaQuery("(max-width: 767px)");
  useFocusTrap(panel, open && sheet);
  const input = useRef<HTMLInputElement>(null);

  const wasOpen = useRef(false);

  useEffect(() => {
    if (!open) return;
    input.current?.focus();
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") setOpen(false); };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open, setOpen]);

  // Ao fechar, devolve o foco ao botão flutuante DEPOIS que ele voltou a aparecer (no mobile fica oculto enquanto aberto).
  useEffect(() => {
    if (wasOpen.current && !open) fab.current?.focus();
    wasOpen.current = open;
  }, [open]);

  const close = () => setOpen(false);

  return (
    <div className="vs-as">
      {open && (
        <>
          <div className="vs-as__scrim" onClick={close} aria-hidden="true" />
          <section ref={panel} id={panelId} role="dialog" aria-modal={sheet || undefined} aria-labelledby={titleId} className="vs-as__panel">
            <AssistantHeader titleId={titleId} onClose={close} />
            <AssistantStatus />
            <MessageList messages={messages} />
            <Suggestions onPick={() => input.current?.focus()} />
            <MessageInput ref={input} />
          </section>
        </>
      )}
      <AssistantFab ref={fab} open={open} controls={panelId} onClick={() => setOpen(!open)} />
    </div>
  );
}
