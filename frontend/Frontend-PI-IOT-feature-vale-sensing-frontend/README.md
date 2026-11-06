> ESTADO ATUAL (05/11/2026): veja [Validação e integrações](../../VALIDACAO_E_INTEGRACOES.md), na raiz do pacote. Este README também contém descrições históricas; o relatório atual documenta os painéis integrados, sessão real e provedores no Express.

# Vale Sensing — Frontend

Dashboard de Monitoramento Climático e Logístico em Nuvem para Exportadoras de Frutas, voltado ao Vale do São Francisco (culturas de manga e uva).

Esta pasta contém o frontend Next.js, integrado ao Express e MongoDB na pasta irmã `backend`. Com `NEXT_PUBLIC_DATA_SOURCE=api`, os três painéis usam dados persistidos, autenticação e autorização no servidor. O seed acadêmico fornece medições **simuladas e identificadas**; isso não representa validação de sensores reais. As telas de operação originais continuam sendo um protótipo com mocks.

## Contexto acadêmico

Projeto Integrador do 4º módulo de Análise e Desenvolvimento de Sistemas (ADS), Faculdade Senac. O desafio do projeto é uma solução em nuvem que ingere dados de sensores IoT (temperatura/umidade) e dados de mercado para apoiar a decisão sobre janela de colheita e exportação. Disciplinas integradas: IoT, Cloud Computing, Data Science, Segurança da Informação e Qualidade de Software.

## Estado do projeto

| Funcionalidade | Situação | Observação |
|---|---|---|
| Visão Geral (métricas, gráfico 24 h, composição da rede, regiões) | IMPLEMENTADO (dados demonstrativos) | `components/views/OverviewView.tsx` |
| Monitoramento (mapa SVG esquemático dos dispositivos) | IMPLEMENTADO (dados demonstrativos) | Posições em `MAP`/`MAP_M`; não é mapa geográfico real |
| Lista e detalhe de dispositivos | IMPLEMENTADO (dados demonstrativos) | 7 dispositivos ESP32 fictícios |
| Histórico do protótipo original | DEMONSTRATIVO | Usa séries derivadas de fixtures; o histórico dos painéis integrados usa médias diárias do MongoDB. Safra permanece convenção de 120 dias |
| Alertas com fluxo de status (pendente → reconhecido → em tratamento → resolvido / falso alerta) | INTEGRADO NOS PAINÉIS | Transições persistidas no Express; as telas originais do protótipo mantêm mocks |
| Tema escuro/claro com persistência | IMPLEMENTADO | `localStorage`, chave `vs-theme` |
| Estados de carregamento/erro/vazio | IMPLEMENTADO NOS PAINÉIS | Respostas e falhas da API; `?state=` permanece para QA do mock |
| Integração ThingSpeak (RF01/RF02) | CONECTOR NO EXPRESS | Sem canal configurado, não há observação real; hardware não validado |
| Mercado, previsão, janela de colheita, logística | DEMONSTRATIVO | Valores simulados e rotulados como demonstração; sem fonte real |
| Relatórios (admin) | INTEGRADO LOCALMENTE | Operação, eventos, segurança e resultado Jest; eventos simulados separados dos acessos reais |
| Alertas de oportunidade | PLANEJADO | Dependem de definição (P15) |
| Painéis Produtor, Analista e Administrador (`/produtor`, `/analista`, `/admin`) | INTEGRADO LOCALMENTE | Adaptador API em `lib/data`; simulações do MongoDB rotuladas por origem |
| Seletor de perfil | APENAS NO MODO MOCK | Em modo API, o papel vem do servidor e o controle oferece saída da conta |
| Gestão de usuários (criar/editar/desativar) | PERSISTIDO NO BACKEND | Ações restritas ao Administrador; desativação preserva o registro |
| Login real, RBAC | IMPLEMENTADO LOCALMENTE | JWT HttpOnly, guarda de rotas e autorização Express; isolamento por propriedade pendente |
| Embrapa ClimAPI e Gemini | CONECTORES NO EXPRESS | Indisponíveis sem credenciais; não fabricam previsões nem respostas |

## Tecnologias e versões

Declaradas em `package.json` (instaladas conforme `package-lock.json`):

| Pacote | Faixa declarada |
|---|---|
| next | ^16.4.5 (App Router) |
| react / react-dom | ^19.3.0 |
| typescript (dev) | ^6.0.3 |
| @types/node (dev) | ^26.6.4 |
| @types/react / @types/react-dom (dev) | ^19.3.0 |

