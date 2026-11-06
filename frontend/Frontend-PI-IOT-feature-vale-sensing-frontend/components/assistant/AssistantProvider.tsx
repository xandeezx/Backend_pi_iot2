"use client";
import { createContext, useCallback, useContext, useMemo, useRef, useState, type ReactNode } from "react";
import { usePathname } from "next/navigation";
import { useProfile } from "@/components/providers/ProfileProvider";
import { SEND_ERROR_MESSAGE, getAssistantAdapter } from "@/lib/assistant/adapter";
import type { AssistantAdapter, ChatMessage } from "@/lib/assistant/types";

interface Ctx {
  open: boolean;
  setOpen: (v: boolean) => void;
  messages: ChatMessage[];
  /** Texto do campo de mensagem (as sugestões o preenchem). */
  draft: string;
  setDraft: (v: string) => void;
  availability: AssistantAdapter["availability"];
  /** Envia a mensagem do usuário ao adaptador. Devolve false se o texto estiver vazio. */
  send: (text: string) => Promise<boolean>;
}
const noop = async () => false;
const Ctx = createContext<Ctx>({ open: false, setOpen: () => {}, messages: [], draft: "", setDraft: () => {}, availability: "unavailable", send: noop });
export const useAssistant = () => useContext(Ctx);

/**
 * Estado da conversa (só em memória). A comunicação passa por um `AssistantAdapter`; hoje ele é o adaptador
 * "em preparação", que não acessa rede nem inventa respostas. Para integrar IA, ver docs/ASSISTANT_INTEGRATION.md.
 */
export function AssistantProvider({ children, adapter }: { children: ReactNode; adapter?: AssistantAdapter }) {
  const { profile } = useProfile();
  const pathname = usePathname();
  const impl = adapter ?? getAssistantAdapter();
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [draft, setDraft] = useState("");
  const counter = useRef(0);
  const nextId = () => `m-${++counter.current}`;

  const send = useCallback(async (raw: string) => {
    const text = raw.trim();
    if (!text) return false;
    const requestId = nextId();
    setMessages((m) => [...m, { id: requestId, author: "user", text, sentAt: new Date().toISOString(), delivery: 'pending' }]);
    setDraft("");
    try {
      const reply = await impl.send({ text, context: { profile, pathname } });
      setMessages((m) => [...m.map(message => message.id === requestId ? { ...message, delivery: reply.kind === 'answer' ? 'answered' as const : 'unavailable' as const } : message), { id: nextId(), author: reply.kind === "answer" ? "assistant" : "system", text: reply.text, sentAt: new Date().toISOString() }]);
    } catch {
      // Um adaptador real pode falhar (rede, limite etc.): avisa como mensagem do sistema, nunca como fala do assistente.
      setMessages((m) => [...m.map(message => message.id === requestId ? { ...message, delivery: 'unavailable' as const } : message), { id: nextId(), author: "system", text: SEND_ERROR_MESSAGE, sentAt: new Date().toISOString() }]);
    }
    return true;
  }, [impl, profile, pathname]);

  const value = useMemo(() => ({ open, setOpen, messages, draft, setDraft, availability: impl.availability, send }), [open, messages, draft, impl.availability, send]);
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}
