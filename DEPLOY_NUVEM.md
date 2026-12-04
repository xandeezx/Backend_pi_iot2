# Vale Sensing — preparação de nuvem

Estado em **05/11/2026**. Arquivos preparados localmente; nenhum push, deploy, migração ou alteração do Atlas foi executado. Não criar outro projeto na Vercel: URL, repositório e branch do projeto existente aguardam confirmação do responsável.

## Git e preservação

O pacote atual e suas pastas frontend/backend não têm `.git`. O backup do backend preserva `https://github.com/xandeezx/Backend_pi_iot.git`, branch `main`, commit `be64ecbc2daf4d4b7c9db2c22ea75de5314dc9da`. O `.env` não está rastreado nem aparece no histórico alcançável inspecionado desse backup.

Foi criada a cópia local `.local/deploy/backend-review`, branch `prepare/cloud-review`, baseada nesse histórico, sem commit ou push. O backup original e os demais repositórios da equipe não foram alterados. Antes de integrar, conferir atualizações remotas e conciliar mudanças posteriores da equipe. Não substituir histórico nem forçar push. O repositório correto do frontend ainda não foi identificado.

Os três `.gitignore` e o `.vercelignore` excluem ambientes privados, `.local`, dependências, relatórios, dumps e arquivos de chaves. Treze casos de inclusão/exclusão passaram. Ignore não retira arquivos já rastreados: revisar `git ls-files` no checkout definitivo. A busca literal dos segredos locais conhecidos em fontes publicáveis e `.next/static` encontrou zero correspondências; isso não substitui auditoria integral do histórico.

## Atlas: compatibilidade somente de leitura

A URI privada do backup permitiu conexão. Não foi copiada para o frontend nem publicada. A auditoria usou o driver nativo, sem iniciar Express, jobs, bootstrap, índices ou coleções.

| Modelo | Total | Amostra validada |
|---|---:|---:|
| Usuario | 3 | 3 |
| Dispositivo | 7 | 7 |
| Leitura | 5.698 | 200 |
| Alerta | 15 | 15 |
| LogAcesso | 0 | 0 |
| Mercado | 128 | 128 |

Os 353 documentos amostrados não apresentaram erros estruturais. Não foram encontrados grupos duplicados nas chaves de e-mail e dispositivo/data examinadas. **Os sete dispositivos não têm cultura e identificação de propriedade**, necessárias às agregações atuais. Trocar somente a URI deixa os painéis incompletos. Obter o mapeamento verdadeiro e aprovar separadamente qualquer backfill ou índice. Não enviar o seed acadêmico ao Atlas.

Relatório privado sanitizado: `backend/backend-pi-iot/.local/deploy/atlas-audit.json`. Para repetir a consulta autorizada, usar `npm run audit:atlas -- --env-file <arquivo-privado>` no backend. Não usar startup, seed ou smoke para inspecionar produção. A amostra não comprova qualidade agronômica, login, isolamento por propriedade ou todos os documentos.

## Render

`backend/backend-pi-iot/render.yaml` está preparado para o repositório separado do backend, com `rootDir: .`. Em monorepositório confirmado, ajustar para `backend/backend-pi-iot`.

| Campo | Valor |
|---|---|
| Node | 24.x |
| Build | `npm ci --omit=dev --ignore-scripts` |
| Start | `npm start` |
| Host | `0.0.0.0`; porta `PORT` fornecida pelo Render |
| Health | `/api/health` |
| Instâncias | 1 inicialmente |
| Deploy automático | Desabilitado no manifesto |

**Importar/criar um Blueprint pode iniciar o primeiro deploy. Exige aprovação explícita, mesmo com deploy automático desligado.** Nenhum serviço foi criado. O comando de instalação foi validado em cópia inicialmente sem dependências: 113 pacotes instalados, sem limpar a instalação atual.

Variáveis privadas obrigatórias: `MONGO_URI` com banco explícito autorizado, `JWT_SECRET` aleatório exclusivo de pelo menos 32 caracteres, `FRONT_URLS` com origens HTTPS exatas separadas por vírgula. Definir `NODE_ENV=production`, `HOST=0.0.0.0`, `TRUST_PROXY_HOPS=1` e revisar a topologia do proxy.

Manter `BOOTSTRAP_ADMIN`, `MONGO_AUTO_INDEX`, `MONGO_AUTO_CREATE`, `START_BACKGROUND_JOBS`, `SIMULAR`, `SIMULAR_MERCADO` e `ENABLE_LEGACY_HARVEST` em `false`. Não recriar contas do Atlas. Em produção, `.env` não é carregado automaticamente e configurações obrigatórias ausentes impedem startup. Não há senha administrativa padrão. SIGTERM/SIGINT encerram HTTP, timers e conexão Mongo.

Esses controles evitam gravações automáticas de inicialização; a aplicação **não é somente de leitura**: login e operações autorizadas podem gravar logs e dados. A operação de produção depende de aprovação. Revisar índices necessários antes de habilitar recursos. Não executar seed, limpeza, migração ou `syncIndexes` automaticamente.

Após autorização, configurar Atlas Network Access com os endereços de saída do Render e credenciais com privilégios adequados. Não foi aberta regra `0.0.0.0/0`, criado usuário ou alterada rede/permissão.

## Vercel existente

