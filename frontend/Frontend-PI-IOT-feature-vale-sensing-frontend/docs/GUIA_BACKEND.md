# Guia para o responsável pelo backend: o que fazer para a integração funcionar 100%

**Situação hoje:** o frontend está pronto, mas **nada está ligado a um servidor**. Todos os dados, usuários, alertas, notificações e o assistente são simulados. Não existe nenhum endpoint, formato de transporte, autenticação ou chave definidos. Este guia lista o que o backend precisa entregar e como o frontend vai encaixar. **URLs, métodos e formatos de transporte abaixo são "a combinar"**; o que já está definido são os **tipos de dados** (em `lib/data/contracts/`, descritos em `docs/BACKEND_CONTRACTS.md`).

## 1. Como o frontend se liga (para você alinhar a arquitetura)
- Todos os painéis leem dados por **uma interface**, `DataSource` (`lib/data/source.ts`), com 17 operações. Hoje `getDataSource()` devolve o mock.
- Integrar = implementar `DataSource` com chamadas reais e devolver essa implementação em `getDataSource()`. **As telas dos painéis não precisam ser reescritas.**
- As telas são Server Components do Next: a chamada ao backend pode ser feita **no servidor do Next**, com variáveis de ambiente privadas. **Nunca** coloque chaves em `NEXT_PUBLIC_*`, porque ficam expostas no navegador.
- Toda resposta chega embrulhada em um **envelope** (`Envelope<T>`): `data`, `provenance` (`source`, `status`, `fetchedAt`, `note`), `asOf` e `error`. O frontend só sabe tratar esse formato.

## 2. O que o backend deve entregar, passo a passo

### Passo 1. Definir o contrato de transporte
- Escolher REST/JSON (ou equivalente), publicar um **OpenAPI** e dados de exemplo, com base nos tipos de `lib/data/contracts/` (propriedade, clima, colheita, alertas, análise, admin).
- Definir como os filtros chegam: `culture` (`manga` | `uva`; ausente = todas) e `period` (`7d` | `30d` | `safra`). Hoje a URL do frontend usa `?cultura=` e `?periodo=`.
- Instantes em **ISO 8601** e fuso **America/Sao_Paulo** (decidir e documentar a regra de horário). Números como `number`; ausência de valor como `null` com motivo, **nunca** `NaN` ou `0` fingido. Ids estáveis (strings).

### Passo 2. Implementar as 17 operações do `DataSource`
| Operação | O que devolver | Tela |
|---|---|---|
| `getProducerHome` | Situação das propriedades do produtor, médias atuais, saúde dos pontos de medição | Produtor, início |
| `getProducerClimate` | Séries de temperatura, umidade do ar, solo (se existir) e luminosidade, com período anterior | Produtor, clima |
| `getHarvestOutlook` | Janela de colheita, fatores, confiança e avisos (**vem de Data Science**) | Produtor, colheita |
| `getProducerAlerts` | Alertas e histórico de notificações do produtor | Produtor, avisos |
| `getAnalyticsOverview` | Indicadores consolidados, conectividade, médias por cultura | Analista, visão geral |
| `getHistoricalAnalysis(query)` | Série histórica por variável/período/cultura, com anomalias e período anterior | Analista, histórico |
| `getCultureComparison` | Comparação manga × uva | Analista, culturas |
| `getMarketOverview` | Preço, demanda, rotas e logística (**fonte e licença a definir**) | Analista, mercado |
| `getDataQuality` | Fontes, disponibilidade, última atualização, origem, completude | Analista, qualidade |
| `getAdminOverview` | Rede, cadastros e eventos recentes | Admin, painel |
| `listAdminDevices` / `getAdminDevice(id)` | Lista e detalhe de dispositivos (id, propriedade, cultura, conexão, frescor); id inexistente = não encontrado | Admin, dispositivos |
| `listUsers` / `getProfiles` | Usuários e descrição dos perfis | Admin, usuários e perfis |
| `listEvents` | Histórico de eventos | Admin, relatórios |
| `getReportCatalog` / `getReport(id)` | Catálogo e conteúdo dos relatórios (operação, eventos, qualidade, segurança) | Admin, relatórios |