Também: CSS com variáveis (`styles/tokens.css`, `styles/app.css`), gráficos em SVG próprio (sem biblioteca de gráficos), fontes Instrument Sans e JetBrains Mono carregadas do Google Fonts em `app/layout.tsx` (exige acesso à internet para exibir as fontes; há fallback `system-ui`/`ui-monospace`). `reactStrictMode` ativo em `next.config.mjs`. Alias de import `@/*` aponta para a raiz (`tsconfig.json`).

## Pré-requisitos

- Node.js **>= 20.9.0** (campo `engines` do pacote `next` instalado, versão 16.4.5) para desenvolver, buildar e rodar o lint.
- Node.js **>= 22.6** para `npm run test`, que usa o runner nativo do Node com `--experimental-strip-types` (sem dependências extras).
- npm (existe `package-lock.json`).

## Instalação e execução

```bash
npm install
npm run dev        # desenvolvimento em http://localhost:3000 (porta padrão do Next)
npm run build      # build de produção (gera .next)
npm run start      # serve o build de produção (requer build prévio)
npm run typecheck  # tsc --noEmit
npm run lint       # ESLint (config flat em eslint.config.mjs)
npm run test       # unitários (node:test, lib/*.test.ts) + componentes (Vitest, *.spec.ts(x))
npm run test:unit        # só node:test
npm run test:components  # só Vitest
```

Scripts existentes em `package.json`: `dev`, `build`, `start`, `lint`, `typecheck`, `test`, `test:unit`, `test:components`.

**Sobre `npm run lint`:** utiliza ESLint CLI (`eslint .`) com `eslint-config-next`. Última validação: **0 erros e 1 aviso existente**, sobre fonte em `app/layout.tsx`.

O compilador foi alinhado para TypeScript 6.0.3 e o redirecionamento global do ESLint foi retirado. Não é necessário modificar a resolução de módulos para executar o lint.

## Estrutura de diretórios

```
app/                    Rotas (App Router) e layout raiz
  layout.tsx            Layout raiz: fontes, script de tema, providers, AppShell
  page.tsx, monitoramento/, dispositivos/, historico/, alertas/   Telas de operação (originais)
  produtor/, analista/, admin/   Painéis (cada rota com loading.tsx e error.tsx);
                        admin usa route groups (painel) e (lista) e [id]/layout.tsx para o 404 real
  login/, configuracoes/, perfil/   Login, aparência local e conta verificada (modo API)
  not-found.tsx         404
components/
  shell/                AppShell, Sidebar, MobileNav, PageHeader, ProfileSwitcher, PanelNotice, ThemeToggle, icons
  views/                Telas de operação (Overview, Monitor, Devices, DeviceDetail, History, Alerts)
  panels/               produtor/, analista/, admin/ (telas dos painéis) e conta/ (login, configurações, perfil)
  assistant/            Interface do assistente; conector Gemini no Express, dependente de chave
  notifications/        Central de notificações demonstrativa (sino e painel)
  data/                 Gráficos e tabelas: Metric, Sparkline, TimeSeriesChart, MultiLineChart, BarChart, DataTable...
  lists/, status/, ui/  Listas de alertas/dispositivos, estados (StateView, pills) e controles (Button, campos, DemoTag...)
  providers/            ThemeProvider, AlertsProvider, ProfileProvider, NotificationsProvider
lib/
  data/                 Camada de dados dos painéis: contracts/ (tipos), mock/ (dados), DataSource, envelope, cenários
  assistant/            Contrato do assistente, adaptador para API e sugestões
  notifications.ts      Notificações demonstrativas por perfil
  profile.ts, nav.ts    Perfis demonstrativos e configuração da navegação
  useFocusTrap.ts, useMediaQuery.ts   Hooks de acessibilidade e responsividade
  mock.ts, types.ts, history.ts, series.ts   Dados e tipos das TELAS DE OPERAÇÃO originais
  alertMachine.ts, status.ts, useForcedState.ts, chart.ts, format.ts, cx.ts   Utilitários
styles/
  tokens.css            Tokens de tema (--vs-*)
  app.css               Estilos da aplicação
public/
  vale-hero-still.jpg   Imagem do cabeçalho da Visão Geral
```

## Rotas

| Rota | Arquivo | Descrição |
|---|---|---|
| `/` | `app/page.tsx` | Visão Geral |
| `/monitoramento` | `app/monitoramento/page.tsx` | Mapa esquemático dos dispositivos. `?device=ESP32-00X` define o dispositivo inicial selecionado |
| `/dispositivos` | `app/dispositivos/page.tsx` | Lista de dispositivos |
| `/dispositivos/[id]` | `app/dispositivos/[id]/page.tsx` | Detalhe do dispositivo (ids pré-gerados a partir de `DEVICES`; id inexistente cai em `not-found.tsx`) |
| `/historico` | `app/historico/page.tsx` | Histórico com filtros |
| `/alertas` | `app/alertas/page.tsx` | Alertas. `?open=AL-0X` expande e rola até o alerta indicado (padrão: `AL-01`) |

