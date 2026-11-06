# Decisões técnicas

Registro de decisões tomadas, propostas e pendentes. **Decisão pendente = não implementar até haver resposta.**

## Tomadas (verificadas)

| # | Decisão | Motivo |
|---|---|---|
| D1 | O frontend é só interface; ingestão, previsão, auth real, cripto e testes de backend ficam com outras disciplinas | Separação de responsabilidades do Projeto Integrador |
| D2 | Dados demonstrativos devem ser identificados como tais; nenhuma previsão ou valor agronômico é inventado | Evitar que a banca confunda mock com cálculo real |
| D3 | `?state=` só funciona fora de produção ou com `NEXT_PUBLIC_STATE_PREVIEW=1` | Ferramenta de QA, sem motivo para exposição em produção |
| D4 | Números fictícios "24 de 26 / 128 / 7 itens": **revisada** na rodada de itens menores. A rede agora soma (128 = 118 online + 6 atenção + 4 offline; o protótipo trazia 98 online) e o rodapé de Dispositivos diz que a lista é uma amostra de 7. O "24 de 26" é o perímetro, subconjunto da rede | Revisada; reverter exige só `NETWORK` em `lib/mock.ts` |
| D5 | Gráficos continuam em SVG próprio, sem biblioteca | Atende ao que existe; adicionar biblioteca exige necessidade comprovada |

## Recomendadas (validadas pela auditoria, ainda não implementadas)

| # | Recomendação | Origem |
|---|---|---|
| R1 | Rotas por prefixo `/produtor`, `/analista`, `/admin`, shell único e navegação por configuração | Agente 01 |
| R2 | Camada de dados por contratos, com adapter `mock` mantendo os valores atuais | Agentes 01 e 02 |
| R3 | Perfil simulado com banner permanente "perfil simulado, sem autenticação real"; nunca chamar de login ou sessão | Agente 07 |
| R4 | Segredos (Embrapa, ThingSpeak, provedor de IA) apenas no servidor, sem `NEXT_PUBLIC_*`; adicionar `.env*` ao `.gitignore` antes de criar qualquer `.env` | Agentes 01 e 07 |
| R5 | Corrigir `lint` (ESLint CLI) e adotar runner de testes; script `next lint` não existe no Next 16 | Agentes 02, 08, 09 |

## Pendentes — precisam de decisão humana

| # | Pergunta | Quem decide | Impacto |
|---|---|---|---|
| P1 | O assistente de IA **não está no documento oficial de requisitos**. Ele é aceito como funcionalidade extra? | Professor | Fase 4 inteira |
| P2 | O frontend deve representar login, perfis, usuários e relatórios mesmo só como mock? | Professor e equipe de Segurança | RF08, RF11, RF12 |
| P3 | Qual formato terão os dados de previsão, janela, mercado e logística? | Data Science e Cloud | Contratos e Fase 2 |
| P4 | Como se define "safra" no histórico? (hoje são 120 dias arbitrários) | Data Science | RF10 |
| P5 | Quem cria a conta AgroAPI e guarda as chaves? Os domínios da Embrapa serão liberados na rede da sessão? | Equipe | Fase 3 inteira |
| P6 | Existirá backend próprio ou os route handlers do Next serão o BFF? | Cloud | Arquitetura de integrações |
| P7 | Qual o escopo do Analista (todos os clientes ou escopo atribuído) e se o Produtor cadastra dispositivos? | Segurança e professor | Matriz de permissões |
| P8 | As telas atuais de operação ficam sob `/operacao` ou viram parte do Produtor? | UX e equipe | Navegação |
| P9 | Aceitar os tokens de cor do handoff, cujo contraste fica abaixo do critério em alguns pares, ou ajustá-los? **O frontend ajustou os tokens (ver `docs/P9_DESIGN_TOKENS.md`); APROVADO pelo responsável pelo projeto em 2026-11-05.** | Equipe de design | Acessibilidade |
| P10 | O Histórico deve ganhar tooltip de valores e legenda, mesmo o protótipo não os trazendo? | Equipe | RNF06 |
| P11 | Qual provedor e modelo de IA, e quais dados podem sair para ele? | IA, Segurança e professor | Fase 4 |
| P12 | Qual cultura aparece por padrão (manga ou uva) e o filtro de cultura é obrigatório? | Professor e equipe | Painel do Produtor |
| P13 | O Analista edita parâmetros de modelo no frontend ou só visualiza resultados? | Data Science | Tela "Modelos" |
| P14 | Dado demonstrativo no assistente: recusar ou ressalvar? A meta de 3 s (RNF04) vale para o primeiro feedback ou para a resposta completa? | Professor | Assistente |
| P15 | O que o alerta de oportunidade (RF09) deve conter e quais ações o produtor pode registrar? | Data Science e professor | Alertas |

