# Central de notificações — demonstrativa

**Não existem notificações reais.** Não há monitoramento em segundo plano, serviço de envio, notificações do navegador nem alertas de verdade. Todo o conteúdo é fixo na interface e identificado como demonstrativo.

## O que a interface faz
- Sino no cabeçalho (desktop e mobile), com selo de não lidas e nome acessível que informa a contagem.
- Painel com título, selo "Demonstração", filtros ("Todas", "Não lidas" e uma categoria por tipo), lista, "Marcar como lida", "Marcar todas como lidas", "Ver tela" (leva à tela relacionada e marca como lida), estado vazio e aviso de que nada é monitorado em segundo plano.
- "Reiniciar demonstração" volta as notificações do perfil atual para não lidas, para repetir a demonstração.
- Fecha com Escape (devolvendo o foco ao sino) e por clique fora. Não abre sozinho.
- O conteúdo muda com o perfil (3 notificações por perfil, definidas em `lib/notifications.ts`).
- O horário é texto fixo de demonstração ("há 12 min", "ontem"), não um relógio.

## Persistência
Só local: os ids lidos ficam em `localStorage` (`vs-notif-read`), neste navegador, com a mesma abordagem do perfil (`useSyncExternalStore`). Não há banco de dados nem serviço. Se o `localStorage` estiver indisponível, vale até recarregar.

## Organização
| Arquivo | Responsabilidade |
|---|---|
| `lib/notifications.ts` | Tipos, dados demonstrativos por perfil, textos de aviso |
| `components/providers/NotificationsProvider.tsx` | Estado (lidas), contagem e ações |
| `components/notifications/NotificationBell.tsx` | Botão do sino e popover (Escape, clique fora, foco) |
| `components/notifications/NotificationPanel.tsx` | Conteúdo: filtros, lista e ações |

O sino é montado em `components/shell/PageHeader.tsx` (desktop e mobile). Estilos em `styles/assistant.css`.

## Limitações
- As notificações não refletem os dados das telas nem os alertas existentes (`AlertsProvider` é outro mecanismo, de alertas de operação).
- Sem agrupamento por data, sem paginação, sem preferências de canal.
- Para ligar a um serviço real no futuro, `NotificationsProvider` deve passar a receber a lista de uma fonte de dados (contrato a definir com o backend); a interface permanece.
