import type { Profile } from "@/lib/profile";

/** `assistant` está reservado para a futura integração; hoje só existem `user` e `system`. */
export type MessageAuthor = "user" | "assistant" | "system";

export interface ChatMessage {
  id: string;
  author: MessageAuthor;
  text: string;
  /** ISO 8601, gerado no navegador no momento do envio. */
  sentAt: string;
  delivery?: 'pending' | 'answered' | 'unavailable';
}

export interface AssistantContext {
  profile: Profile;
  pathname: string;
}
export interface AssistantRequest {
  text: string;
  context: AssistantContext;
}

/**
 * `unavailable`: o assistente não está disponível (estado atual).
 * `answer`: resposta real de um serviço de IA. Só um adaptador real futuro deve devolvê-la.
 */
export type AssistantReply = { kind: "unavailable"; text: string } | { kind: "answer"; text: string };

/** PONTO DE INTEGRAÇÃO: um serviço de IA futuro implementa esta interface. Ver docs/ASSISTANT_INTEGRATION.md. */
export interface AssistantAdapter {
  readonly availability: "unavailable" | "available";
  send(request: AssistantRequest): Promise<AssistantReply>;
}
