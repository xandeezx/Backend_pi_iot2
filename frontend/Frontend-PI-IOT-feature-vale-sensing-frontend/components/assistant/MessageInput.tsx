"use client";
import { forwardRef, useState, type FormEvent } from "react";
import { useAssistant } from "./AssistantProvider";

/** Campo de digitação e botão de envio. Campo vazio mostra um aviso em vez de enviar. */
export const MessageInput = forwardRef<HTMLInputElement>(function MessageInput(_p, inputRef) {
  const { draft, setDraft, send } = useAssistant();
  const [empty, setEmpty] = useState(false);
  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (!draft.trim()) { setEmpty(true); return; }
    setEmpty(false);
    await send(draft);
  };
  return (
    <form className="vs-as__form" onSubmit={submit} noValidate>
      <div className="vs-as__row">
        <label htmlFor="vs-as-input" className="vs-sr">Mensagem para o assistente</label>
        <input
          ref={inputRef}
          id="vs-as-input"
          className="vs-as__input"
          type="text"
          autoComplete="off"
          placeholder="Digite sua mensagem…"
          maxLength={500}
          value={draft}
          aria-invalid={empty || undefined}
          aria-describedby={empty ? "vs-as-empty" : undefined}
          onChange={(e) => { setDraft(e.target.value); if (empty) setEmpty(false); }}
        />
        <button type="submit" className="vs-as__send" aria-label="Enviar mensagem">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M4 12l16-8-6 16-3-7-7-1z" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" /></svg>
        </button>
      </div>
      {empty && <p id="vs-as-empty" className="vs-as__hint" role="alert">Digite uma mensagem para enviar.</p>}
    </form>
  );
});
