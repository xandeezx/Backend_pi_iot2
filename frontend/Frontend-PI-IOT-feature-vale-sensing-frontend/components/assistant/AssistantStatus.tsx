import { UNAVAILABLE_MESSAGE } from "@/lib/assistant/adapter";
import { useAssistant } from "./AssistantProvider";

/** Estado de indisponibilidade: sempre visível enquanto não houver integração com IA. */
export function AssistantStatus() {
  const { availability } = useAssistant();
  return <p className="vs-as__status" role="status">{availability === "available" ? "Assistente informativo conectado à API. A disponibilidade depende do provedor; esta conversa não consulta sensores ou dados privados." : UNAVAILABLE_MESSAGE}</p>;
}