### Passo 3. Respeitar o envelope e os erros
- `provenance.status`: `real` (dentro do prazo), `stale` (existe dado, mas `asOf` está defasado), `indisponivel` (sem dado, com `error`). **Vazio** (consulta válida sem itens) é diferente de erro.
- **Quem define o limite de "desatualizado" é a fonte** (hoje o mock usa 6 h). Defina esse limiar e devolva `stale` por conta própria.
- Erros no formato `DataError`: `kind` (`unavailable`, `timeout`, `not-found`, `invalid-schema`, `forbidden`, `rate-limited`), `retryable` e `message` em pt-BR, apresentável ao usuário. Sugestão de correspondência com HTTP (a combinar): 404 → `not-found`, 403 → `forbidden`, 429 → `rate-limited`, 5xx → `unavailable`, tempo esgotado → `timeout`.
- Para o 404 real do navegador, o id inexistente precisa ser **distinguível** (`not-found`): é ele que faz `/admin/dispositivos/XYZ` responder 404.

### Passo 4. Telas de operação originais (`/`, `/monitoramento`, `/dispositivos`, `/historico`, `/alertas`)
- **Elas ainda leem `lib/mock.ts` direto** e precisam de dados reais equivalentes: dispositivos (id, local, estado, última leitura), série de 24 h por dispositivo, histórico com filtros, regiões e totais da rede.
- **Alertas têm ações**, hoje só em memória (`lib/alertMachine.ts`): `reconhecer`, `registrar` (categoria + nota), `resolver` e `falso` (alerta falso), com a máquina de estados `pendente → reconhecido → tratamento → resolvido / falso`. O backend precisa **persistir o estado** e aceitar essas ações, validando a transição.
- Depois que o contrato existir, o frontend migra essas telas para `lib/data` (tarefa do frontend).

### Passo 5. Autenticação real, perfis e RBAC
- Hoje `/login` é **só visual** (qualquer e-mail e senha) e o seletor de perfil **não protege nada**. Substituir por login real: sessão em **cookie HttpOnly + Secure + SameSite**, proteção CSRF, logout, expiração e renovação.
- Três perfis: **Produtor, Analista, Administrador**. As permissões e o **escopo** (o produtor só vê as próprias propriedades; qual o escopo do analista?) precisam ser **aplicados no servidor**. Nunca confie no frontend para isso.
- O backend informa o perfil do usuário logado, e o frontend passa a derivar menu e telas dele (hoje vem de `lib/profile.ts`). Sessão ausente = 401; perfil sem permissão = `forbidden`.

### Passo 6. Usuários (Administrador)
- Hoje criar, editar e remover usuário é **só em memória**. O backend precisa de criar, editar, remover e mudar situação, com as mesmas regras do frontend (`lib/data/validation.ts`): nome de 3 a 80 caracteres, e-mail válido de até 120, e-mail **único**, perfil e situação (`ativo`, `inativo`, `pendente`).
- **Revalidar tudo no servidor** (a validação do frontend é só conforto), registrar auditoria e tratar **LGPD** (quais dados, retenção, consentimento).

### Passo 7. Notificações
- Hoje são **fixas** (`lib/notifications.ts`) e a leitura fica no `localStorage`. O backend deve fornecer a lista **por usuário**, marcar como lida (uma ou todas), contar as não lidas e, se desejado, preferências por canal.
- Definir de onde vêm os eventos e as regras de alerta (**Data Science e Cloud**). O backend **decide** se notificações do navegador (push) serão usadas; hoje não existem.

### Passo 8. Assistente virtual (IA)
- O frontend já tem a interface; falta o serviço. Fluxo recomendado: **navegador → backend (BFF) → provedor de IA**, com **chave só no servidor**.
- O ponto de troca é `getAssistantAdapter()` (`lib/assistant/adapter.ts`), que devolve um `AssistantAdapter`: recebe `{ text, context: { profile, pathname } }` e responde `{ kind: "answer" | "unavailable", text }`. Uma falha vira aviso do sistema.
- O backend precisa de: autenticação do usuário, limite de taxa, tempo de resposta (meta de 3 s, RNF04, a confirmar), política de dados (**quais dados podem sair para o provedor**), moderação e logs.
- **Marcar quando a resposta usa dado demonstrativo**, para a interface nunca apresentá-lo como real.
- Depende de **aprovação do professor** (decisão P1) e da escolha do provedor e modelo (P11). Streaming, "digitando" e Markdown são melhorias futuras do frontend.

