# Necessidades de dados do frontend (para IoT, Cloud, Data Science e Segurança)

> Para o passo a passo do que o backend deve fazer, veja `docs/GUIA_BACKEND.md`.

**Estado: RASCUNHO PARA ALINHAMENTO. Isto NÃO é um contrato acordado e NENHUM endpoint foi definido.**
Hoje todos os dados do frontend são **simulados** (mock). Este documento descreve o que as telas da Fase 1 precisam receber, em que formato o frontend os consome e o que ele **não** assume. Nomes de campos, tipos, quem fornece e frequências são **sugestões** para discussão; qualquer parte pode (e deve) mudar conforme as equipes decidirem.

Os tipos TypeScript equivalentes estão em `lib/data/contracts/` e as funções de acesso em `lib/data/index.ts`. Os exemplos abaixo vêm do mock (`lib/data/mock/`) e são fictícios.

## 1. Convenções

### 1.1 Envelope
Toda função de acesso devolve o mesmo envelope (`lib/data/contracts/common.ts`):

| Campo | Tipo | Obrig. | Significado |
|---|---|---|---|
| `data` | `T \| null` | sim | Conteúdo; `null` quando há erro. |
| `provenance.source` | `"mock" \| "thingspeak" \| "cloud" \| "data-science" \| "externa"` | sim | Origem. No mock: sempre `"mock"`. |
| `provenance.sourceRef` | string | não | Canal, endpoint ou versão do modelo (a definir). |
| `provenance.fetchedAt` | ISO 8601 UTC | sim | Quando o frontend obteve o dado. |
| `provenance.status` | `"real" \| "demo" \| "stale" \| "indisponivel"` | sim | Estado do dado (ver 1.2). |
| `provenance.note` | string | não | Aviso legível (mock: "Dados simulados"). |
| `asOf` | ISO 8601 UTC | sim | Momento a que o dado se refere. |
| `error` | `DataError` | não | `{ kind, retryable, message }`; `kind` em `unavailable`, `timeout`, `not-found`, `invalid-schema`, `forbidden`, `rate-limited`. |

### 1.2 Status e semântica de estado
- `real`: veio de fonte real, dentro do prazo. **O frontend hoje nunca recebe `real`.**
- `demo`: simulado (único valor produzido hoje).
- `stale`: existe dado, mas `asOf` está defasado. A interface mostra o último valor com aviso. O **limite** que separa "atual" de "desatualizado" não é definido no frontend: deve vir da fonte (a definir). No mock, o cenário de demonstração usa 6 h apenas como valor ilustrativo (`STALE_AGE_MS`).
- `indisponivel`: sem dado; acompanha `error`.
- **Vazio** (`data` presente, sem itens) é diferente de erro: significa "consulta válida sem resultados".
- `error.retryable` diz se a interface pode oferecer "tentar novamente".

### 1.3 Datas, unidades, fuso
- Instantes em **ISO 8601** (no mock, UTC com `Z`). Datas de calendário em `yyyy-mm-dd`.
- Fuso de exibição: America/Sao_Paulo. O mock aproxima por UTC-3 fixo; qual fuso/regra de horário a fonte usa é **pergunta em aberto**.
- Unidades: temperatura `°C`; umidade do ar, do solo e luminosidade `%` (escala de luminosidade a definir com IoT: o mock usa 0 a 100); preço `R$/kg`; demanda em toneladas; trânsito em dias; ocupação e atraso em `%`.
- Números são `number` (ponto decimal no JSON); a formatação pt-BR é feita na tela.
- Valores ausentes: `null` com motivo textual, nunca `NaN`, `0` fingido ou `undefined`.
- Ids estáveis (strings). Os ids do mock (`ESP32-001`, `AL-01`, `prop-demo-a`) são ilustrativos.

