# PI Vale Sensing — validação local e integrações

Estado em **05/11/2026**. Este documento substitui os diagnósticos anteriores do pacote quanto ao estado atual. Não é uma homologação de produção.

## Resultado comprovado

**Atualização posterior em 05/11/2026:** [FINALIZACAO_INTEGRACOES.md](FINALIZACAO_INTEGRACOES.md) registra ClimAPI OAuth2, JSON/unidades reais confirmados, gráficos meteorológicos e Gemini nos três perfis. Substitui abaixo as afirmações de ausência de credenciais/validação externa. Os totais de testes desta seção registram a etapa anterior.

- MongoDB local persistente conectado; API `/api/health` respondeu **200**.
- Frontend configurado com `NEXT_PUBLIC_DATA_SOURCE=api` e backend em `http://127.0.0.1:3333/api`.
- Os 17 métodos de dados dos três painéis usam contratos autenticados do Express nesse modo. Não há fallback para fixtures quando a API falha. Mercado e janela de colheita retornam indisponibilidade explícita enquanto seus módulos não estiverem integrados/validados.
- Login real, JWT em cookie HttpOnly, logout, restrição de rotas por perfil e autorização no Express. Contas desativadas e perfis alterados invalidam a sessão anterior na próxima requisição. A consulta curta ao usuário por requisição é uma escolha para permitir revogação imediata.
- Usuários: listar, criar com senha, editar e desativar persistem no MongoDB. A desativação preserva o registro. A interface só muda após confirmação do backend e mostra falhas de persistência.
- Alertas: leitura, reconhecimento e ações do componente compartilhado usam o backend. As regras de transição permanecem no Express.
- Histórico usa médias diárias de leituras persistidas. Não fabrica luminosidade, umidade de solo, comparação anterior, completude ou confiança estatística.
- Relatórios de operação, segurança, eventos e qualidade consultam registros ou o resultado real do Jest. O relatório de qualidade depende de `npm run test:report`.
- Estilos CSS e ativos visuais foram preservados. Foram adicionados avisos de origem, estados de indisponibilidade, autenticação e previsão complementar usando componentes existentes. Não foi realizada inspeção visual em navegador/dispositivos reais.

## Executar localmente

Node utilizado: **24.15.0**, npm **11.12.1**. TypeScript foi alinhado para **6.0.3**, compatível com as ferramentas de lint instaladas; o desvio global de resolução de módulos do ESLint foi retirado.

O ambiente foi iniciado nesta sessão em `http://127.0.0.1:3000/login`. Use `ADMIN_EMAIL` e `ADMIN_SENHA` já definidos em `backend/backend-pi-iot/.env`. Nenhuma senha ou token é reproduzido neste documento. O servidor cria a conta inicial somente se o banco estiver vazio.

Para reiniciar em três terminais PowerShell:

```powershell
# Terminal 1, a partir da raiz do pacote
Set-Location backend/backend-pi-iot
npm run mongo:local
```

```powershell
# Terminal 2, a partir da raiz do pacote
Set-Location backend/backend-pi-iot
npm run dev
```

```powershell
# Terminal 3, a partir da raiz do pacote
Set-Location frontend/Frontend-PI-IOT-feature-vale-sensing-frontend
npm run dev -- --hostname 127.0.0.1
```

Não inicie outra instância nas mesmas portas enquanto as atuais estiverem rodando. O MongoDB local usa o binário disponibilizado por `mongodb-memory-server`, mas grava dados persistentes em `backend/backend-pi-iot/.local/mongo`; seu encerramento não solicita limpeza desses dados. Esse comando é uma conveniência de desenvolvimento, não uma instalação gerenciada de MongoDB para produção. O binário pode exigir download na primeira execução. Não exponha esse banco sem autenticação fora do loopback. A API de desenvolvimento também está restrita ao loopback.