### Passo 9. Ingestão IoT (ESP32 → ThingSpeak) e dados agrícolas
- O backend (Cloud) lê o **ThingSpeak** (REST, com **cache de cerca de 15 s por canal**) e **normaliza** campos, unidades e escala da luminosidade (hoje o mock usa 0 a 100; IoT precisa confirmar). O frontend **nunca** chama o ThingSpeak nem recebe chaves.
- Persistir o histórico (granularidade, retenção, definição de **safra**, hoje 120 dias arbitrários) e calcular: limiar de "sem comunicação", "desatualizado", completude dos dados e anomalias.
- **Data Science** entrega: janela de colheita (fatores e confiança), mercado, logística e método de anomalias. **Embrapa/AgroAPI**: tokens só no servidor, e a conta e a rede precisam ser liberadas.

### Passo 10. Infraestrutura e segurança
- HTTPS em todo o tráfego, CORS **só se** o navegador chamar o backend direto (preferível chamar do servidor do Next).
- **Cabeçalhos de segurança** na hospedagem (hoje não há nenhum): `Content-Security-Policy` (o script de tema inline do layout exige `nonce` ou hash), `X-Frame-Options`/`frame-ancestors`, `Referrer-Policy`, `Strict-Transport-Security`.
- Limite de taxa, timeouts, tentativas, logs e observabilidade, versionamento da API e um endpoint de saúde. Ambientes separados e segredos num cofre.

## 3. Banco de dados: o que modelar (proposta derivada dos tipos do frontend)

> **Isto é uma proposta** para o time de Cloud, Data Science e Segurança validarem. O frontend **não depende dos nomes das tabelas**: só dos formatos de resposta (`lib/data/contracts/`). A escolha do SGBD é decisão da equipe (hoje em aberto, P6). O desenho abaixo supõe um banco **relacional** (por exemplo PostgreSQL); para as leituras do ESP32 uma extensão de séries temporais (por exemplo TimescaleDB) ajuda, mas não é obrigatória. Tipos de campo são sugestões.

### 3.1 Regras gerais do banco
- Todo instante em `timestamptz` **UTC**. A tela converte para America/Sao_Paulo.
- Ids **estáveis** (o frontend usa texto como `ESP32-001`, `AL-01`; podem ser `uuid` com um código público).
- Domínios como **enum ou `CHECK`**, iguais aos do frontend (listados abaixo). Ausência de valor = `NULL`, **nunca** `0` ou `NaN`.
- Chaves estrangeiras e índices nos filtros de tela (propriedade, cultura, período, dispositivo). `soft delete` (`deletado_em`) onde houver auditoria.
- Migrações **versionadas** (Flyway, Prisma, Alembic ou similar), `seed` com os dados demonstrativos atuais para ambientes de teste, e **nenhum segredo** no banco em texto claro.
- Usuários do banco com **menor privilégio** (aplicação, migração e somente leitura), criptografia em trânsito e em repouso, backup e teste de restauração, e logs de acesso.

### 3.2 Tabelas por assunto

**Identidade e acesso (Segurança)**
| Tabela | Campos principais | Regras |
|---|---|---|
| `usuarios` | `id`, `nome` (3 a 80), `email` (até 120, **único**, sem diferenciar maiúsculas), `perfil` (`produtor`/`analista`/`administrador`), `status` (`ativo`/`inativo`/`pendente`), `senha_hash` (argon2id ou bcrypt), `criado_em`, `ultimo_acesso`, `deletado_em` | Mesmas regras de `lib/data/validation.ts`; revalidar no servidor |
| `sessoes` | `id`, `usuario_id`, `token_hash`, `criado_em`, `expira_em`, `revogada_em`, `ip`, `user_agent` | Guardar só o **hash** do token |
| `usuario_propriedades` | `usuario_id`, `propriedade_id` | **Escopo** do RBAC: o produtor só vê as próprias propriedades. O escopo do analista é pergunta em aberto |