### 1.4 Contexto de consulta (parâmetros)
O frontend precisa poder filtrar por `culture` (`manga` | `uva`; ausente = todas) e `period` (`7d` | `30d` | `safra`). **"Safra" hoje são 120 dias arbitrários** no mock; a definição de safra é pergunta em aberto (DECISIONS P4). Como esses parâmetros chegam (query, cabeçalho, etc.) não está definido.

## 2. Contratos

Legenda de fornecedor: sugestão, a confirmar. Frequência: o que a tela se beneficiaria, não exigência.

### 2.1 `ProducerHome` — situação da propriedade
- **Telas:** `/produtor`. **Função:** `getProducerHome`. **Sugestão de fornecedor:** Cloud (cadastro de propriedades e agregação) com leituras de IoT. **Frequência desejada:** 1 a 5 min.

| Campo | Tipo / unidade | Obrig. | Exemplo (mock) |
|---|---|---|---|
| `culture` | `"manga"\|"uva"\|null` | sim | `"uva"` |
| `properties[].id/name` | string | sim | `prop-demo-b` / `Propriedade Demo B` |
| `properties[].culture` | enum | sim | `"uva"` |
| `properties[].places` | string[] | sim | `["Nilo Coelho","Maniçoba"]` |
| `properties[].health` | `{total,online,atencao,offline,desatualizados}` (inteiros) | sim | `{2,0,1,1,0}` |
| `properties[].avgTemperature/avgHumidity` | número (°C/%) ou null | sim | `33.1` / `41` |
| `sensorHealth` | idem `health` | sim | `{4,2,1,1,1}` |
| `indicators[]` | `{id,label,value,unit,unavailableReason?,derivation}` | sim | temperatura `29.8` °C |
| `summary` | `{headline, lines[]}` texto simples | sim | "2 de 4 sensores com comunicação normal." |
| `disclaimer` | string | sim | "Dados simulados..." |

- **Erro/estado:** `stale` mostra o último valor com aviso; vazio = nenhuma propriedade para a seleção.
- **Perguntas em aberto:** como se cadastra propriedade e a associação dispositivo→propriedade→cultura? (no mock é fictícia); um dispositivo pode atender mais de uma cultura? câmara fria entra nas médias de campo? (no mock não entra); o texto resumo vem pronto ou o frontend o monta (hoje monta, só com contagens)?
- **O frontend NÃO assume:** geolocalização, área, tipo de solo, nem limiares de "boa/má" condição.

### 2.2 `ProducerClimate` — clima
- **Telas:** `/produtor/clima`. **Função:** `getProducerClimate`. **Fornecedor:** IoT (leituras) + Cloud (histórico e agregação). **Frequência:** leituras atuais 1 a 5 min; séries diárias 1×/dia, mais atualização intradiária se disponível.

| Campo | Tipo / unidade | Obrig. | Exemplo |
|---|---|---|---|
| `variables[].id` | `temperatura\|umidade-ar\|umidade-solo\|luminosidade` | sim | `temperatura` |
| `variables[].current` | número ou null | sim | `28.2` |
| `variables[].unavailableReason` | string | se `current` null | "Nenhum sensor de solo com leitura..." |
| `variables[].series` | `{id,label,unit,domain,points[{t,label,v}],derivation}` ou null | sim | 7/30/120 pontos diários |
| `variables[].previousSeries` | idem, período imediatamente anterior, mesmo tamanho, alinhado por índice; ou null | não | null em `safra` |
| `variables[].previousNote` | string | se `previousSeries` null | "Sem período anterior disponível..." |
| `recent[]` | últimos 7 dias `{t,label,temperatura,umidadeAr,luminosidade}` | sim | 7 linhas |

