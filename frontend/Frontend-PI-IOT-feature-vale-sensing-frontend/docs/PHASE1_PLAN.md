# Fase 1 — Plano técnico (Etapa 1)

Escopo: três painéis (Produtor, Analista, Administrador) em frontend, com dados simulados e uma camada de dados **exclusiva do frontend**. Sem backend, banco, autenticação real, integrações, IA ou previsões reais. Sem commit, push, merge ou branch nova.

## Decisões de arquitetura (do Agente Mestre)

1. **Rotas novas** `/produtor`, `/analista`, `/admin` (com subrotas abaixo). As seis telas atuais **não mudam de rota nem de comportamento**; ficam como grupo "Operação" na navegação.
2. **Um shell só.** O `AppShell` atual continua sendo o layout compartilhado. A navegação passa a ser dirigida por uma configuração por perfil (`lib/nav.ts`), consumida por `Sidebar` e `MobileNav` (hoje duplicadas).
3. **Perfil demonstrativo, não segurança.** O perfil vem da rota (`/produtor` → produtor) e, fora dos painéis, de uma preferência no `localStorage` (`vs-profile`), lida com `useSyncExternalStore`. Não há guarda de rota: qualquer pessoa abre qualquer painel, e a interface diz isso. Seletor no cabeçalho, com aviso permanente.
4. **Dados**: `lib/data/` com contratos, módulos mock e funções de acesso assíncronas que devolvem `Envelope<T>` (procedência, estado, momento). As páginas são Server Components que aguardam os dados e passam props; `loading.tsx` e `error.tsx` por painel cobrem carregamento e erro; vazio e "desatualizado" vêm do envelope. Filtros (cultura, período) ficam na URL (`?cultura=uva&periodo=30d`) e são links acessíveis. `lib/mock.ts` não é alterado; os mocks novos o reutilizam.
5. **Estados forçados para teste** continuam restritos a ambiente de desenvolvimento ou à flag `NEXT_PUBLIC_STATE_PREVIEW=1`.
6. **Identificação de dado simulado** em todo bloco com dados (`DemoTag`) e aviso no topo de cada painel.
7. **Testes**: o runner nativo cobre `lib/*.test.ts`; o Vitest (novo, justificado pela exigência de testar componentes, filtros e formulários) cobre `*.spec.ts(x)`. `npm test` roda os dois.

## Mapa de rotas

| Painel | Rotas |
|---|---|
| Produtor | `/produtor` · `/produtor/clima` · `/produtor/colheita` · `/produtor/alertas` |
| Analista | `/analista` · `/analista/historico` · `/analista/culturas` · `/analista/mercado` · `/analista/qualidade` |
| Administrador | `/admin` · `/admin/dispositivos` · `/admin/dispositivos/[id]` · `/admin/usuarios` · `/admin/perfis` · `/admin/relatorios` |
| Operação (existentes) | `/` · `/monitoramento` · `/dispositivos` · `/dispositivos/[id]` · `/historico` · `/alertas` |

## Propriedade de arquivos (nenhum arquivo com dois donos)

| Dono | Arquivos |
|---|---|
| Agente 01 (shell e rotas) | `app/layout.tsx`, `components/shell/**`, `components/providers/ProfileProvider.tsx`, `lib/nav.ts`, `lib/profile.ts`, `styles/shell-profile.css`, páginas-esqueleto das 15 rotas novas |
| Agente 01b (componentes compartilhados) | `components/ui/` e `components/data/` (arquivos novos), `styles/viz.css` |
| Agente 06 (dados) | `lib/data/**`, `docs/BACKEND_CONTRACTS.md` |
| Agente 02 (UX/UI) | só leitura; entrega a especificação |
| Agentes 03, 04, 05 (painéis) | `app/<painel>/**`, `components/panels/<painel>/**`, `styles/<painel>.css` |
| Agente Mestre | `package.json`, `vitest.config.mts`, `docs/**`, builds e servidor |

## Etapas

1. Planejamento (este documento).
2. Estrutura compartilhada (Agente 01 e 01b) e 3. camada de dados (Agente 06), em paralelo, mais a especificação de UX (Agente 02).
4–6. Painéis do Produtor, Analista e Administrador, em paralelo, depois de a base estar auditada.
7. Integração entre painéis. 8. QA e auditoria independentes.

Nenhum agente aprova a própria entrega; o Mestre reverifica por comando antes de liberar a etapa seguinte.
