import type { Profile } from "@/lib/profile";

/** Atalhos visuais por painel. Preenchem o campo de mensagem; NÃO geram resposta automática. */
export const SUGGESTIONS: Record<Profile, readonly string[]> = {
  produtor: [
    "Como interpretar as condições climáticas?",
    "Quais indicadores devo acompanhar?",
    "Como funciona a janela de colheita?",
    "Como interpretar os alertas?",
  ],
  analista: [
    "Como analisar o histórico climático?",
    "Quais indicadores apresentam anomalias?",
    "Como comparar culturas?",
    "Como interpretar a qualidade dos dados?",
  ],
  admin: [
    "Como acompanhar os dispositivos?",
    "Como interpretar os relatórios?",
    "Como funciona a gestão demonstrativa de usuários?",
    "Onde consultar os perfis?",
  ],
};