**`/admin/dispositivos/[id]`** devolve HTTP 404 real para id inexistente (a checagem fica em `layout.tsx`, antes do `loading.tsx`).

**Entrada, configurações e perfil:** em modo API, `/login` autentica no Express, `/perfil` consulta a conta verificada e permite logout, e `/configuracoes` altera somente aparência local. Preferências do navegador não mudam permissões. Em modo mock, permanecem os controles demonstrativos, devidamente rotulados.

**Assistente e notificações:** o conector Gemini é autenticado no Express e depende de chave privada; `NEXT_PUBLIC_ENABLE_AI` controla a opção de IA. Sem chave, o assistente indica indisponibilidade. Em modo API, o sino não mostra notificações fixas do protótipo: push/e-mail ainda não estão integrados. Consulte alertas registrados no painel.

**Painéis (Fase 1)** — filtros por URL: `?cultura=manga|uva`, `?periodo=7d|30d|safra`.

| Painel | Rotas |
|---|---|
| Produtor | `/produtor`, `/produtor/clima`, `/produtor/colheita`, `/produtor/alertas` |
| Analista | `/analista`, `/analista/historico`, `/analista/culturas`, `/analista/mercado`, `/analista/qualidade` |
| Administrador | `/admin`, `/admin/dispositivos`, `/admin/dispositivos/[id]`, `/admin/usuarios`, `/admin/perfis`, `/admin/relatorios` |

**`?state=loading|error|empty` (QA/preview):** força os estados de dado na Visão Geral, Dispositivos, Alertas, Histórico, Detalhe do dispositivo e no gráfico. Só está ativo quando `NODE_ENV !== "production"` **ou** quando `NEXT_PUBLIC_STATE_PREVIEW=1` na hora do build (`lib/useForcedState.ts`). Em build de produção comum o parâmetro é ignorado.

## Componentes principais

