# Dependências de outras disciplinas

O frontend **não** tenta resolver estes itens. Cada um fica aguardando a equipe indicada.

| # | Pendência | Equipe | O que o frontend precisa receber | Onde aparece hoje |
|---|---|---|---|---|
| 1 | Comparação com o período anterior no Histórico do Analista | Data Science | Série do período anterior no contrato `HistoricalAnalysis` | `/analista/historico` informa que a comparação não está disponível |
| 2 | Clima por área (propriedade) no Produtor | Data Science / Cloud | Dados de clima por propriedade e filtro por propriedade no `DataSource` | `/produtor/clima` mostra a média das áreas da cultura |
| 3 | Critérios e faixas de colheita; classificação dia a dia da janela | Equipe agronômica / Data Science | Modelo, formato e critérios da janela | `/produtor/colheita` mostra janela e fatores como exemplo, com `DemoTag` |
| 4 | Critério de detecção de anomalias; definição de "safra" | Data Science | Critério e período oficial | `/analista/historico` (texto "critério a definir") |
| 5 | Dados de mercado, preços, demanda e logística reais | Data Science / Cloud | Fonte, formato e licença | `/analista/mercado`, tudo simulado e identificado |
| 6 | Autenticação real, perfis, RBAC, LGPD, relatórios de segurança reais | Segurança / Cloud | Fluxo de login, política de permissões, contratos | `/login` é tela demonstrativa (não valida credencial); seletor de perfil é simulação; `/admin/perfis` e relatório de segurança são demonstrativos |
| 7 | Contratos e dados reais (ThingSpeak, dispositivos, usuários, eventos) | Backend / IoT / Cloud | Endpoints reais, formato do canal, cache | `lib/data` com adapter mock; ver `docs/BACKEND_CONTRACTS.md` |
| 8 | Integração Embrapa | Equipe / Embrapa | Credenciais, documentação oficial, rede liberada | Não implementada |
| 9 | Assistente de IA | Professor / IA / Segurança | Aprovação específica, provedor e modelo, política de dados, backend/BFF para segredos | Interface pronta e **sem IA** (`docs/ASSISTANT_INTEGRATION.md`); só o adaptador real falta |
| 10 | Tokens de cor (P9) | Design | **Aprovado pelo responsável pelo projeto em 2026-11-05**; a equipe de Design pode ajustar depois | Valores em `styles/tokens.css` (ver `docs/P9_DESIGN_TOKENS.md`) |
| 11 | Notificações reais (eventos, canal, preferências) | Cloud / Data Science | Fonte e contrato dos eventos, regras de alerta, canais | Central demonstrativa (`docs/NOTIFICACOES.md`) com conteúdo fixo |
