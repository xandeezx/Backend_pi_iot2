# Vale Sensing — integrações da apresentação local

Verificado em **05/11/2026**. **ClimAPI e Gemini responderam em rede e estão integrados localmente.** Sem deploy, publicação de segredos, seed, migração ou alteração dos registros existentes. CSS e ativos visuais foram preservados; foram reutilizados os componentes de gráficos.

## Embrapa ClimAPI

O Express lê `CLIMAPI_CLIENT_ID` e `CLIMAPI_CLIENT_SECRET` do ambiente privado. O fluxo Client Credentials usa POST em `https://api.cnptia.embrapa.br/token`, Basic no header e `grant_type=client_credentials` no corpo form-urlencoded, com validação TLS e redirecionamentos rejeitados. Essa autenticação está descrita no [tutorial oficial AgroAPI](https://www.agroapi.cnptia.embrapa.br/portal/assets/docs/agroapi-primeiros-passos.pdf).

O token permanece somente em memória, com renovação antecipada conforme `expires_in`. Chamadas concorrentes compartilham sua obtenção. Após HTTP 401, o conector invalida o token rejeitado e renova uma única vez; não cria loop. Falhas de autenticação têm cooldown de 30 segundos. Tokens não são gravados em `.env`, Mongo, logs ou respostas. O par OAuth tem prioridade sobre o token estático legado. `CLIMAPI_TOKEN` continua opcional para compatibilidade; sem OAuth configurado, esse token estático não tem renovação automática.

**Evidência real:** OAuth respondeu 200, tipo Bearer, com `expires_in` válido. Descoberta de execuções e catálogo de unidades também responderam 200. Foram consultadas quatro variáveis nos dois municípios:

| Município | Execução | Variáveis | Resultado |
|---|---|---|---|
| Petrolina | 2026-11-05 | `tmax2m`, `tmin2m`, `rh2m`, `apcpsfc` | 4 × HTTP 200, 40 pontos cada |
| Juazeiro | 2026-11-05 | `tmax2m`, `tmin2m`, `rh2m`, `apcpsfc` | 4 × HTTP 200, 40 pontos cada |

O JSON real é uma lista de objetos `{horas, valor}`. O conector exige valores numéricos finitos, horizontes ordenados em passos de seis horas até 240, limites físicos e unidades compatíveis com o catálogo autenticado. Datas de execução exigem ISO válido, com rejeição de datas impossíveis; a descoberta escolhe a última execução disponível não futura. Formato ou unidade desconhecidos produzem indisponibilidade, nunca séries inventadas.

As unidades foram confirmadas no catálogo `/ncep-gfs` e no [manual oficial ClimAPI](https://www.agroapi.cnptia.embrapa.br/portal/assets/docs/climapi.pdf): máximas/mínimas em °C já convertidas pelo provedor, umidade em %, precipitação em kg/m². Não se subtrai 273,15 novamente. Precipitação não é convertida ou somada em total diário, pois o período de acumulação não foi confirmado. O horário exato da execução não é retornado: o eixo usa **+6 h a +240 h**, sem inventar horários absolutos.

Os pontos municipais são Petrolina (-9.3891, -40.5031) e Juazeiro (-9.4167, -40.5). Não representam coordenadas medidas de propriedades. Os retornos dos dois pontos foram iguais nesta consulta; cidades próximas podem compartilhar a célula do modelo. A interface informa esse limite.

Produtor em `/produtor/clima` e Analista em `/analista` exibem **oito gráficos cada**, quatro variáveis por município. São previsões Embrapa/GFS reais, visualmente separadas das observações IoT simuladas. Cache em memória por local, variável e execução, padrão de seis horas; falhas por 30 segundos. Requisições idênticas compartilham a chamada. Não há persistência meteorológica ou token no Mongo.

**Renovação:** expiração antecipada, concorrência e HTTP 401 foram testados com provedor controlado. A expiração natural do token real não foi aguardada; não afirmar que houve um ciclo completo real de expiração/renovação.

## Gemini

Foi preservado `gemini-3.6-flash`, com a chave privada existente e a flag local ativa. O fluxo Next → Express → Gemini retornou **HTTP 200 com texto válido nos três perfis** nesta verificação. O assistente não recebe telemetria privada nem consulta o banco por ferramentas. Janela de colheita permanece responsabilidade de Data Science.

Cada mensagem enviada agora acompanha seu próprio estado: aguardando, respondida ou resposta indisponível. Uma resposta bem-sucedida mostra **“Enviada · respondida”**, removendo o aviso incorreto de preparação. O vínculo por ID também evita atribuir respostas concorrentes à mensagem errada.

A exibição suporta negrito, ênfase e quebras de linha e corrige marcadores soltos como `Desenvolvimento:*` e `**Desenvolvimento:*`. O texto continua escapado pelo React: não há interpretação de HTML ou links ativos. Textos digitados pelo usuário são exibidos literalmente. Falhas permanecem como avisos do sistema. O backoff limitado para 503 foi preservado; disponibilidade e quotas continuam externas.

## Validação

| Verificação | Resultado |
|---|---|
| Backend Jest | **98 testes aprovados**, 7 suítes |
| Frontend Node | **18 testes aprovados** |
| Frontend Vitest | **448 testes aprovados**, 41 arquivos |
| TypeScript e Next build | Aprovados |
| ESLint | Sem erros, 1 aviso existente sobre fonte |
| Teste real HTTP/DOM | **36 verificações aprovadas**, sem falhas |
| Três painéis | HTTP 200; oito gráficos ClimAPI em Produtor e Analista, SVGs preenchidos sem NaN/Infinity |
| Gemini real | HTTP 200 com resposta nos três perfis |
| MongoDB | Hash dos documentos de todas as coleções igual antes/depois |
| Arquivos privados | Hashes de `.env`, `.env.local` e credenciais de apresentação iguais antes/depois |

São **564 testes automatizados**, além das 36 verificações reais. Um teste novo inicialmente procurava o gráfico com papel `img`, mas o componente existente usa `group` para interação por teclado; a consulta do teste foi corrigida e a suíte passou. Jest usou Mongo efêmero novo, com `MONGO_URI_TESTE` vazio; nenhum banco existente foi limpo. Nenhum teste automatizado usa credenciais reais dos provedores.

A busca literal final em **410 arquivos de fontes e bundle** encontrou zero correspondências dos segredos locais conhecidos, incluindo Client ID/Secret. É uma checagem limitada aos valores conhecidos, não uma auditoria integral do histórico.

Os serviços foram reiniciados com as integrações atualizadas. No processo do backend, jobs, bootstrap e criação automática de índices/coleções permanecem desativados para preservar o banco. As credenciais privadas não foram editadas. A verificação real assina sessões curtas em memória para contas existentes, sem executar login que acrescente logs; não altera usuários, leituras ou alertas.

Relatório sanitizado local, ignorado pelo Git: `backend/backend-pi-iot/.local/deploy/integracoes-final.json`. Amostras meteorológicas e catálogo recebidos ficam na mesma pasta privada, sem tokens. Para repetir, com serviços locais e tarefas automáticas desativadas:

```powershell
# backend/backend-pi-iot — faz chamadas reais e consome quota
node scripts/verificar-integracoes-local.js
```

## Pendências e limites

- Inspeção visual e interação manual em navegador/dispositivos reais continuam recomendadas. HTTP/DOM e testes de componentes não substituem essa inspeção.
- OAuth foi validado em rede e sua renovação em testes controlados; falta observar expiração natural em operação prolongada.
- Horário exato da execução e período de acumulação de chuva permanecem não confirmados. A interface não deriva horários locais ou acumulados diários.
- ThingSpeak continua sem canal físico real; sensores acadêmicos permanecem simulados e identificados. Firmware/hardware não foram homologados.
- Mercado/logística, modelo de janela de colheita, isolamento por propriedade, escala, nuvem e LGPD completa permanecem pendentes conforme as matrizes anteriores.
- Provedores podem sofrer indisponibilidade/quota; não há garantia de resposta permanente. Sem credenciais ou contrato válido, o sistema apresenta indisponibilidade.

Este resultado substitui os trechos anteriores que diziam que ClimAPI/Gemini estavam sem credenciais ou que a previsão numérica aguardava validação de unidades. A preparação de nuvem continua separada e **nenhum deploy foi executado**.