- **Umidade do solo:** só existe quando há sensor de solo com leitura; senão `current: null` + motivo. **No mock a umidade do solo é derivada por fórmula da umidade do ar** (o mock não traz leitura de solo) e isso está marcado em `derivation`.
- **Estado:** `stale` quando a última leitura está defasada; leituras parciais devem vir como `null`, não preenchidas.
- **Perguntas em aberto:** granularidade das séries (diária? horária?); como agregar vários dispositivos (média simples? ponderada?); escala e calibração da luminosidade; existe sensor de solo no hardware previsto? (mock: rótulo "Solo"); como tratar outliers (RF05, Data Science).
- **NÃO assume:** faixas ideais de temperatura/umidade; correção de leituras; interpolação de lacunas.

### 2.3 `HarvestOutlook` — condições de colheita (DEMONSTRATIVO)
- **Telas:** `/produtor/colheita`. **Função:** `getHarvestOutlook`. **Fornecedor:** Data Science (RF06/RF09). **Frequência:** 1×/dia (sugestão).
- **Aviso:** tudo é valor de demonstração fornecido como dado. O frontend **não calcula** janela nem classificação e **não recomenda** colheita. Faixas e critérios: **a definir** (sem fonte).

| Campo | Tipo | Obrig. | Exemplo |
|---|---|---|---|
| `outlooks[].culture` | enum | sim | `manga` |
| `window.start/end` | data `yyyy-mm-dd` | sim | `2026-11-14` / `2026-11-21` |
| `window.label` | string | sim | "Janela demonstrativa (exemplo, não é previsão)" |
| `confidence` | null (hoje) | não | `null`; nível de confiança a definir |
| `factors[]` | `{id,label,rating:"favoravel"\|"atencao"\|"desfavoravel",text}` | sim | temperatura / favorável |
| `timeline[]` | `{date,label,kind:"fora"\|"janela"\|"hoje",inWindow}` | sim | 28 dias |
| `exportNotes[]` | string[] | não | notas demonstrativas |

- **Estado:** vazio = sem janela calculada para a cultura; `stale` = modelo não reprocessado.
- **Perguntas em aberto:** formato do intervalo de confiança e horizonte; origem dos fatores e seus textos; quais fatores existem; unidade de tempo da linha do tempo.
- **NÃO assume:** nenhum limiar agronômico nem relação entre os fatores e a janela.

### 2.4 `ProducerAlerts` — alertas e notificações
- **Telas:** `/produtor/alertas`. **Função:** `getProducerAlerts`. **Fornecedor:** Cloud (alertas de sensor/sistema) e Data Science (alertas de condição, RF09). **Frequência:** quase tempo real (sugestão).

| Campo | Tipo | Obrig. | Exemplo |
|---|---|---|---|
| `alerts[].id` | string | sim | `AL-03` |
| `alerts[].category` | `clima\|sensor\|sistema` | sim | `sensor` |
| `alerts[].severity` | `Crítico\|Atenção\|Informativo` | sim | `Crítico` |
| `alerts[].status` | `pendente\|reconhecido\|tratamento\|resolvido\|falso` | sim | `tratamento` |
| `alerts[].technicalTitle/plainTitle/plainMeaning` | string | sim (plain: ver abaixo) | "Dispositivo desconectado" / "Um sensor parou de enviar dados" |
| `alerts[].deviceId/propertyId/culture` | string/enum | sim | `ESP32-004` |
| `alerts[].occurredAt` | ISO 8601 | sim | no mock é aproximado de um texto ("09:12") |
| `counts` | `{total,open,byCategory}` | sim | `{7,4,...}` |
| `notifications[]` | `{id,alertId,at,text,channel}` | sim | canal "painel (simulado)" |

- **Linguagem simples:** no mock o texto em linguagem simples é editorial. Pergunta: quem escreve (catálogo de mensagens por tipo de alerta)?
- **Estado:** `stale` significa lista possivelmente incompleta; vazio = sem alertas.
- **Perguntas em aberto:** quais ações o produtor registra e onde ficam persistidas (hoje a máquina de estados vive só em memória na interface); regras de disparo e limiares (a definir); canais de notificação reais.
- **NÃO assume:** que os alertas sejam calculados no frontend nem que as categorias estejam fixas.

