# Assistente virtual — estado atual e ponto de integração

**O assistente virtual NÃO está integrado a nenhuma IA.** A interface existe e está pronta para receber a integração, mas hoje ela só informa, com clareza, que o assistente está em preparação. Nenhuma resposta é inventada e nenhuma requisição é feita.

Mensagem exibida ao usuário (constante `UNAVAILABLE_MESSAGE`):
> O assistente virtual está em preparação. A integração com inteligência artificial será disponibilizada em uma próxima etapa.

## O que a interface faz hoje
- Botão flutuante em todas as telas com menu (painéis, telas de operação, configurações e perfil). **Não aparece em `/login`.**
- Janela de conversa flutuante e **não modal** no desktop (não desloca o dashboard). No mobile (até 767 px) é uma folha ancorada na base, **modal**: fundo escurecido, `aria-modal`, foco preso, campo de mensagem sempre visível e respeito à área segura. Cada página reserva espaço no fim para o botão flutuante não cobrir conteúdo.
- Estados: vazio (sem mensagens), campo vazio (aviso ao enviar), mensagem enviada ("Enviada · sem resposta, o assistente está em preparação") e indisponibilidade (faixa permanente no topo + aviso do sistema após cada envio).
- Quem fala é sempre identificado: **Você** ou **Aviso do sistema**. Nenhuma fala é atribuída ao "Assistente Vale Sensing" enquanto não houver IA.
- Sugestões contextuais por painel. São **atalhos**: preenchem o campo, não enviam e não geram resposta.
- Histórico só em memória: recarregar a página limpa a conversa. Nada é salvo.

## Organização (`components/assistant/`)
| Arquivo | Responsabilidade |
|---|---|
| `AssistantProvider.tsx` | Estado da conversa (aberto, mensagens, rascunho) e chamada ao adaptador |
| `AssistantWidget.tsx` | Composição: botão + janela, Escape, foco |
| `AssistantFab.tsx` | Botão flutuante |
| `AssistantHeader.tsx` | Cabeçalho: nome, selo "Em preparação", fechar |
| `AssistantStatus.tsx` | Faixa de indisponibilidade |
| `MessageList.tsx` / `MessageBubble.tsx` | Histórico (região `log`) e mensagem individual |
| `MessageInput.tsx` | Campo de digitação e botão de envio |
| `Suggestions.tsx` | Sugestões do painel atual |

Contratos e dados em `lib/assistant/`: `types.ts` (tipos e `AssistantAdapter`), `adapter.ts` (adaptador atual e `getAssistantAdapter()`), `suggestions.ts` (sugestões por perfil). Estilos em `styles/assistant.css`.

## Como integrar uma IA no futuro (sem reconstruir a interface)
1. Implemente `AssistantAdapter` (`lib/assistant/types.ts`):
   ```ts
   interface AssistantAdapter {
     readonly availability: "unavailable" | "available";
     send(request: { text: string; context: { profile: Profile; pathname: string } }):
       Promise<{ kind: "unavailable" | "answer"; text: string }>;
   }
   ```
2. Troque o retorno de `getAssistantAdapter()` em `lib/assistant/adapter.ts`. **É o único ponto a alterar.** (Os testes também injetam um adaptador pela propriedade `adapter` do `AssistantProvider`.)
3. Quando o adaptador devolve `kind: "answer"`, a interface já mostra a fala como **Assistente Vale Sensing**.
4. Itens que a interface ainda NÃO trata e que a integração exigirá: indicador de "digitando", resposta em streaming, erro de rede e nova tentativa, limite de taxa, formatação (Markdown) da resposta.

Este repositório **não contém** cliente HTTP, endpoint, chave, URL de serviço nem rota de API para o assistente.

## Dependências externas (não são do frontend)
- Aprovação específica do professor para incluir o assistente (decisão P1).
- Provedor e modelo de IA e quais dados podem sair para ele (P11).
- Política de dados demonstrativos (recusar ou ressalvar) e meta de latência (P14).
- Conhecimento agrícola e consultas aos dados (equipes de IA e Data Science).
- Backend/BFF para guardar segredos e intermediar a chamada (P6). Segredos nunca devem usar `NEXT_PUBLIC_*`.
