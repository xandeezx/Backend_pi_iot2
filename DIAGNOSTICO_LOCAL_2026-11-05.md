> DIAGNÓSTICO INICIAL, preservado como histórico. Os bloqueios abaixo foram tratados depois. Para o estado atual, consulte [VALIDACAO_E_INTEGRACOES.md](VALIDACAO_E_INTEGRACOES.md).

# Diagnostico local — 05/11/2026

Esta auditoria registra uma verificacao parcial. Nao constitui homologacao. Nenhum deploy ou seed foi executado e nenhum arquivo foi apagado pelo agente.

## Evidencias executadas
- Node v24.15.0; npm 11.12.1.
- Backend npm test: 22 testes unitarios passaram; 24 testes de API falharam no setup porque MongoMemoryServer nao iniciou (fassert). O teardown tambem tentou acessar uma conexao indisponivel. Nao interpretar essas falhas como 24 defeitos funcionais comprovados.
- Frontend test:unit: 18 passaram.
- Frontend typecheck e test:components: nao executaram, pois tsc e vitest nao estavam disponiveis.
- npm install --ignore-scripts no frontend: falhou com ENOSPC. A instalacao pode estar parcial. npm tambem reportou incompatibilidade de peer dependency entre TypeScript 7 e typescript-eslint (requer <6.1).
- Conexao usando MONGO_URI existente, sem imprimir a URI: MongooseServerSelectionError / ECONNREFUSED. Nao houve escrita de dados. Consulta Get-Service nao retornou servico MongoDB.
- Exemplo frontend aponta BACKEND_API_URL para 3001; Express usa 3333 por padrao. Alterar somente URL nao integra os contratos.

## Funcionalidades e dependencias
Os 17 metodos de lib/data/source.ts continuam retornando mockDataSource. Os paineis produtor, analista e administrador e o login sao demonstrativos. A selecao de perfil no navegador nao e uma autorizacao. Nao usar dados privados nesse fluxo.

O Express implementa JWT/RBAC, usuarios, dispositivos, ingestao, alertas, historico, mercado e previsao. Sua integracao fim a fim com os paineis nao foi implementada nesta verificacao. A previsao e heuristica; mercado inclui simulacao/cadastro manual.

ThingSpeak: implementacao REST existente, campos 1–5 e intervalo minimo configurado de 16 segundos. Sem canal configurado no backend inspecionado e sem validacao com hardware/canal real. Gemini: chamada server-side existente no Next; nao validada com credencial. Embrapa: conector generico existente; falta escolher o produto e seu contrato oficial. Variaveis dessas integracoes nao foram encontradas no ambiente carregado do backend; isso nao comprova ausencia em outros ambientes. Segredos nao foram impressos.

## Matriz RF
| ID | Estado / evidencia e pendencia |
|---|---|
| RF01 | Externo: ESP32 -> ThingSpeak exige hardware/canal e teste real. |
| RF02 | Codigo de consulta existente; teste integrado bloqueado por MongoDB. |
| RF03 | Parcial: mercado simulado/manual, fonte real pendente. |
| RF04 | Bloqueado: MongoDB configurado recusa conexao; nuvem nao validada. |
| RF05 | Parcial: tratamento de leituras existente, unidade passou; pipeline integrado pendente. |
| RF06 | Parcial: previsao heuristica existente, sem homologacao cientifica ou painel integrado. |
| RF07 | Demonstrativo: tres paineis usam mocks. |
| RF08 | Parcial: JWT/RBAC no Express; login e perfil do frontend demonstrativos. |
| RF09 | Parcial: servicos/maquina de alertas; fluxo ponta a ponta pendente. |
| RF10 | Parcial: endpoints de historico existentes; painel usa mocks. |
| RF11 | Parcial: endpoints e telas; geracao integrada nao comprovada. |
| RF12 | Parcial: rotas de usuarios e interface; integracao pendente. |

## Matriz RNF
Interpretacao baseada nos READMEs e documentos disponiveis; conferir com a especificacao oficial completa antes de homologar.

| ID | Estado / evidencia e pendencia |
|---|---|
| RNF01 | Escala nao medida; exige teste de carga e arquitetura de agendadores. |
| RNF02 | Parcial: credenciais no servidor; falta validar bundle, logs e integracoes reais. |
| RNF03 | Disponibilidade nao medida; sem deploy autorizado. |
| RNF04 | Meta de ate 3 s nao medida; build e E2E pendentes. |
| RNF05 | Parcial: 40 testes unitarios passaram; API, componentes e cobertura pendentes. |
| RNF06 | Usabilidade nao validada com usuarios nem navegacao visual nesta execucao. |
| RNF07 | Parcial: simulador existente; MongoDB local indisponivel. |
| RNF08 | LGPD nao homologada; escopo, retencao e autorizacao precisam de validacao. |
| RNF09 | Estrutura modular presente; revisao completa pendente. |
| RNF10 | JWT carrega perfil; revogacao e alteracoes de permissao exigem revisao. |
| RNF11 | Minimo 16 s configurado; teste integrado de intervalo nao executou. |

## Continuacao necessaria
1. Liberar espaco ou indicar outra pasta/unidade autorizada. Nao apagar arquivos sem autorizacao.
2. Reparar instalacao do frontend, alinhar TypeScript com ferramentas e executar typecheck, componentes, lint e build.
3. Disponibilizar MongoDB persistente e diagnosticar MongoMemoryServer; nao usar banco real nos testes que apagam dados.
4. Implementar sessao por cookie HttpOnly no Next, proxy autenticado para Express e adaptacao dos 17 contratos sem fallback silencioso para mocks.
5. Conectar acoes de usuarios/alertas, filtros e relatorios ao backend; preservar estilos existentes e verificar tres perfis.
6. Definir produto Embrapa e fornecer credenciais somente via arquivos locais de ambiente. Validar Gemini e ThingSpeak por contratos e testes de falha antes da consulta real.
7. Atualizar esta matriz com evidencias de testes e separar dado real, simulado e indisponivel por resposta.