### 2.5 `AnalyticsOverview`
- **Telas:** `/analista`. **Função:** `getAnalyticsOverview`. **Fornecedor:** Cloud/Data Science. **Frequência:** 5 a 15 min.
- **Campos:** `deviceCount` (int), `connectivity {total,online,atencao,offline,desatualizados,onlinePercent}`, `perProperty[] {propertyId,name,culture,devices,avgTemperature,avgHumidity}`, `perCulture[] {culture,label,properties,devices,avgTemperature,avgHumidity}`. Exemplo: 7 dispositivos; `onlinePercent` 71.
- **Pergunta em aberto:** os números "24 de 26 / 128" do protótipo antigo (`lib/mock.ts:20`) não somam e **não** são usados aqui; qual é a fonte do total de dispositivos?
- **NÃO assume:** escopo do analista (todos os clientes ou atribuído: DECISIONS P7).

### 2.6 `HistoricalAnalysis`
- **Telas:** `/analista/historico`. **Função:** `getHistoricalAnalysis(ctx, {variable})`. **Fornecedor:** Cloud (histórico) e Data Science (anomalias). **Frequência:** diária.
- **Campos:** `period`, `variable` (`temperatura|umidade-ar|luminosidade`), `series[]` (uma por cultura; rótulos de tempo, domínio e unidade), `anomalies[] {id,culture,seriesId,index,t,value,reason,severity}`, `xLabels[3]`.
- **Anomalias são dado fornecido** (mock: eventos de `lib/mock.ts` `HIST_EVENTS`). O frontend não detecta anomalias. Pergunta: método e parâmetros de detecção, e quem os define.
- **Perguntas:** definição de safra; retenção do histórico; se a série vem agregada (média diária) ou bruta.
- **NÃO assume:** suavização, interpolação nem limites de normalidade.

### 2.7 `CultureComparison`
- **Telas:** `/analista/culturas`. **Função:** `getCultureComparison`. **Fornecedor:** Cloud/Data Science.
- **Campos:** `rows[] {id,label,unit,manga,uva,note?}` (número ou null) e `note`. Indicadores do mock: dispositivos, temperatura média, umidade média, luminosidade média, alertas abertos, sensores sem comunicação, preço (simulado), dias até a janela demonstrativa.
- **Pergunta em aberto:** quais indicadores realmente comparáveis existem? Esta tela ignora o filtro de cultura (sempre as duas).

### 2.8 `MarketOverview` (SIMULADO)
- **Telas:** `/analista/mercado`. **Função:** `getMarketOverview`. **Fornecedor:** Data Science (RF03; **fonte de mercado a definir**). **Frequência:** diária (sugestão).
- **Campos:** `sourceNote` ("dados simulados"), `currency` `"BRL"`, `prices[] {culture,pricePerKg,changePct}`, `priceSeries[]` (R$/kg), `demand[] {destination,culture,tons}`, `logistics {summary{transitDays,coldChainOccupancyPct,delayPct}, routes[] {id,label,transitDays,coldChainOccupancyPct,delayPct}}`, `period`.
- **O frontend NÃO afirma fonte real** para esses números. Destinos, rotas e valores do mock são fictícios.
- **Perguntas:** fonte, moeda/câmbio, destinos e rotas reais, definição de "atraso" e de "ocupação de câmara fria"; quem fornece dados logísticos (Cloud? parceiro?).

### 2.9 `DataQuality`
- **Telas:** `/analista/qualidade`. **Função:** `getDataQuality`. **Fornecedor:** Cloud/Data Science (RF05).
- **Campos:** `sources[] {id,name,kind:"dispositivo"|"fonte",availability:"disponivel"|"desatualizada"|"ausente",lastUpdate,origin,completenessPct}`, `summary {available,stale,absent,completenessPct}`. No mock, fontes ainda não integradas (ThingSpeak, mercado, previsão, dados externos) aparecem como **ausentes**, de propósito.
- **Perguntas:** como a completude é calculada (esperado × recebido, em que janela?); limite para "desatualizada"; quais fontes serão listadas.