**Cadastro agrícola (Cloud)**
| Tabela | Campos principais | Regras |
|---|---|---|
| `propriedades` | `id`, `nome`, `cultura` (`manga`/`uva`), `criada_em` | No frontend cada propriedade tem **uma** cultura; se puder ter duas, criar `propriedade_culturas` |
| `dispositivos` | `id` (ex.: `ESP32-001`), `propriedade_id`, `local`, `papel` (`campo`/`packing`), `sensores` (`temperatura-umidade`, `luminosidade`, `solo`, `porta`), `firmware`, `canal_thingspeak`, `ativo`, `criado_em` | A **chave de leitura do ThingSpeak fica em cofre de segredos**, nunca nesta tabela |

**Medições (IoT e Cloud)**
| Tabela | Campos principais | Regras |
|---|---|---|
| `leituras` | `dispositivo_id`, `medido_em`, `temperatura_c`, `umidade_ar_pct`, `umidade_solo_pct` (pode ser `NULL`), `luminosidade_pct` (escala a definir com IoT), `rssi_dbm`, `porta_aberta`, `recebido_em`, `entry_id_origem` | PK `(dispositivo_id, medido_em)`; `entry_id_origem` **único** para a ingestão ser idempotente; particionar por mês; retenção a definir |
| `leituras_agregadas` | `dispositivo_id`, `granularidade` (hora/dia), `periodo_inicio`, `temperatura_media/min/max`, `umidade_ar_media`, `luminosidade_media` | Alimenta as séries de 7 dias, 30 dias e safra sem varrer a tabela bruta |
| `dispositivo_estado` | `dispositivo_id`, `ultima_leitura_em`, `conexao` (`online`/`atencao`/`offline`), `frescor` (`atualizado`/`desatualizado`/`sem-comunicacao`), `uptime` | **Calculada** por job a partir dos limiares abaixo |
| `parametros_sistema` | `chave`, `valor`, `atualizado_em` | Limiares: "desatualizado", "sem comunicação", janela de safra (hoje 120 dias arbitrários) |

**Alertas e notificações**
| Tabela | Campos principais | Regras |
|---|---|---|
| `alertas` | `id`, `categoria` (`clima`/`sensor`/`sistema`), `severidade` (`Crítico`/`Atenção`/`Informativo`), `status` (`pendente`/`reconhecido`/`tratamento`/`resolvido`/`falso`), `titulo_tecnico`, `titulo_simples`, `significado`, `dispositivo_id`, `propriedade_id`, `ocorrido_em`, `resolvido_em`, `categoria_acao` (`Equipe acionada`/`Ajuste realizado`/`Aguardando`), `nota` | O **estado persiste aqui** (hoje só em memória) |
| `alerta_historico` | `alerta_id`, `de_status`, `para_status`, `acao` (`reconhecer`/`registrar`/`resolver`/`falso`), `usuario_id`, `nota`, `em` | Auditoria de cada transição; validar com a máquina de estados de `lib/alertMachine.ts` |
| `regras_alerta` | `variavel`, `limite`, `severidade`, `ativa` | Critérios vêm de **Data Science** (pergunta em aberto) |
| `notificacoes` | `id`, `usuario_id`, `categoria`, `titulo`, `corpo`, `href`, `canal`, `alerta_id` (opcional), `criada_em`, `lida_em` | `lida_em` por usuário (hoje no `localStorage`); contagem de não lidas = `lida_em IS NULL` |

