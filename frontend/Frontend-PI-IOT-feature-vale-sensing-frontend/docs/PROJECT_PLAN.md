# Plano do projeto

## Fases

| Fase | Conteúdo | Estado |
|---|---|---|
| **0 — Auditoria e preparação** | Auditar frontend, avaliar Embrapa, planejar perfis e assistente, README, backlog | Concluída com ressalvas (8 entregas aprovadas, 1 bloqueada: Embrapa). Aguarda aprovação humana. |
| 1 — Estrutura dos três painéis | Experiências de Produtor, Analista e Administrador com dados demonstrativos | **Implementada, em auditoria independente.** Autorizada pelo usuário. Só frontend, dados simulados, perfil simulado. Ver `DECISIONS.md` (Fase 1) e `BACKEND_CONTRACTS.md`. |
| 2 — Dados agrícolas | Manga e uva, clima, vegetação, histórico, contratos com Cloud e Data Science | Não iniciada |
| 3 — Integrações Embrapa | Credenciais, integrações aprovadas, tokens no servidor | **Bloqueada** (sem acesso à documentação oficial nem credenciais) |
| 4 — Assistente de IA | Interface, conhecimento agrícola, consultas aos dados | Depende de decisão do professor (assistente não consta nos requisitos) |
| 5 — Validação geral | Testes, responsividade, segurança, acessibilidade, demonstração | Não iniciada |

Regra de governança: uma fase reprovada não libera a seguinte, e nenhum agente aprova a própria entrega.

## Estado dos requisitos oficiais (auditoria do frontend)

Dos 23 requisitos: 1 implementado, 5 parciais, 6 ausentes no frontend, 6 fora do escopo, 3 dependem de integração, 2 sem como comprovar. Os 6 ausentes são RF03, RF06, RF08, RF09, RF11 e RF12. Detalhes na auditoria de requisitos entregue à parte.

## Backlog priorizado do frontend

**P0 — antes de iniciar painéis**
1. ~~Corrigir F1 (tema na 404) e F9 (`h1` na Visão Geral mobile)~~ **Feito na Fase 0.1.**
2. ~~Corrigir o NaN do gráfico~~ **Feito na Fase 0.1.**
3. ~~Substituir `next lint` por ESLint CLI; proteger `.env*`~~ **Feito na Fase 0.1.**
4. Camada de dados por contratos, com adapter `mock` mantendo os valores atuais. **Só proposta (`docs/DATA_LAYER_PROPOSAL.md`); aguarda aprovação.**
5. ~~Atualizar o Next 16.4.0 (vulnerabilidade crítica)~~ **Feito na Fase 0.2** (16.4.5; ver `DECISIONS.md` D9).

**P1**
5. Navegação por configuração e por perfil simulado, com banner de demonstração.
6. Estados reais (loading, erro, vazio, stale) em Monitoramento, Dispositivos e Alertas.
7. F2 (tooltip de evento cortado no mobile) e decisão sobre F3 (valores no Histórico).
8. Linguagem para não técnicos: tirar jargão (ESP32, DHT22, dBm, p.p./h) da frente; trocar o texto fixo "atualizado às 09:42".
9. Generalizar `TimeSeriesChart` (várias séries, eixo por data, lacunas, intervalo de previsão) e `BulletRow` (unidade e escala).

**P2**
10. Painéis Produtor, Analista e Administrador (um por vez).
11. Testes (runner, unitário da máquina de alertas e do histórico, E2E).
12. Dívida visual: remover o DOM duplicado desktop/mobile, `next/font`, otimizar o hero, headers de segurança.
13. Alvos de toque de 44 px, foco da busca, skip-link, contraste do tema claro (depende de decisão P9).

## Dependências de outras equipes

| Equipe | O que precisa entregar |
|---|---|
| IoT | Formato do canal ThingSpeak (campos, unidade, intervalo) |
| Cloud | Contratos REST reais, BFF, hospedagem de segredos, política de cache (~15 s por canal) |
| Data Science | Modelo e formato da janela de colheita, dados de mercado, definição de "safra", critérios de alerta |
| Segurança | Autenticação real, RBAC, política de chaves, LGPD, relatórios de segurança |
| Qualidade | Runner de testes, critérios de RNF05, relatório de testes (RF11) |
| Embrapa/integrações | Credenciais AgroAPI e liberação de rede para validar a documentação oficial |

## Riscos principais

1. Perfil simulado ser confundido com segurança real.
2. Segredos no código por ausência de `.env*` no `.gitignore`.
3. Acoplamento das views ao mock: a troca por API real toca 7+ arquivos sem a camada de dados.
4. Dados fictícios inconsistentes (24/26/128/7) ou texto fixo que parece dado vivo, numa banca.
5. Integrações Embrapa dependem de credenciais e acesso à documentação que hoje não existem.