### 2.10 `AdminOverview`
- **Telas:** `/admin`. **Função:** `getAdminOverview`. **Fornecedor:** Cloud (operação) e Segurança (usuários).
- **Campos:** `userCount`, `activeUserCount`, `deviceCount`, `system {state:"operacional"|"degradado"|"indisponivel", text}`, `indicators[] {id,label,value,unit}`. No mock a situação é derivada da contagem de dispositivos sem comunicação.
- **Pergunta:** o que define "situação do sistema" (disponibilidade, RNF03)?

### 2.11 Dispositivos (administração)
- **Telas:** `/admin/dispositivos`, `/admin/dispositivos/[id]`. **Funções:** `listAdminDevices`, `getAdminDevice(ctx, id)`. **Fornecedor:** IoT (estado, firmware, sinal) e Cloud (cadastro).
- **Campos (lista):** `id`, `place`, `propertyId`, `propertyName`, `culture`, `role` (`campo|packing`), `connection` (`online|atencao|offline`), `freshness`, `lastSeenAt`, `sensors[]`. **Detalhe:** + `firmware`, `rssi` (dBm, ou null), `uptime` (texto), `recentEvents[] {time,text}`.
- **Erro:** id desconhecido → `error.kind = "not-found"`, `retryable: false`.
- **Perguntas:** quem cadastra dispositivo e a associação à propriedade; origem do estado ("ok/atenção/offline"): o frontend não define limiar; formato de `uptime`.
- **NÃO assume:** comandos remotos, edição de dispositivo ou credenciais (não existem nesta fase).

### 2.12 Usuários e perfis
- **Telas:** `/admin/usuarios`, `/admin/perfis`. **Funções:** `listUsers`, `getProfiles`, `validateUserInput` (pura, local). **Fornecedor:** Segurança.
- **`UserRecord`:** `id`, `name`, `email`, `profile` (`produtor|analista|administrador`), `status` (`ativo|inativo|pendente`), `createdAt`, `lastAccess` (ISO ou null). **`UserInput`:** `name`, `email`, `profile`, `status`.
- **Validação local** (`lib/data/validation.ts`): só formato (nome 3 a 80 caracteres, e-mail em formato válido, perfil e situação válidos). **Não** verifica unicidade, domínio nem política de senha. O formulário da interface é **demonstrativo, em estado local**: não grava em lugar nenhum.
- **`ProfileInfo`:** `id`, `label`, `description`, `note`. **A descrição NÃO implica permissões reais**: RBAC (RF08) e matriz de permissões são da Segurança.
- **Dados pessoais:** mock usa nomes/e-mails fictícios (`exemplo.invalid`). Dados reais exigem tratamento LGPD (RNF08), a alinhar com Segurança.
- **Perguntas:** campos reais do usuário (telefone? organização?); fluxo de convite/ativação; escopo de visibilidade por perfil.

### 2.13 Eventos
- **Telas:** `/admin` (e eventuais subtelas). **Função:** `listEvents`. **Fornecedor:** Segurança (acessos) e Cloud (sistema/dispositivos).
- **Campos:** `id`, `at` (ISO), `kind` (`acesso|dispositivo|alerta|sistema|usuario`), `severity` (`info|atencao|critico`), `text`. Ordem: mais recente primeiro.
- **Perguntas:** paginação, retenção, quais eventos de segurança serão registrados.

### 2.14 Relatórios (SIMULADOS)
- **Telas:** `/admin/relatorios`. **Funções:** `getReportCatalog`, `getReport(ctx, id)`. **Fornecedor:** Segurança (acessos, incidentes) e Qualidade de Software (testes) — RF11.
- **Campos:** catálogo `{id,title,category:"operacao"|"qualidade"|"seguranca",description,period}`; relatório `+ generatedAt, simulated:true, sections[] {heading, items[] {label,value}}`. Valores do mock são inventados para demonstração.
- **Perguntas:** formato de exportação (PDF? CSV?), quais métricas oficiais, periodicidade; relatório é gerado sob demanda?