- **shell/**: moldura da aplicação (barra lateral no desktop, `MobileNav` no mobile, cabeçalho de página, alternância de tema).
- **views/**: uma view por tela; as páginas em `app/` apenas repassam parâmetros de URL.
- **data/**: métricas, sparklines e gráfico de série temporal em SVG.
- **lists/**: cartões e linhas de dispositivos e alertas; `AlertActions` aciona a máquina de estados.
- **status/**: pílulas de estado/severidade, etiqueta de confiabilidade da leitura e `StateView` (loading/erro/vazio).
- **providers/**: `ThemeProvider` (aparência local) e `AlertsProvider` (ações via API no modo integrado; fixtures locais no modo mock).

## Sistema de design

- Todos os tokens ficam em `styles/tokens.css` com prefixo `--vs-*` (superfícies, bordas, texto, `--vs-accent`, `--vs-ok`, `--vs-warn`, `--vs-crit`, `--vs-info`, fontes `--vs-font-ui`/`--vs-font-mono`, raios `--vs-r-*`). A convenção do arquivo é não usar hex literal nos componentes.
- O tema é definido pelo atributo `data-theme` (`dark` | `light`) no `<html>`. O padrão é escuro e `prefers-color-scheme` é ignorado.
- Persistência: `localStorage` na chave `vs-theme`. Um script inline em `app/layout.tsx` aplica o tema antes da pintura para evitar flash.

## Dados mock e como substituí-los

Os **painéis** leem `lib/data`, cujo adaptador API já implementa os contratos autenticados do Express. Não há fallback silencioso para mock quando a API falha. Leituras simuladas persistidas têm origem identificada no envelope e na interface. As **telas de operação originais** (`/`, `/monitoramento`, `/dispositivos`, `/historico`, `/alertas`) ainda leem `lib/mock.ts`; estão identificadas como protótipo demonstrativo e não devem ser apresentadas como telemetria integrada.

**Inconsistência fictícia do protótipo (24/26/128/7):** a Visão Geral mostra "24 de 26 dispositivos online" (perímetro), a tela Dispositivos usa o total de rede 128 (`NETWORK`: 98 online, 6 atenção, 4 offline) e a lista de amostra tem 7 dispositivos. Esses números não somam entre si; são dados fictícios do protótipo mantidos de propósito (comentário em `lib/mock.ts`) e devem desaparecer quando houver fonte real.

## Variáveis de ambiente

| Variável | Uso |
|---|---|
| `NEXT_PUBLIC_STATE_PREVIEW` | `1` habilita `?state=` em build de produção (apenas QA) |
| `NEXT_PUBLIC_DATA_SOURCE` | `api` usa contratos persistidos; modo mock é demonstrativo |
| `BACKEND_API_URL` | Endereço privado da API, padrão `http://127.0.0.1:3333/api` |
| `NEXT_PUBLIC_ENABLE_AI` | Habilita a opção de IA; não é uma credencial |

Chaves de ThingSpeak, ClimAPI e Gemini ficam somente no `.env` do Express. Variáveis `NEXT_PUBLIC_*` são expostas no navegador e nunca devem conter segredos. O frontend usa cookie de sessão HttpOnly.

## Perfis e integrações

**Implementado localmente:** login, sessão HttpOnly, autorização de Produtor/Analista/Administrador, contas persistidas, histórico por cultura, alertas e relatórios. O seed acadêmico cria dados fictícios identificados e contas locais privadas. Veja [Apresentação acadêmica](../../APRESENTACAO_ACADEMICA.md).

**Dependências e validações restantes:**

- Isolamento por propriedade e homologação de segurança em produção ainda não implementados.
- ESP32/ThingSpeak: conector REST no backend; publicação por hardware e canal real ainda não validados.
- Mercado/logística reais e modelo de janela de colheita dependem dos módulos e contratos de Data Science. Relatórios locais já existem; exportação PDF/CSV não foi implementada.
- ClimAPI: falta token e confirmação de schema/unidades para exibição numérica; Gemini: falta chave para validação real. Não inventar conteúdo para preencher essas lacunas.
- Nuvem, SLA, escala, LGPD completa e testes visuais com usuários continuam pendentes.

## Limitações conhecidas

- O seed gera leituras simuladas; sensores e provedores externos não foram validados em rede.
- Alertas dos painéis persistem no backend. Filtros por URL e preferências locais têm escopos próprios; telas legadas permanecem mock.
- O foco atual é operação de sensores; não cobre decisão de colheita, preços ou logística.
- Testes: 18 Node e 433 Vitest/Testing Library, além de 67 testes backend e verificação HTTP/DOM aditiva dos painéis. Não houve inspeção visual de navegador/dispositivos reais ou teste com leitor de tela nesta preparação.
- O `lint` tem 1 aviso conhecido (ver acima).
- O mapa é um esquema SVG, sem coordenadas geográficas.
- Fontes dependem do Google Fonts.
- Histórico filtra apenas por "Todos", ESP32-001 e ESP32-003.

## Divisão de responsabilidades entre disciplinas

| Disciplina | Responsabilidade no projeto |
|---|---|
| IoT | Captação dos dados de temperatura/umidade (ESP32 → ThingSpeak) |
| Cloud Computing | Consumo da API do ThingSpeak, armazenamento, hospedagem e API para o frontend (a confirmar) |
| Data Science | Modelos de previsão de safra/janela de colheita e dados de mercado |
| Segurança da Informação | Autenticação, perfis, proteção de chaves e dados |
| Qualidade de Software | Testes, lint, critérios de aceite e revisão |
| Frontend (esta pasta) | Interface dos painéis via `lib/data`; `lib/mock.ts` permanece apenas nas telas originais do protótipo |

## Documentação do projeto

Planejamento, decisões e rastreabilidade ficam em `docs/`:

- `docs/PROJECT_PLAN.md`: fases, backlog priorizado, dependências e riscos.
- `docs/AGENT_REPORTS.md`: entregas da Fase 0 e estado de aprovação de cada uma.
- `docs/DECISIONS.md`: decisões tomadas, recomendadas e pendentes.
- `docs/DATA_CONTRACTS.md`: contratos de dados propostos (ainda não implementados).
- `docs/ACCEPTANCE_CRITERIA.md`: critérios de aceitação.
- `docs/BACKEND_CONTRACTS.md`: o que o backend precisa fornecer aos painéis (Fase 1).
- `docs/P9_DESIGN_TOKENS.md`: tokens de cor alterados, com razões de contraste (aprovado pelo responsável pelo projeto).
- `docs/GUIA_BACKEND.md`: o que o backend precisa fazer para a integração funcionar 100%.
- `docs/DEPENDENCIAS_EXTERNAS.md`: pendências que dependem de outras disciplinas.
- `docs/ASSISTANT_INTEGRATION.md`: assistente virtual (em preparação) e ponto de integração com IA.
- `docs/NOTIFICACOES.md`: central de notificações demonstrativa.

## Como contribuir

- Use TypeScript estrito e o alias `@/`.
- Estilos via tokens `--vs-*`; sem cores hex nos componentes.
- Mantenha os tipos de `lib/types.ts` ao trocar os mocks.
- Antes de enviar alterações, rode `npm run typecheck`, `npm run lint`, `npm run test` e `npm run build`.
- Não adicione chaves ou segredos ao repositório.

