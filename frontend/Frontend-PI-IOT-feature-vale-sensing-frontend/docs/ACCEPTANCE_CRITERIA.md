# Critérios de aceitação

Formato: **Dado / Quando / Então**. Itens marcados **[hoje]** já são verificáveis no build atual; os demais valem para funcionalidades **planejadas** e ainda não existem.

## Estado atual (verificável hoje)

| ID | Critério | Situação verificada |
|---|---|---|
| A1 | Dado qualquer rota válida, nos 3 viewports e 2 temas, então não há rolagem horizontal **[hoje]** | 0 overflow nas rotas válidas |
| A2 | Dado qualquer rota válida, então o console não tem erros nem warnings **[hoje]** | Limpo (só 404 intencionais geram aviso de recurso) |
| A3 | Dado o tema claro salvo, quando abro qualquer rota, então o tema persiste **[hoje]** | **Falha** em `/dispositivos/XYZ` (F1) |
| A4 | Dado qualquer tela, então existe um `h1` acessível em todo viewport **[hoje]** | **Falha** na Visão Geral mobile (F9) |
| A5 | Dado um tooltip de gráfico, então ele fica inteiro dentro da viewport **[hoje]** | **Falha** no tooltip de evento do Histórico no mobile (F2) |
| A6 | Dado um alerta, então ele segue pendente → reconhecido → tratamento → resolvido ou falso, um expandido por vez **[hoje]** | Passa |
| A7 | Dado `?state=` em produção, então é ignorado **[hoje]** | Passa |

## Funcionalidades planejadas

1. **Três painéis.** Dado um perfil simulado, quando abro o painel, então vejo apenas as seções desse perfil, com banner "perfil simulado, sem autenticação real".
2. **Navegação por perfil.** Dado perfil X, então sidebar, rail e navegação mobile mostram os mesmos itens, na mesma ordem lógica; no mobile, até 5 itens mais "Mais".
3. **Dados com procedência.** Dado um valor exibido, então a interface mostra origem, período e se é real, demonstrativo, desatualizado ou indisponível; dado demonstrativo nunca aparece como real.
4. **Janela de colheita e exportação.** Dado que a previsão vem de outra camada, quando ela não existe, então a tela diz que não há previsão e por quê, sem inventar um valor.
5. **Alerta de oportunidade (RF09).** Dado um alerta, então ele diz o que aconteceu e o impacto; o que fazer só aparece quando há fonte, senão "conteúdo a definir".
6. **Integração Embrapa (quando houver).** Dado que a API falha ou limita, então o restante do painel funciona, a seção mostra erro com "Tentar novamente" e nenhuma chave aparece no cliente.
7. **Assistente de IA.** Dado qualquer modo, quando não há dados suficientes, então ele diz isso e não inventa números; toda resposta com número cita fonte, período e status do dado.
8. **Acessibilidade.** Dado qualquer tela, então todo controle é alcançável por teclado com foco visível, alvos de toque no mobile têm 44 px, e o contraste de texto é ≥ 4,5:1.

## Rastreabilidade (resumo)

| Requisito | Verificação | Nível |
|---|---|---|
| RF07 | Overflow, console, tooltips, estados e regressão visual nos 3 viewports e 2 temas | E2E |
| RF08 | Matriz perfil × rota e ação | Componente, E2E |
| RF09 | Máquina de estados dos alertas (propriedades) e fluxo completo | Unitário, E2E |
| RF10 | Filtros do Histórico e leitura de valores | Componente, E2E |
| RNF04 | Tempo de carga por rota (referência: até 3 s) | E2E |
| RNF05 | Cobertura em módulos críticos | CI |
| RNF06 | Teste de usabilidade com usuários não técnicos | Manual |
| RNF11 | Nenhuma chamada ao mesmo canal em menos de ~15 s | Unitário com timers falsos |

Não há runner de testes no repositório hoje; a escolha de ferramentas é decisão pendente (ver `DECISIONS.md`).