## 3. O que o frontend não faz
- Não define nem chama endpoints; não há `fetch`, BFF, route handlers, banco, ORM, MQTT ou integração com ThingSpeak/Embrapa.
- Não autentica nem autoriza: perfis são seleção demonstrativa, sem segurança.
- Não calcula previsão de safra, janela de colheita, anomalias, alertas de oportunidade, preços ou logística; só exibe o que receber.
- Não define faixas ideais nem limiares agronômicos (manga, uva) nem limites de "desatualizado".
- Não guarda chaves, credenciais nem segredos.
- Não persiste ações do usuário (ex.: tratamento de alertas, cadastro de usuário): hoje ficam em memória da interface.
- Não trata dados simulados como reais: tudo o que vem do mock leva `status: "demo"`, `source: "mock"` e aviso.

## 4. Cenários de teste na interface
`?state=loading|error|empty|stale` força cada estado, **somente** fora de produção ou com `NEXT_PUBLIC_STATE_PREVIEW=1` (mesma regra de `lib/useForcedState.ts`). Uma fonte real não precisa implementar isso.

## 5. Rastreabilidade tela → contrato → função

| Rota | Contrato | Função (`lib/data/index.ts`) |
|---|---|---|
| `/produtor` | `ProducerHome` | `getProducerHome` |
| `/produtor/clima` | `ProducerClimate` | `getProducerClimate` |
| `/produtor/colheita` | `HarvestOutlook` | `getHarvestOutlook` |
| `/produtor/alertas` | `ProducerAlerts` | `getProducerAlerts` |
| `/analista` | `AnalyticsOverview` | `getAnalyticsOverview` |
| `/analista/historico` | `HistoricalAnalysis` | `getHistoricalAnalysis` |
| `/analista/culturas` | `CultureComparison` | `getCultureComparison` |
| `/analista/mercado` | `MarketOverview` | `getMarketOverview` |
| `/analista/qualidade` | `DataQuality` | `getDataQuality` |
| `/admin` | `AdminOverview`, `AdminEvent[]` | `getAdminOverview`, `listEvents` |
| `/admin/dispositivos` | `AdminDeviceSummary[]` | `listAdminDevices` |
| `/admin/dispositivos/[id]` | `AdminDevice` | `getAdminDevice` |
| `/admin/usuarios` | `UserRecord[]`, `UserInput` | `listUsers`, `validateUserInput` |
| `/admin/perfis` | `ProfileInfo[]` | `getProfiles` |
| `/admin/relatorios` | `ReportCatalogItem[]`, `Report` | `getReportCatalog`, `getReport` |

As seis telas atuais (`/`, `/monitoramento`, `/dispositivos`, `/dispositivos/[id]`, `/historico`, `/alertas`) continuam usando `lib/mock.ts` diretamente e **não** passam por esta camada na Fase 1.

## 6. Perguntas em aberto consolidadas
1. **Todas:** formato de transporte, autenticação das chamadas e como os filtros (`culture`, `period`) chegam. Nada disso foi definido.
2. **IoT:** campos do canal; frequência real de publicação; calibração e escala da luminosidade; existência de sensor de solo e de porta; limiar de "sem comunicação".
3. **Cloud:** cadastro de propriedade/dispositivo/cultura; histórico (granularidade, retenção, definição de safra); estado persistido de alertas; fuso horário.
4. **Data Science:** fonte de mercado (RF03); janela de colheita, intervalo de confiança e fatores (RF06/RF09); método de anomalias; cálculo de completude.
5. **Segurança:** modelo de perfis e permissões (RF08); escopo do analista; campos do usuário e LGPD; conteúdo dos relatórios de segurança.