## Fase 0.1 — decisões e pendências

| # | Item | Estado |
|---|---|---|
| D6 | O ESLint usa um redirecionamento que faz só o processo do ESLint carregar o TypeScript 6 (devDependency `typescript6`), porque o `typescript-eslint` ainda não suporta TypeScript 7 (typescript-eslint#10940). Remover quando houver suporte a TypeScript ≥ 7.1 | **Dívida técnica aceita** |
| D7 | `react-hooks/set-state-in-effect` está como aviso apenas em `lib/useForcedState.ts` (o aviso antigo de `MobileNav.tsx` foi eliminado); violações novas em outros arquivos continuam sendo erro | **Dívida técnica aceita**; a correção do código precisa de autorização |
| D8 | O script `test` exige Node ≥ 22.6 (o Next exige ≥ 20.9) | Documentado no README |
| D9 | O Next foi atualizado de 16.4.0 para **16.4.5** (última 16.x estável, mesma versão do `eslint-config-next`), corrigindo as 3 vulnerabilidades do 16.4.0 (2 críticas e 1 alta). Só mudaram `next` e seus pacotes `@next/*`. Restam 8 avisos **moderados** no `npm audit`, todos de uma falha de DoS no `minimatch` dentro da cadeia de lint (`eslint-config-next` → `typescript-eslint`); `npm audit --omit=dev` dá 0 vulnerabilidades. A correção sugerida pelo npm é um downgrade major do `eslint-config-next`, **não aplicado** | **Resolvido** (restos só de ferramenta de desenvolvimento) |
| P17 | O `.gitignore` com `.env*` também ignora `.envrc` | Aceitável; revisar se o projeto usar direnv |

## Fase 1 — decisões

| # | Item | Estado |
|---|---|---|
| D10 | Perfil é **simulação de interface**: derivado da rota ou do `localStorage` (`vs-profile`), sem guarda de rota, com faixa permanente "perfil demonstrativo, sem autenticação real". Não é login, sessão nem permissão | Tomada |
| D11 | Rotas: `/produtor`, `/analista`, `/admin` com subrotas. As telas antigas (`/`, `/monitoramento`, `/dispositivos`, `/historico`, `/alertas`) ficam como grupo "Operação" (resolve P8 provisoriamente) | Tomada |
| D12 | Camada de dados em `lib/data` (contratos TS, `DataSource` com adapter mock, envelope com proveniência). Sem endpoint, sem BFF, sem fetch externo | Tomada |
| D13 | "Exportação" no Produtor significa exportação das frutas (informação demonstrativa). Sem exportação de arquivos CSV | Tomada |
| D14 | Cultura padrão da demonstração: manga (resolve P12 só para a demo; decisão real segue pendente) | Provisória |
| D15 | Testes de componentes com Vitest + Testing Library (`*.spec.ts(x)`); testes de `lib/*.test.ts` seguem em `node:test` | Tomada |
| P18 | Comparação com o período anterior no Histórico do Analista e clima por área do Produtor não existem no contrato de dados; precisam de decisão de Data Science | Pendente |
| P19 | Textos `plainTitle`/`plainMeaning` do mock de avisos ainda usam "sensor" e "limite do sistema"; o glossário pede "ponto de medição" | Pendente (arquivo do Agente 06) |
| D16 | `/admin/dispositivos/[id]` responde HTTP 404 real: a checagem de existência fica em `[id]/layout.tsx`, e os `loading.tsx` de `/admin` e `/admin/dispositivos` ficam em route groups `(painel)` e `(lista)` para não envolver o layout em Suspense (que já teria enviado HTTP 200) | Tomada |
| D17 | Dispositivos, Alertas e Monitoramento antigos agora tratam `?state=loading|error|empty` (QA, mesmo gate de desenvolvimento) como Visão Geral e Histórico. As telas antigas não têm o conceito de "dados desatualizados" (mock estático, sem horário de leitura) | Tomada |
| D18 | Terminologia: "ponto de medição" no lugar de "sensor"; "limite de referência" no lugar de "limite operacional"; o grupo de navegação "Operação" foi mantido, com a faixa de dados demonstrativos nas telas | Tomada |
| D19 | `--vs-border-control` ajustado nos dois temas (WCAG 1.4.11) e texto dos selos ajustado por tema | Aprovada (P9) |
| P20 | Valores técnicos "DHT22 · LDR · Solo" e IDs "ESP32-00X" seguem nas telas antigas (informações técnicas). A linguagem sem jargão do backlog P1.8 não foi aplicada a eles | Pendente (decisão de UX) |
| D20 | Tela `/login` DEMONSTRATIVA, a pedido do usuário: visual no padrão do sistema, sem menu, aviso explícito de que não há autenticação real, valida só o formato do e-mail e se a senha foi preenchida, e escolhe o perfil demonstrativo. **Não é autenticação, não protege rota e não envia dado.** A decisão P2 (login real e RBAC) segue com Segurança e o professor | Tomada |
| D21 | `/configuracoes` e `/perfil` deixam de ser itens desabilitados do menu: são páginas demonstrativas (preferências locais e perfil atual). Não há conta, e-mail nem dado pessoal | Tomada |
| D22 | Assistente virtual: só interface. O envio nunca gera resposta; mostra "Aviso do sistema" com a mensagem de que a IA está em preparação. A comunicação passa por `AssistantAdapter` (`lib/assistant`); trocar `getAssistantAdapter()` é o único ponto de integração. Sem cliente HTTP, endpoint nem chave | Tomada |
| D23 | Sugestões do assistente são atalhos que preenchem o campo; não enviam nem respondem | Tomada |
| D24 | Botão do assistente em todas as telas com menu, exceto `/login`. Desktop: painel flutuante não modal. Mobile: folha na base **modal** (fundo escurecido, foco preso, `aria-modal`), que cobre a barra inferior enquanto está aberta; o botão fica acima da barra e da área segura. Cada página reserva espaço no fim para o botão não cobrir conteúdo (C1) | Tomada (revisada após a auditoria) |
| D25 | Notificações demonstrativas: 3 por perfil, conteúdo fixo, leitura em `localStorage` (`vs-notif-read`); sem monitoramento, sem notificação do navegador, sem serviço. Independente do `AlertsProvider` | Tomada |
| D26 | Botões do assistente e de fechar a janela têm nomes acessíveis distintos ("Fechar assistente virtual" no botão flutuante e "Fechar janela do assistente" no cabeçalho) | Tomada |
| P21 | Se o sino deve refletir os alertas reais de operação (`AlertsProvider`) em vez de conteúdo próprio, quando houver dados reais | Pendente (Cloud/Data Science) |
| D27 | Confirmação de remoção de usuário (demonstrativa) é um diálogo modal de verdade: fundo escurecido, `aria-modal`, foco preso (`lib/useFocusTrap.ts`), foco inicial em "Cancelar", Esc e clique no fundo cancelam, e o foco volta ao botão de origem (cancelar) ou ao "Novo usuário" (confirmar) | Tomada |
| D28 | `lib/useFocusTrap.ts` e `lib/useMediaQuery.ts` são os utilitários compartilhados para diálogos modais e comportamento por largura | Tomada |
| D29 | Tela de login sem imagem: cartão centralizado sobre fundo feito só com tokens (brilho suave do destaque e do azul de informação, grade fina que esmaece). Funciona nos dois temas; substitui a foto do Vale (decisão de design do desenvolvedor, aprovada pelo responsável pelo projeto) | Tomada e aprovada |
| D30 | Mensagens de erro unificadas: dado/bloco ("Não foi possível carregar os dados agora. Tente novamente em instantes.", `DATA_ERROR_MESSAGE`) e tela inteira (`ROUTE_ERROR_MESSAGE`). Os três `error.tsx` de painel usam o `PanelRouteError` | Tomada |
| D31 | `app/error.tsx` e `app/global-error.tsx` cobrem as telas sem `error.tsx` próprio; `not-found` global é genérico ("Página não encontrada") e `app/dispositivos/not-found.tsx` mantém "Dispositivo não encontrado" | Tomada |
| D32 | `useForcedState` lê a URL com `useSyncExternalStore` (sem `setState` em efeito); some o aviso de lint e o primeiro desenho "normal" | Tomada |
| D33 | `MultiLineChart` mostra escala do eixo Y (mínimo, meio e máximo) quando nenhuma marca é informada | Tomada |
| D34 | Alvos de toque no mobile: botões de ordenação (`.vs-sorthead`, `.vs-dt__sort`), links de lista, campo de busca e "Mostrar senha" com no mínimo 24 px (WCAG 2.2, 2.5.8) | Tomada |
| P22 | Link da fonte do Google em `app/layout.tsx` (único aviso de lint): migrar para `next/font` exige baixar a fonte no build | Pendente (infraestrutura) |