Confirmar projeto/time, URL, repositório conectado, branch de produção e Root Directory. Para monorepositório, a raiz será `frontend/Frontend-PI-IOT-feature-vale-sensing-frontend`; para repositório exclusivo do frontend, `.`. Não adivinhar qual é o caso.

O `vercel.json` define Next.js, instalação `npm ci --include=dev`, build `npm run build` e `git.deploymentEnabled=false`. Node 24.x está no package.json. Manter rotas de servidor, sem exportação estática. O arquivo local não altera as configurações remotas: conferir deploy automático no painel antes de qualquer push autorizado.

| Variável | Valor |
|---|---|
| `BACKEND_API_URL` | Privada: `https://<render>/api` |
| `APP_ORIGIN` | Privada: origem HTTPS exata do frontend |
| `BACKEND_TIMEOUT_MS` | Privada: `15000` por padrão |
| `NEXT_PUBLIC_DATA_SOURCE` | Pública: `api` |
| `NEXT_PUBLIC_ENABLE_AI` | Pública: `false` até validar o provedor; controla exibição, não autorização |

Separar Preview/Production e usar banco de homologação para previews. Não autorizar genericamente `*.vercel.app`. Variáveis públicas exigem novo build. Nunca colocar URI Mongo ou chaves em `NEXT_PUBLIC_*`.

O navegador chama o Next na mesma origem; o Next encaminha Bearer token ao Express. Cookie JWT permanece no host do frontend: HttpOnly, Secure em produção, SameSite=Lax e sem Domain. Não exige SameSite=None nem cookie entre Render/Vercel. Mutações verificam origem exata, considerando TLS da Vercel; CORS no Express usa lista exata, sem credenciais de cookies. Autenticação e RBAC continuam obrigatórios na API.

Backend URL externo exige HTTPS, base `/api`, sem credenciais/query; chamadas têm timeout e rejeitam redirecionamentos. Headers de segurança foram adicionados preservando estilos. CSP restritiva e verificação real em navegador HTTPS permanecem pendentes. Cache/limitadores em memória precisam revisão para múltiplas instâncias.

## Provedores privados no Express

| Integração | Variáveis privadas no Render |
|---|---|
| ThingSpeak | `THINGSPEAK_CHANNEL_ID`, `THINGSPEAK_READ_KEY`, `THINGSPEAK_INTERVALO_SEG` (mínimo 16) |
| Gemini | `GEMINI_API_KEY`, `GEMINI_MODEL` |
| ClimAPI | `CLIMAPI_CLIENT_ID`, `CLIMAPI_CLIENT_SECRET`, `CLIMAPI_BASE_URL`, `CLIMAPI_CACHE_SEG`; `CLIMAPI_TOKEN` legado opcional |

Sem configuração válida, apresentar indisponibilidade. Não enviar segredos para o frontend. Base ClimAPI permitida: `https://api.cnptia.embrapa.br/climapi/v1`, cache padrão 21.600 segundos. OAuth2, JSON e unidades foram validados posteriormente em rede, conforme `FINALIZACAO_INTEGRACOES.md`; horário da execução e acumulação de chuva não são inferidos. Observações IoT e previsão meteorológica permanecem distintas. Janela de colheita depende de Data Science. ThingSpeak requer equipamentos reais e autorização para habilitar jobs. Gemini usa localmente `gemini-3.6-flash`, é informativo e não recebe telemetria privada. A nuvem permanece sem publicação.

## Evidências e passos pendentes

A preparação de nuvem passou em 76 testes backend, 18 Node e 441 Vitest; TypeScript/build aprovados, lint sem erros e um aviso existente de fonte. As 88 verificações locais dos três perfis passaram novamente; gráficos/indicadores presentes e dados locais preservados. Testes posteriores específicos do Gemini podem ampliar esses totais. Jest usa Mongo efêmero novo com `MONGO_URI_TESTE` vazio. Não usar o smoke antigo que limpa banco de teste em ambientes existentes.

1. Identificar Vercel/repositório/branch e revisar alterações atuais da equipe.
2. Revisar diff, arquivos rastreados e segredos; autorizar separadamente integração, commit e push.
3. Definir homologação e mapeamento dos sete equipamentos. Aprovar qualquer mudança no Atlas em plano específico.
4. Aprovar criação do Render e configuração privada de rede/variáveis; só então obter URL real.
5. Configurar essa URL no projeto Vercel existente e aprovar sua publicação.
6. Validar health, login/logout, cookies HTTPS, RBAC, persistência e gráficos após a publicação autorizada. Habilitar jobs/provedores somente com autorização e dados reais.

Não foram homologados escala, SLA, backups/recuperação, LGPD completa, isolamento por propriedade ou inspeção visual em dispositivos. A publicação na nuvem permanece pendente.

Referências oficiais: [Render Blueprint](https://render.com/docs/blueprint-spec), [Node Render](https://render.com/docs/node-version), [Atlas no Render](https://render.com/docs/connect-to-mongodb-atlas), [Node Vercel](https://vercel.com/docs/functions/runtimes/node-js/node-js-versions), [vercel.json](https://vercel.com/docs/project-configuration/vercel-json), [configuração Git](https://vercel.com/docs/project-configuration/git-configuration) e [Mongoose](https://mongoosejs.com/docs/connections.html).
