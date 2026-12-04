import { cx } from "@/lib/cx";
import type { ChatMessage, MessageAuthor } from "@/lib/assistant/types";
import { MessageText } from './MessageText';

const AUTHOR: Record<MessageAuthor, string> = { user: "Você", assistant: "Assistente Vale Sensing", system: "Aviso do sistema" };
const fmtTime = (iso: string) => new Date(iso).toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" });

/** Mensagem individual, com autor, horário e (para o usuário) o estado "enviada". */
export function MessageBubble({ message }: { message: ChatMessage }) {
  const mine = message.author === "user";
  return (
    <li className={cx("vs-as__msg", `is-${message.author}`)}>
      <p className="vs-as__meta">
        <span className="vs-as__author">{AUTHOR[message.author]}</span>
        <time dateTime={message.sentAt}>{fmtTime(message.sentAt)}</time>
      </p>
      <p className="vs-as__bubble">{message.author === 'assistant' ? <MessageText text={message.text} /> : message.text}</p>
      {mine && <p className="vs-as__sent"><span aria-hidden="true">✓ </span>{message.delivery === 'answered' ? 'Enviada · respondida' : message.delivery === 'pending' ? 'Enviada · aguardando resposta' : message.delivery === 'unavailable' ? 'Enviada · resposta indisponível' : 'Enviada'}</p>}
    </li>
  );
}
