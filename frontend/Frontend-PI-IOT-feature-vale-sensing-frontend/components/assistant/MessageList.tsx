"use client";
import { useEffect, useRef } from "react";
import type { ChatMessage } from "@/lib/assistant/types";
import { MessageBubble } from "./MessageBubble";

/** Histórico rolável da conversa (região `log`). Rola até a mensagem mais recente. */
export function MessageList({ messages }: { messages: ChatMessage[] }) {
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => { if (box.current) box.current.scrollTop = box.current.scrollHeight; }, [messages]);
  return (
    <div ref={box} className="vs-as__log" role="log" aria-label="Conversa com o assistente" aria-live="polite" tabIndex={0}>
      {messages.length === 0
        ? <p className="vs-as__empty">Nenhuma mensagem ainda. Escolha uma sugestão ou digite sua pergunta.</p>
        : <ul className="vs-as__msgs">{messages.map((m) => <MessageBubble key={m.id} message={m} />)}</ul>}
    </div>
  );
}