**Auditoria e relatórios**
| Tabela | Campos principais | Regras |
|---|---|---|
| `eventos` | `id`, `ocorrido_em`, `tipo` (`acesso`/`dispositivo`/`alerta`/`sistema`/`usuario`), `severidade` (`info`/`atencao`/`critico`), `texto`, `usuario_id`, `dispositivo_id`, `dados` (jsonb) | **Somente inclusão** (append-only); alimenta o histórico e o relatório de segurança |
| `relatorios_catalogo` | `id`, `titulo`, `categoria` (`operacao`/`qualidade`/`seguranca`), `descricao`, `periodo` | |
| `relatorios_gerados` | `id`, `catalogo_id`, `gerado_em`, `secoes` (jsonb: `heading` + itens `label`/`value`) | Pode ser gerado na hora, sem tabela |

**Saídas de Data Science (colheita, mercado, anomalias, qualidade)**
| Tabela | Campos principais | Regras |
|---|---|---|
| `janelas_colheita` | `id`, `cultura`, `propriedade_id` (opcional), `inicio`, `fim`, `confianca` (`NULL` até definirem), `modelo_versao`, `gerado_em` | O frontend **não calcula nada**: exibe o que vier |
| `fatores_colheita` | `janela_id`, `fator` (`temperatura`/`umidade`/`luminosidade`/`logistica`), `classificacao` (`favoravel`/`atencao`/`desfavoravel`), `texto` | |
| `anomalias` | `id`, `cultura`, `variavel`, `ocorrida_em`, `valor`, `motivo`, `severidade` (`critico`/`informativo`), `metodo_versao` | Método de detecção é de Data Science |
| `precos_mercado` | `cultura`, `data`, `preco_brl_kg`, `variacao_pct`, `fonte`, `licenca` | **Fonte e licença obrigatórias** |
| `demanda_mercado` | `destino`, `cultura`, `toneladas`, `periodo`, `fonte` | |
| `rotas_logisticas` | `id`, `rotulo`, `transito_dias`, `ocupacao_cadeia_fria_pct`, `atraso_pct`, `periodo` | |
| `fontes_dados` | `id`, `nome`, `tipo` (`dispositivo`/`fonte`), `disponibilidade` (`disponivel`/`desatualizada`/`ausente`), `ultima_atualizacao`, `origem`, `completude_pct` | Alimenta a tela de qualidade dos dados; `completude_pct` é **calculada** |

**Assistente (opcional, só se a política de dados permitir; decisões P1, P11 e P14)**
| Tabela | Campos principais | Regras |
|---|---|---|
| `assistente_mensagens` | `id`, `usuario_id`, `perfil`, `caminho`, `papel` (`usuario`/`assistente`/`sistema`), `texto`, `criado_em`, `modelo`, `tokens` | **LGPD**: minimizar dados pessoais, definir retenção e exclusão; guardar se a resposta usou dado demonstrativo |

### 3.3 Rotinas (jobs) que o backend precisa rodar sobre o banco
1. **Ingestão** do ThingSpeak: ler cada canal (cache de cerca de 15 s), normalizar unidades e escala, gravar em `leituras` de forma idempotente.
2. **Agregação** de `leituras` em `leituras_agregadas` (hora e dia).
3. **Cálculo de estado**: preencher `dispositivo_estado` (conexão e frescor) com os limiares de `parametros_sistema`.
4. **Avaliação de regras**: gerar `alertas` e `notificacoes` a partir de `regras_alerta`.
5. **Qualidade**: calcular `completude_pct` e a disponibilidade em `fontes_dados`.
6. **Data Science**: gravar `janelas_colheita`, `fatores_colheita`, `anomalias`, `precos_mercado`, `demanda_mercado`, `rotas_logisticas`.
7. **Retenção e backup**: expurgar leituras antigas conforme a política e testar a restauração.

### 3.4 Quem lê o quê (tela → tabelas)
| Tela | Tabelas |
|---|---|
| Produtor: início, clima | `propriedades`, `dispositivos`, `dispositivo_estado`, `leituras`, `leituras_agregadas` |
| Produtor: colheita | `janelas_colheita`, `fatores_colheita` |
| Produtor: avisos | `alertas`, `alerta_historico`, `notificacoes` |
| Analista: visão geral, histórico, culturas | `propriedades`, `dispositivos`, `leituras_agregadas`, `anomalias` |
| Analista: mercado e logística | `precos_mercado`, `demanda_mercado`, `rotas_logisticas` |
| Analista: qualidade | `fontes_dados`, `dispositivo_estado` |
| Admin: painel, dispositivos | `dispositivos`, `dispositivo_estado`, `eventos` |
| Admin: usuários, perfis | `usuarios`, `usuario_propriedades` |
| Admin: relatórios | `eventos`, `relatorios_catalogo`, `relatorios_gerados` |
| Telas de operação originais | `dispositivos`, `dispositivo_estado`, `leituras`, `alertas`, `alerta_historico` |
| Sino de notificações | `notificacoes` |
| Login e sessão | `usuarios`, `sessoes` |

