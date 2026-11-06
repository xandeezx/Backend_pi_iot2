import type { AssistantAdapter } from "./types";

export const UNAVAILABLE_MESSAGE =
  "O assistente virtual está desativado neste ambiente. Sua ativação depende da configuração e disponibilidade do provedor de IA.";

export const SEND_ERROR_MESSAGE = "Não foi possível enviar a mensagem agora. Tente novamente em instantes.";

/**
 * Adaptador ATUAL: não existe serviço de IA. Não faz requisição, não inventa resposta e sempre informa a indisponibilidade.
 */
export const preparingAdapter: AssistantAdapter = {
  availability: "unavailable",
  async send() {
    return { kind: "unavailable", text: UNAVAILABLE_MESSAGE };
  },
};

/**
 * ÚNICO ponto a trocar quando houver integração com IA: devolva aqui o adaptador real
 * (que implemente `AssistantAdapter`). A interface não precisa ser alterada.
 */
export const apiAssistantAdapter: AssistantAdapter = {
  availability: "available",
  async send(request) {
    try {
      const response = await fetch("/api/assistant", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(request),
      });
      const body = await response.json();
      if (!response.ok || body.kind !== "answer" || typeof body.text !== "string") {
        return { kind: "unavailable", text: typeof body.text === "string" ? body.text : UNAVAILABLE_MESSAGE };
      }
      return { kind: "answer", text: body.text };
    } catch {
      return { kind: "unavailable", text: SEND_ERROR_MESSAGE };
    }
  },
};

export function getAssistantAdapter(): AssistantAdapter {
  return process.env.NEXT_PUBLIC_ENABLE_AI === "true" ? apiAssistantAdapter : preparingAdapter;
}