O carregamento do `.env` do Express agora é relativo ao arquivo de configuração, independentemente da pasta de execução. O `ECONNREFUSED` inicial foi resolvido com a inicialização do MongoDB local. O erro inicial do MongoDB efêmero também ocorreu com disco cheio. Um segundo bloqueio era a incompatibilidade entre o driver MongoDB e o ambiente Jest, corrigida com o adaptador `os` documentado no [NODE-7832](https://jira.mongodb.org/browse/NODE-7832).

Foi executado o seed acadêmico aditivo: 4 propriedades, 6 dispositivos, 4.320 leituras, 6 alertas, 8 eventos simulados e 2 contas locais privadas. A repetição não inseriu registros nem alterou os documentos comparados. A conta administrativa existente foi preservada. Consulte [APRESENTACAO_ACADEMICA.md](APRESENTACAO_ACADEMICA.md) para roteiro e evidências. O simulador respeita `SIMULAR`; suas leituras continuam identificadas como demonstração.

## Fontes e credenciais

| Integração | Configuração exclusiva no `.env` do Express | Comportamento |
|---|---|---|
| MongoDB | `MONGO_URI`, `JWT_SECRET`, `ADMIN_EMAIL`, `ADMIN_SENHA` | Persistência e autenticação locais verificadas. Atlas/nuvem não verificados. |
| ThingSpeak | `THINGSPEAK_CHANNEL_ID`, `THINGSPEAK_READ_KEY`, `THINGSPEAK_INTERVALO_SEG` | Observações dos sensores IoT; sem canal real configurado nesta execução. |
| Embrapa ClimAPI | `CLIMAPI_CLIENT_ID`, `CLIMAPI_CLIENT_SECRET`, `CLIMAPI_BASE_URL`, `CLIMAPI_CACHE_SEG`; `CLIMAPI_TOKEN` legado opcional | OAuth2 Client Credentials, token em memória, renovação antecipada e uma renovação após 401; sem configuração válida, HTTP 503 e `data:null`. |
| Gemini | `GEMINI_API_KEY`, `GEMINI_MODEL` | Assistente informativo autenticado; sem chave, indisponibilidade explícita. |

No Next, configure apenas `BACKEND_API_URL`, `NEXT_PUBLIC_DATA_SOURCE=api` e, para mostrar a opção de IA, `NEXT_PUBLIC_ENABLE_AI=true`. Nunca use prefixo `NEXT_PUBLIC_` em credenciais. Reinicie o servidor após alterar o ambiente; flags públicas exigem novo build para distribuição.

As chaves não são retornadas em respostas de API. O JWT fica em cookie HttpOnly, com SameSite=Lax e Secure em produção; não vai para localStorage. Rotas de mutação verificam origem. O proxy aceita apenas as rotas previstas e a autorização é repetida no Express. Não há chave embutida nos arquivos de exemplo. Os arquivos `.env*`, dados `.local`, dependências e relatórios de execução estão ignorados pelos `.gitignore` correspondentes.

### ThingSpeak: observações IoT

O backend continua responsável pela leitura REST. Campos: `field1` temperatura, `field2` umidade do ar, `field3` máxima, `field4` mínima, `field5` média do ciclo. A ingestão valida e deduplica as leituras. A chave de leitura permanece no servidor; redirecionamentos são rejeitados. Respostas sem `feeds` são tratadas como falha, e não como uma consulta vazia bem-sucedida.

O intervalo mínimo de 16 segundos é protegido por reserva atômica por canal no MongoDB (`CanalSync`), incluindo consultas concorrentes. Há teste concorrente comprovando apenas uma chamada ao provedor. Falhas não causam tentativas imediatas repetidas. Esse controle é de consulta; não valida a frequência de publicação do firmware ESP32.

Cadastre dispositivos por `POST /api/dispositivos` como administrador, informando `id`, `place`, `fonte: "thingspeak"`, `channelId`, `cultura` (`manga`/`uva`), `propriedadeId`, `propriedadeNome` e, quando necessário, `papel` (`campo`/`packing`). Cultura ausente aparece como não cadastrada na administração e não é inventada nas agregações por cultura. O papel tem padrão de cadastro `campo`; cadastre explicitamente equipamentos de packing. O frontend não cria equipamentos reais automaticamente a partir dos mocks.

### ClimAPI: previsão meteorológica complementar

Fontes oficiais consultadas: [página da ClimAPI](https://www.portal.agroapi.cnptia.embrapa.br/api-docs/climapi), [documentação técnica v1](https://www.portal.agroapi.cnptia.embrapa.br/api-docs/climapi/v1), [Swagger publicado pela Embrapa](https://www.metadados.agroapi.cnptia.embrapa.br/wp-content/uploads/2025/03/climapi-v1-swagger.json) e [catálogo com endereço de produção e Bearer token](https://www.agroapi.cnptia.embrapa.br/store/apis/info?name=ClimAPI&provider=agroapi&version=v1).

- Base permitida: `https://api.cnptia.embrapa.br/climapi/v1`.
- Autenticação: `Authorization: Bearer <CLIMAPI_TOKEN>`; assinatura/permissões são gerenciadas na AgroAPI, sem automatizar criação de conta ou contratação.
- Rota local: `GET /api/clima/previsao?local=petrolina&variavel=tmax2m&data=2026-11-05`, autenticada. `data` é a execução do modelo, não a data de uma leitura do sensor. Sem `data`, consulta as execuções disponíveis.
- Contrato oficial: `/ncep-gfs/{variavel}/{data}/{longitude}/{latitude}`; longitude vem antes da latitude. Variáveis aceitas nesta integração: `tmax2m`, `tmin2m`, `rh2m`, `apcpsfc`.
- Pontos municipais de referência: Petrolina (-9.3891, -40.5031) e Juazeiro (-9.4167, -40.5). Não representam coordenadas medidas de propriedades rurais.
- Cache em memória por local, variável e execução, padrão de 6 horas; chamadas simultâneas compartilham a requisição. Falhas têm cache de 30 segundos. O cache não é distribuído entre instâncias.
- Timeout de 8 segundos por chamada; tratamento de token inválido/expirado, falta de assinatura, quota, rede e formato incompatível. Redirecionamentos e endpoints fora da base oficial são rejeitados.
- Há uma seção própria nos painéis de clima do produtor e visão geral do analista. Ela não mistura previsões meteorológicas com observações IoT e aparece mesmo quando faltam leituras de sensores.

**Validação posterior realizada:** OAuth2, catálogo, datas e quatro variáveis nos dois municípios responderam 200. O retorno `{horas, valor}` é normalizado somente após validação de unidades e valores; oito gráficos por painel usam horizontes relativos, temperatura já em °C, umidade em % e precipitação em kg/m². O horário da execução e o período de acumulação de chuva não são inferidos. Evidências e limites estão em [FINALIZACAO_INTEGRACOES.md](FINALIZACAO_INTEGRACOES.md).

A janela de colheita continua responsabilidade de Data Science. A ClimAPI não calcula esse resultado. O endpoint legado `/api/previsao` mantém sua heurística original, mas ela não é promovida a modelo homologado nem utilizada para preencher a nova tela de colheita.

### Gemini

O Next encaminha apenas o texto da pergunta ao Express, que autentica, limita a taxa e chama `generateContent` com chave privada no header. O perfil/contexto arbitrário enviado pelo navegador não define acesso e não é repassado como informação operacional. A integração segue o endpoint de [generateContent da Google](https://ai.google.dev/api/generate-content).

O assistente não recebe telemetria privada, não consulta banco por ferramentas e não afirma ter dados atuais. É informativo; não é um módulo de previsão agronômica. Timeout, erro HTTP, resposta vazia e ausência de chave geram indisponibilidade. Além dos testes controlados, chamadas reais com `gemini-3.6-flash` responderam 200 nos três perfis na validação posterior.

## Testes e evidências

| Verificação | Resultado |
|---|---|
| Backend Jest | **67 testes aprovados**, 4 suítes; MongoDB efêmero novo, sem usar bancos locais existentes |
| Frontend Node | **18 testes aprovados** |
| Frontend Vitest | **433 testes aprovados**, 38 arquivos; inclui falha/sucesso de cadastro persistido e CSRF |
| TypeScript | Aprovado |
| Next build | Aprovado |
| ESLint | Sem erros; 1 aviso existente sobre fonte no layout |
| Smoke inicial Next → Express → Mongo (execução anterior) | **35 verificações aprovadas**; 3 perfis, páginas, cookie, RBAC, CSRF, usuários e provedores sem chave |
| Desempenho HTTP local (smoke anterior) | Máximo **44 ms**; não mede navegador, concorrência, rede externa ou ambiente publicado |
| Preparação acadêmica atual | **88 verificações HTTP/DOM aprovadas**, em 22 visitas a páginas, com o banco existente preservado |
| Tempo das visitas HTTP/DOM atuais | Máximo **1.153 ms** no modo de desenvolvimento, incluindo parsing; não mede pintura no navegador |
| `npm audit --omit=dev` | **0 vulnerabilidades reportadas** em produção, nos dois projetos, na consulta realizada |
| Login no ambiente local | API health, login e páginas administrativas/qualidade responderam 200 |

O teste de componentes usa o modo mock de forma explícita para os testes visuais/lógicos existentes; o novo teste de cadastro ativa o modo API. O smoke usa build com modo API, Express real e banco isolado. Não confundir os 433 testes de UI com 433 consultas reais ao backend.

Evidências geradas: `backend/backend-pi-iot/reports/test-results.json` e `reports/smoke-http.json`. São resultados locais ignorados pelo Git. A instalação inicialmente falhou por disco cheio; os pacotes truncados foram restaurados por sobreposição e conferência de integridade quando aplicável. Não houve limpeza de diretórios do projeto nem execução de `npm ci`. O gerenciador de pacotes pode substituir dependências durante atualizações normais.

Comandos reproduzíveis:

```powershell
# Na pasta backend/backend-pi-iot
npm test
npm run test:report
# Ambiente de apresentação existente, sem limpar dados:
npm run seed:apresentacao
npm run verify:apresentacao
```

```powershell
# Na pasta frontend/Frontend-PI-IOT-feature-vale-sensing-frontend
npm run typecheck
npm test
npm run lint
npm run build
```

Os testes de API usam banco efêmero por padrão; nesta preparação, `MONGO_URI_TESTE` foi esvaziado explicitamente para não usar nenhum banco existente. O comando antigo `test:smoke` limpa um banco de teste local: ele não foi executado nesta preparação e não deve ser usado no banco da apresentação. Utilize `verify:apresentacao`, que não limpa coleções nem modifica contas, dispositivos, leituras ou alertas; acrescenta apenas logs normais de autenticação. A suíte não utiliza tokens reais de Gemini/ClimAPI.

## Matriz RF01–RF12

| Requisito | Estado e limite da verificação |
|---|---|
| RF01 — ESP32 → ThingSpeak | **Externo, não comprovado.** Firmware/hardware e publicação real não foram fornecidos/testados. |
| RF02 — leitura ThingSpeak | **Implementado e testado com provedor simulado.** Ingestão, deduplicação, falhas e concorrência; falta canal real. |
| RF03 — mercado | **Parcial.** Backend legado oferece cadastro/simulação em USD; painel informa indisponibilidade. Fonte real, conversão BRL e logística precisam de contrato; não inventados. |
| RF04 — persistência em nuvem | **Parcial.** MongoDB local persistente validado; Atlas, backup e nuvem não validados e sem deploy. |
| RF05 — tratamento dos dados | **Parcial.** Validação física, rejeição e agregação testadas; pipeline científico/qualidade avançada não homologado. |
| RF06 — janela de colheita | **Dependência Data Science.** Tela integrada retorna indisponibilidade; heurística legada não é evidência de modelo homologado. |
| RF07 — dashboard BI | **Integrado localmente.** Três painéis consultam API, com estados vazios e de falha. Testes HTTP e de componentes; inspeção visual real e fontes externas pendentes. |
| RF08 — autenticação/RBAC | **Implementado e testado localmente.** Login, cookie, perfis, bloqueio e revogação. Escopo por propriedade/organização não está modelado; não homologar isolamento entre produtores distintos. |
| RF09 — alertas | **Implementado e testado com dados de teste.** Transições e ações persistidas. Canal real e entrega externa de notificações não comprovados. |
| RF10 — histórico | **Integrado e testado localmente.** Filtros, agregações e persistência. Prazo de safra ainda é convenção de 120 dias. |
| RF11 — relatórios | **Integrado localmente.** Operação, acessos/segurança e resultado Jest; exportação PDF/CSV não implementada. |
| RF12 — usuários | **Integrado e testado.** Criar, editar e desativar com autorização; senha protegida e sessão revogada após desativação/perfil alterado. Recuperação de senha não implementada. |

## Matriz RNF01–RNF11

Interpretação baseada nos documentos presentes; a especificação oficial integral com critérios quantitativos de todos os RNFs não estava no pacote.

| Requisito | Evidência e pendência |
|---|---|
| RNF01 — escala | **Não homologado.** Sem teste de carga. ThingSpeak tem reserva por canal compartilhada no Mongo; cache ClimAPI e agendador ainda exigem planejamento para múltiplas instâncias. |
| RNF02 — credenciais protegidas | **Implementado no fluxo local.** Segredos server-side, exemplos sem chaves, JWT HttpOnly, origem verificada e testes de não exposição. Não equivale a auditoria completa de segurança. |
| RNF03 — disponibilidade | **Não homologado.** Health local 200; SLA, monitoramento, recuperação e ambiente publicado não medidos. |
| RNF04 — até 3 s | **Evidência local parcial.** Máximo HTTP de página 44 ms no smoke; navegador, acesso externo e concorrência não medidos. Chamadas externas têm timeout próprio maior que 3 s. |
| RNF05 — testes | **Verificado localmente:** 67 backend + 18 Node + 433 Vitest e 88 verificações HTTP/DOM aditivas; smoke anterior de 35 verificações registrado separadamente. Cobertura percentual e CI não medidos/implementados. |
| RNF06 — usabilidade | **Parcial.** Design e CSS preservados, testes de componentes/acessibilidade existentes aprovados; pesquisa com usuários e regressão visual em dispositivos reais pendentes. |
| RNF07 — operação sem nuvem | **Verificado localmente.** Mongo persistente e modo demonstrativo/simulador disponíveis; download inicial do binário/dependências exige rede. |
| RNF08 — LGPD | **Não homologado.** Sessão e RBAC presentes; faltam definição de controlador/base legal, retenção, direitos dos titulares e isolamento por propriedade. Logs contêm dados pessoais de acesso. |
| RNF09 — modularidade | **Preservada e ampliada.** Rotas, serviços, modelos, contratos e adaptador de dados separados. |
| RNF10 — RBAC leve | **Parcial.** JWT + checagem curta do usuário para revogação. Esta versão faz uma consulta por requisição autenticada; overhead sob carga não medido. |
| RNF11 — limites ThingSpeak | **Consulta verificada**, inclusive concorrência: reserva atômica por canal e intervalo ≥16 s. Publicação pelo ESP32 e quota efetiva do plano real continuam externas. |

## Funcionalidades demonstrativas e dependências restantes

As rotas legadas `/`, `/monitoramento`, `/dispositivos`, `/historico` e `/alertas` ainda usam mocks e estão identificadas como protótipo demonstrativo. As rotas `/produtor`, `/analista` e `/admin` são o fluxo integrado em modo API. `/perfil` agora consulta a conta verificada no servidor; `/configuracoes` altera apenas a aparência local e não escolhe permissões. O seletor demonstrativo foi substituído por saída de conta nesse modo.

Login e logout recarregam a página para reiniciar os providers e não manter dados da sessão anterior. O sino de notificações não exibe as notificações fixas demonstrativas em modo API; entrega por push/e-mail continua indisponível. As ocorrências reais devem ser consultadas no painel de alertas.

Os painéis podem exibir simulações vindas do banco quando `SIMULAR=true` ou quando já há registros simulados. Isso é identificado nos envelopes/avisos. Alterar para `SIMULAR=false` não apaga registros anteriores. A rotina de mercado legada ainda gera dados demonstrativos; o novo painel de mercado não os promove a preços reais.

ClimAPI e Gemini foram validados em rede na etapa posterior. Falta cadastrar um canal ThingSpeak físico real. O horário exato da execução e a acumulação de precipitação ClimAPI permanecem sem inferência. Falta o módulo de Data Science para janela de colheita e o contrato da fonte de mercado/logística. Classificação de anomalias e completude permanecem sem inferências arbitrárias.

Dependências de desenvolvimento ainda possuem alertas de auditoria (a última instalação reportou 20 no backend, incluindo 1 alto, e 8 moderados no frontend). A consulta de produção ficou zerada. Isso deve ser revisado antes de automatizar testes com entradas não confiáveis; nenhuma atualização forçada de versão principal foi aplicada. Os runners também emitem avisos existentes de jsdom/React e fonte, sem falhas de testes.

Não houve deploy, publicação, exclusão de arquivos de código ou commit. O seed acadêmico acrescentou dados sem apagar ou limpar nenhum banco existente; os testes de escrita usaram um MongoDB efêmero novo. Nenhum serviço externo recebeu credenciais de produção nesta validação.



Verificação adicional: busca dos valores privados configurados no backend dentro de .next/static encontrou **0 correspondências**. O teste não imprime os valores e não substitui uma auditoria completa de segredos.