## 4. Checklist para considerar a integração 100%
- [ ] OpenAPI publicado, com exemplos, cobrindo as 17 operações e os tipos de `lib/data/contracts/`.
- [ ] Toda resposta no formato `Envelope` (com `provenance.status`, `asOf` e `error` quando for o caso).
- [ ] Limiares definidos e implementados: "desatualizado" e "sem comunicação".
- [ ] Id inexistente devolve `not-found` (para o 404 real).
- [ ] Alertas persistem estado e aceitam as quatro ações, com validação da transição.
- [ ] Login real, sessão segura e RBAC com escopo aplicados no servidor.
- [ ] CRUD de usuários com validação no servidor, e-mail único, auditoria e LGPD.
- [ ] Notificações por usuário, com marcação de lida no servidor.
- [ ] Adaptador do assistente atrás de um BFF, com chave no servidor, limites e política de dados (**após aprovação do professor**).
- [ ] Ingestão do ThingSpeak com cache, histórico persistido e normalização de unidades.
- [ ] Dados de Data Science (colheita, mercado, anomalias) com fonte e licença documentadas.
- [ ] Cabeçalhos de segurança e HTTPS em produção.
- [ ] **Banco** modelado conforme a seção 3 (ou equivalente validado), com migrações versionadas, enums iguais aos do frontend e `seed` dos dados de demonstração.
- [ ] Jobs de ingestão (idempotente), agregação, estado dos dispositivos, regras de alerta, qualidade e saídas de Data Science rodando e monitorados.
- [ ] Retenção, backup e restauração testados; usuários do banco com menor privilégio; criptografia em trânsito e em repouso; política de LGPD aplicada.
- [ ] Dados de exemplo e ambiente de testes para o frontend rodar contra o backend real.

## 5. Perguntas que o backend precisa responder
Reúne as de `docs/BACKEND_CONTRACTS.md` (seção 6) e as novas:
1. Formato de transporte e como os filtros (`culture`, `period`) chegam; como a autenticação é enviada.
2. **IoT:** campos do canal, frequência real, escala da luminosidade, existência de sensor de solo e de porta, limiar de "sem comunicação".
3. **Cloud:** cadastro de propriedade, dispositivo e cultura; granularidade e retenção do histórico; definição de safra; estado persistido de alertas; fuso horário.
4. **Data Science:** fonte de mercado, janela de colheita e intervalo de confiança, método de anomalias, cálculo de completude.
5. **Segurança:** modelo de perfis e permissões, escopo do analista, campos do usuário e LGPD, conteúdo dos relatórios de segurança.
6. **IA:** provedor, modelo, quais dados podem sair e como tratar dado demonstrativo (P11 e P14).
7. **Banco:** qual SGBD; se o banco guarda séries temporais (e com qual retenção e granularidade); uma propriedade pode ter mais de uma cultura?; escopo do analista (todas as propriedades ou atribuídas?); onde ficam os segredos do ThingSpeak; se as conversas do assistente serão guardadas (LGPD).

## 6. O que o frontend não faz (e não deve fazer)
Não guarda segredos, não chama serviços externos, não decide permissões, não grava nada além de preferências locais (tema, perfil demonstrativo, leitura de notificações) e não envia dados a servidor algum.

Documentos relacionados: `docs/BACKEND_CONTRACTS.md` (tipos e rastreabilidade tela → contrato), `docs/ASSISTANT_INTEGRATION.md`, `docs/NOTIFICACOES.md`, `docs/DEPENDENCIAS_EXTERNAS.md`.
