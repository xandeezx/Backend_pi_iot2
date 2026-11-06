# Fase 1 — Especificação de UX/UI dos painéis

Autor da especificação: Agente 02 (UX/UI). Auditada pelo Agente Mestre: **aprovada com ressalvas**.

## Emendas do Agente Mestre (têm precedência sobre o texto abaixo)

1. **Sem exportação de CSV.** O pedido da Fase 1 fala em "informações relacionadas à exportação" no contexto da **exportação das frutas** (condições de embarque, demanda, janela). Exportar arquivos não foi solicitado; ignore todo item "Exportar CSV" e a seção C.4. O bloco "Exportação" do painel do Produtor mostra informações demonstrativas de exportação das frutas (ver `getHarvestOutlook`).
2. **Faixa de aviso permanente.** Sem botão "Entendi" nem `sessionStorage`: a identificação de perfil e de dados demonstrativos fica sempre visível.
3. **Sem propagação de `?cultura=` pela navegação lateral/inferior nesta fase.** Cada tela do Produtor tem seus chips de cultura (links reais) e preserva os demais parâmetros ao trocar. A persistência entre telas fica como melhoria futura.
4. **Grupo "Operação" visível** (não recolhido) na sidebar; no mobile ele fica no sheet "Mais".
5. **Rótulos de navegação adotados:** Produtor — Início, Clima, Colheita, Avisos; Analista — Visão geral, Histórico, Manga × Uva, Mercado e logística, Qualidade dos dados; Admin — Painel, Dispositivos, Usuários, Perfis, Relatórios.
6. **Citações de linha da seção E (shell atual) não são confiáveis**: os arquivos do shell estavam sendo reescritos em paralelo. Use-as só como descrição.
7. Nenhum limiar, previsão ou preço é real; tudo que a especificação chama de janela, mercado e logística é demonstrativo e deve ser identificado como tal na interface.

---

# AGENTE 02 (Fase 1) — Especificação de UX/UI dos três painéis

## 0. Ressalvas de evidência
- **Servidor :3100 fora do ar** (`curl` devolveu `000`; não reiniciei, conforme a regra). **Não capturei screenshots.** Nenhuma afirmação visual abaixo foi vista em tela nesta rodada. O Mestre deve religar o :3100 e pedir as capturas (1440 e 390) das 5 telas.
- Li `PHASE1_PLAN.md`, `AGENT_REPORTS.md`, `DECISIONS.md`, `tokens.css` e os componentes citados. Não li por inteiro `README.md`, `PROJECT_PLAN.md`, `app.css` (só medias/alvos por grep) nem os views `Monitor/Devices/History`.
- Tudo marcado **EXISTE** foi conferido por arquivo. Tudo marcado **PROPOSTA** é minha recomendação. Wireframes, microcopy e agrupamentos são proposta.
- A interface não deve trazer nenhum limiar agronômico, nenhuma previsão e nenhum preço reais. Onde faltar fonte, o texto é "Conteúdo a definir".

---

## A) Princípios e padrões comuns

### A.1 Os três perfis (PROPOSTA)
| Perfil | Quem é | Pergunta-mãe | Tom |
|---|---|---|---|
| Produtor | Pessoa não técnica, olha no celular, tem pouco tempo | "Está tudo bem na minha lavoura? Preciso fazer algo hoje?" | Frases curtas, voz direta, sem sigla. Verbo no infinitivo para o que observar. |
| Analista | Explora, compara, exporta | "O que mudou, onde e por quê? Posso confiar nesse dado?" | Neutro e técnico, com unidade e fonte sempre visíveis. |
| Administrador | Opera e cuida da rede | "O que está fora do ar e quem tem acesso?" | Operacional e objetivo. Termos técnicos permitidos (ID do dispositivo, firmware). |

### A.2 Padrões comuns
1. **Hierarquia por tela:** `h1` único (PageHeader). Logo abaixo, uma faixa de contexto (aviso de demonstração + filtros). Depois a **resposta principal** (1 bloco), depois detalhes. Cada tela tem no máximo 1 ação primária (botão terracota).
2. **Faixas, não cartões.** O design existente usa bandas com borda e divisores (`--vs-border`, `--vs-divider`), e `Metric` não é um cartão isolado (`Metric.tsx:22-33`). Regra: seção = banda com `SectionHeader` (h2) + conteúdo. Evitar grade de cartões iguais. Um cartão só existe quando a unidade é clicável e independente (alerta, propriedade). `MetricStrip` com N colunas separadas por divisor substitui "N cartões de KPI".
3. **Linguagem:** pt-BR, sem anglicismo ("Dashboard" vira "Painel"; "Status" vira "Situação"). Números com vírgula decimal e unidade por extenso no Produtor ("28,4 °C"). Datas "5 nov", horas "09:42".
4. **Selo "Demonstração" (`DemoTag`).**
   - Aviso de faixa no topo de **cada** painel (ver A.3). Esse aviso existe uma vez por página, não por bloco.
   - `DemoTag` com o texto **"Demonstração"** em todo bloco que tenha número, gráfico, previsão, janela, mercado, logística, relatório ou usuário. O texto nunca abrevia para "Demo" sozinho.
   - Na exportação (CSV/PDF simulado), a 1ª linha é "DADOS DEMONSTRATIVOS — NÃO REPRESENTAM A REALIDADE".
5. **Perfil é simulação.** Seletor no cabeçalho (Agente 01). Rótulo fixo "Perfil de demonstração" e, ao abrir, a nota "Troca só a visão da tela. Não há login nem permissão real." Nunca usar as palavras "entrar", "sessão" ou "acesso concedido".
6. **Estados de bloco (padrão único, reutilizar `StateView`; `StateView.tsx:5-10`):**
   | Estado | Aparência | Microcopy padrão |
   |---|---|---|
   | Carregando | Skeleton com a geometria final (`StateView.tsx:17`, `Metric` loading `:11-18`); nunca spinner de tela cheia | `aria-label="Carregando dados"` |
   | Vazio | Mensagem + o que fazer | "Sem dados para este filtro. Tente outro período ou outra cultura." |
   | Erro | `role="alert"` + botão | "Não foi possível carregar este bloco. [Tentar novamente]" |
   | Desatualizado | Valor em `--vs-text-3` + legenda `--vs-warn` (`Metric.tsx:27,29`) | "Atualizado há 3 h · pode estar defasado" |
   - O **erro é por bloco**, não derruba a página (o `error.tsx` do painel só cobre falha total).
   - A decisão de tela "sem dado" usa texto, nunca só cor.
7. **Tema.** Só tokens `--vs-*` (`tokens.css:5-47`), sem hex literal. Escuro e claro obrigatórios. Cor nunca é o único canal: severidade e estado levam forma (`vs-shape`: dot/tri/sq, ver `CompositionBar.tsx:3,18`) e texto. Série de gráfico: cor + dash + rótulo direto no fim da linha.
8. **Acessibilidade comum.** Alvo mínimo 44 px (mobile já força chip e paginação em `app.css:442-449`; **LACUNA conhecida: `.vs-btn` e `.vs-btn-text` ficam em 40 px**, `app.css:495-496`; os formulários do Admin devem sobrescrever para 44). Foco visível `:focus-visible` 2 px terracota (`app.css:10`). Ordem de leitura = ordem visual. Todo gráfico tem `role="img"` + resumo em texto e/ou tabela alternativa (`<details>` "Ver como tabela"). Movimento respeita `prefers-reduced-motion` (`app.css:499`).
9. **Contraste conhecido (EXISTE, risco):** o tema claro tem pares abaixo de 4,5:1 (P9 em `DECISIONS.md:37`; QA F8). A spec evita colocar texto pequeno em `--vs-text-muted` (`#716961` sobre `#f5f3ee`) e `--vs-warn` claro (`#94650f`) em fundo `--vs-raised`; para texto de ajuda de 12 px usar `--vs-text-2`/`--vs-text-3`. Medição fica para o QA.

### A.3 Faixa de aviso por painel (microcopy exata, PROPOSTA)
- **Produtor:** "Demonstração · Os números e a janela de colheita mostrados aqui são simulados. Ainda não vêm das suas lavouras."
- **Analista:** "Demonstração · Séries, comparações, preços, demanda e logística são simulados. Servem para testar a tela, não para decidir."
- **Admin:** "Demonstração · Usuários, perfis e eventos são fictícios e só existem nesta sessão do navegador. Nada é salvo e não há controle de acesso real."
- A faixa usa `--vs-info`, ícone "i", texto + borda esquerda (não só cor), com botão **"Entendi"** que recolhe só na sessão (`sessionStorage`, com try/catch; sem o storage, a faixa continua visível). Recolhida, vira um `DemoTag` fixo ao lado do título. O aviso **nunca some por completo**.

---

## B) As 15 rotas

Convenções de wireframe: `[ ]` botão; `▸` link; `≋` gráfico; `═` divisor de banda. Filtros ficam na URL: `?cultura=manga|uva`, `?periodo=7d|30d|safra`, `?propriedade=<id>`.
Dados semânticos: **PROP** propriedades demo; **DISP** dispositivos; **SERIE** séries por período e período anterior; **JANELA** janela de colheita demo com fatores; **ALERTA** alertas clima/sensor/sistema + histórico de notificações; **ANAL** médias, anomalias, comparação, mercado, qualidade; **ADM** usuários, perfis, eventos, relatórios simulados.
`ChipLink` = chip que navega com `?param=` (link real, `aria-current`), ao contrário de `FilterChip`, que é `<button aria-pressed>` e só muda estado local (`FilterChip.tsx:4-6`).

### Esqueleto comum de toda tela (A+B)
`PageHeader` (h1 + subtítulo; seletor de perfil) → faixa de aviso (A.3) → barra de filtros (ChipLink) → blocos. Em todas as telas: loading/erro por bloco como na A.2.6.

---
### B.1 `/produtor` — "Início"
- **Título:** "Início" · **Subtítulo:** "Como estão suas lavouras agora · {cultura}"
- **Decisão:** "Hoje preciso agir em algo?"
- **Filtro:** `?cultura=` (ChipLink: Manga | Uva; padrão Manga, decisão P12 pendente — sinalizar no chip "padrão para demonstração").
```
┌ Início ─ Como estão suas lavouras agora · Manga ───────── [Perfil: Produtor ▾][🌙]┐
│ ⓘ Demonstração · números simulados...                              [Entendi]      │
│ Cultura: (Manga) ( Uva )                                                          │
│═══════════════════════════════════════════════════════════════════════════════════│
│ SITUAÇÃO DE HOJE                                             [Demonstração]       │
│ Tudo certo / 2 pontos de atenção     ▸ Ver alertas                                │
│═══════════════════════════════════════════════════════════════════════════════════│
│ AGORA (média das áreas)  Temp 28,4 °C │ Umidade do ar 67 % │ Solo 41 % │ Luz 82 % │
│═══════════════════════════════════════════════════════════════════════════════════│
│ CONDIÇÕES DE COLHEITA [Demonstração]        │ SUAS ÁREAS                          │
│ 5 dias: ✓ ✓ ! ✓ ✕  ▸ Ver detalhes          │ Fazenda Aurora   Manga  Tudo certo  │
│ (WindowTimeline compacta)                   │ Sítio Boa Vista  Manga  1 atenção   │
│═══════════════════════════════════════════════════════════════════════════════════│
│ ÚLTIMOS AVISOS   ▸ Ver todos                                                      │
└───────────────────────────────────────────────────────────────────────────────────┘
```
- **Tablet (1024, rail 64):** igual, "Condições" e "Suas áreas" empilham quando < 900 px de conteúdo. **Mobile 390:** 1 coluna na mesma ordem; `MetricStrip` vira 2×2; a linha do tempo da colheita rola horizontalmente com snap (alternativa: lista vertical "Seg ✓ · Ter ✓…"); chips de cultura 44 px.

**Blocos na ordem:**
1. **Situação de hoje** — frase única derivada de ALERTA (contagem de alertas abertos, por severidade). Componente: `SectionHeader` + texto grande + `SeverityPill`. Estados: vazio = "Nenhum aviso aberto. Tudo certo por enquanto." (tom ok + forma); erro = "Não foi possível verificar os avisos agora. [Tentar novamente]"; desatualizado = "Última verificação há 3 h". Interação: link "Ver avisos" → `/produtor/alertas`.
2. **Agora nas suas áreas** — `MetricStrip` com 4 colunas: "Temperatura", "Umidade do ar", "Umidade do solo", "Luz". Dado: média de DISP da cultura. Solo só de alguns dispositivos → legenda "média de {n} de {m} pontos de medição"; se nulo, valor "—" + "Sem medição de solo nesta cultura" (`Metric state="no-data"`, `Metric.tsx:27`). Cada coluna tem `DemoTag`. Reutiliza `Metric`/`Sparkline` onde couber.
3. **Condições de colheita (resumo)** — `WindowTimeline` compacta com os próximos 5 dias + link "Ver detalhes" → `/produtor/colheita`. Texto fixo (ver C.3). Estados: vazio = "Ainda não há condições para esta cultura. Conteúdo a definir."
4. **Suas áreas** — lista (não cartões): nome, cultura, situação (`StatusPill` + texto), "Atualizado há X". Clique abre `/produtor/clima?propriedade=<id>`. Vazio: "Nenhuma área cadastrada para esta cultura."
5. **Últimos avisos** — 3 itens compactos (reuso do padrão `AlertCompact`, `AlertRow.tsx:28-38`, mas com `href` para `/produtor/alertas#id`; **não** para `/alertas?open=`).
- **Troca de cultura:** ver C.2.

---
### B.2 `/produtor/clima` — "Clima nas áreas"
- **Subtítulo:** "Temperatura, umidade e luz · {cultura} · {período}"
- **Decisão:** "O clima das minhas áreas está dentro do normal da semana?"
- **Filtros:** `?cultura=`, `?periodo=7d|30d|safra`, `?propriedade=` (ChipLink; "Todas as áreas" padrão).
```
┌ Clima nas áreas ─ Temperatura, umidade e luz · Manga · 7 dias ────────────────────┐
│ ⓘ Demonstração...                                                                 │
│ Cultura (Manga)(Uva)   Período (7 dias)(30 dias)(Safra)   Área [Todas ▾]          │
│═══════════════════════════════════════════════════════════════════════════════════│
│ RESUMO DO PERÍODO   Temp média 28,1 °C ↑0,6 │ Umid. 66 % ↓2 │ Solo 41 % │ Luz   │
│                     (em relação ao período anterior)             [Demonstração]   │
│═══════════════════════════════════════════════════════════════════════════════════│
│ TEMPERATURA  ≋ linha do período + linha tracejada "período anterior"             │
│ ▸ Ver como tabela                                                                  │
│═══════════════════════════════════════════════════════════════════════════════════│
│ UMIDADE DO AR ≋        │ UMIDADE DO SOLO ≋ (só áreas com medição)                  │
│═══════════════════════════════════════════════════════════════════════════════════│
│ POR ÁREA  tabela simples: Área · Temp · Umid. ar · Solo · Luz · Atualizado         │
│                                                          [Exportar CSV]            │
└───────────────────────────────────────────────────────────────────────────────────┘
```
- **Tablet/mobile:** gráficos em coluna única, uma altura de 200 px no mobile; "Por área" vira cartões (DataTable); o filtro de área vira `SelectField` com rótulo visível.

**Blocos:**
1. **Resumo do período** — `MetricStrip` (4 colunas); delta com seta + texto "mais quente/mais úmido que o período anterior". Dado: SERIE (média e período anterior). Estados completos (A.2.6).
2. **Temperatura** — `MultiLineChart`: série atual + "Período anterior" tracejada; legenda `Legend`; tooltip com valor e unidade; anomalias do ANAL **não** aparecem aqui (só no Analista). Alternativa em texto: "Temperatura média de 28,1 °C; mínima de X em {dia}; máxima de Y em {dia}" gerado dos dados; botão "Ver como tabela".
3. **Umidade do ar e Umidade do solo** — dois `MultiLineChart` pequenos. Solo vazio: "Nenhuma área desta seleção mede umidade do solo." (não esconder o bloco).
4. **Por área** — `DataTable` (ordenável; vira cartões no mobile). Colunas: Área, Temperatura, Umidade do ar, Umidade do solo, Luz, Atualizado. Linha clicável não é necessária; o `Atualizado` usa texto "há 2 min" + indicador `ReliabilityTag` (`ReliabilityTag.tsx:4-7`) traduzido (ver C.1).
5. **Exportar** — botão "Exportar CSV (demonstração)". Ver C.4.
- **Faixas de referência:** **não** desenhar faixa "ideal" nem limite. Texto de ajuda sob o gráfico: "Faixas ideais para {cultura}: conteúdo a definir com a equipe agronômica."

---
### B.3 `/produtor/colheita` — "Colheita"
- **Subtítulo:** "Condições dos próximos dias para {cultura} · demonstração"
- **Decisão:** "Quais dias parecem melhores para planejar a colheita?"
- **Filtros:** `?cultura=`, `?propriedade=`.
```
┌ Colheita ─ Condições dos próximos dias · Manga · demonstração ────────────────────┐
│ ⚠ Demonstração · Não é recomendação. Os critérios ainda serão definidos.          │
│ Cultura (Manga)(Uva)    Área [Todas ▾]                                            │
│═══════════════════════════════════════════════════════════════════════════════════│
│ PRÓXIMOS 7 DIAS   Qui 6   Sex 7   Sáb 8   Dom 9   Seg 10  Ter 11  Qua 12          │
│                    ✓       ✓       !       ✓      ✕       –       +               │
│ Legenda: ✓ Favorável  ! Atenção  ✕ Desfavorável  – Sem informação  + Janela        │
│═══════════════════════════════════════════════════════════════════════════════════│
│ DIA SELECIONADO: Sáb 8  — Atenção          [Demonstração]                          │
│ Fator            Situação        Observação                                        │
│ Temperatura      Favorável       Valor demonstrativo                               │
│ Umidade do ar    Atenção         Valor demonstrativo                               │
│ Chuva            Sem informação  Conteúdo a definir                                │
│═══════════════════════════════════════════════════════════════════════════════════│
│ COMO LER ESTA TELA ▸ (details)                                                     │
└───────────────────────────────────────────────────────────────────────────────────┘
```
- **Tablet:** igual. **Mobile:** os 7 dias viram lista vertical de 7 linhas (dia, símbolo, rótulo por extenso), cada uma é botão de 44 px; o detalhe do dia expande abaixo (acordeão com `aria-expanded`).

**Blocos:**
1. **Próximos 7 dias** — `WindowTimeline`. Cada dia é um botão com `aria-label` "Sábado 8, atenção" (símbolo + palavra + dia). A "janela" (`+`) é um agrupamento de dias favoráveis contíguos desenhado como barra abaixo da linha; rótulo "Janela demonstrativa: 6 a 7 nov". Seleção na URL: `?dia=2026-11-08` (opcional).
2. **Detalhe do dia** — tabela de fatores (JANELA: favorável/atenção/desfavorável). Colunas: Fator, Situação (texto + forma), Observação. Sem limiar numérico e sem "porque X >= Y".
3. **Como ler esta tela** — `<details>`: "Esta tela é uma demonstração. Os dias e fatores são simulados. Não use para decidir quando colher. Os critérios reais serão definidos pela equipe agronômica (conteúdo a definir)."
- Estados: vazio = "Sem condições calculadas para esta cultura. Conteúdo a definir."; erro por bloco; desatualizado = "Condições calculadas há 2 dias".

---
### B.4 `/produtor/alertas` — "Avisos"
- **Subtítulo:** "O que aconteceu e o que observar · {cultura}"
- **Decisão:** "Qual aviso exige minha atenção e o que devo observar?"
- **Filtros:** `?categoria=clima|sensor|sistema|todos`, `?cultura=`, `?situacao=abertos|encerrados`.
```
┌ Avisos ─ O que aconteceu e o que observar ────────────────────────────────────────┐
│ ⓘ Demonstração...                                                                 │
│ Tipo (Todos)(Clima)(Equipamento)(Sistema)    (Abertos)(Encerrados)               │
│═══════════════════════════════════════════════════════════════════════════════════│
│ ABERTOS (2)                                                                        │
│ ▲ Calor acima do normal · Fazenda Aurora · há 2 h             [Atenção]            │
│   O que aconteceu │ Por que importa │ O que observar                              │
│   ...texto...     │ conteúdo a def. │ conteúdo a definir                          │
│═══════════════════════════════════════════════════════════════════════════════════│
│ HISTÓRICO DE AVISOS ENVIADOS [Demonstração]   (tabela)    ▸ Ver como tabela       │
└───────────────────────────────────────────────────────────────────────────────────┘
```
- **Mobile:** lista expansível, 1 aberto por vez (mesmo padrão do `AlertRow`, `AlertRow.tsx:10-13`).
- Detalhe de conteúdo e microcopy: **seção C.5**. Interações: expandir/recolher; "Marcar como visto" (em memória; **não** usar a máquina de estados da Operação, que é de equipe técnica: ver E.3).

---
### B.5 `/analista` — "Visão geral"
- **Subtítulo:** "Médias, mudanças e qualidade dos dados · {período}"
- **Decisão:** "Há algo anormal ou de baixa confiança que eu deva investigar primeiro?"
- **Filtros:** `?periodo=`, `?cultura=` (Todas | Manga | Uva), `?propriedade=`.
```
┌ Visão geral ─ Médias, mudanças e qualidade dos dados · 30 dias ───────────────────┐
│ ⓘ Demonstração...                                                                 │
│ Período (7d)(30d)(Safra)   Cultura (Todas)(Manga)(Uva)                            │
│═══════════════════════════════════════════════════════════════════════════════════│
│ MÉDIAS DO PERÍODO  Temp │ Umid. ar │ Umid. solo │ Luz │ Cobertura de dados %      │
│═══════════════════════════════════════════════════════════════════════════════════│
│ POR PROPRIEDADE   (BarChart agrupado: manga × uva)    │ ANOMALIAS (lista, 5)       │
│                                                       │ ▸ Ver no histórico         │
│═══════════════════════════════════════════════════════════════════════════════════│
│ ATALHOS: ▸ Histórico  ▸ Culturas  ▸ Mercado  ▸ Qualidade dos dados                 │
└───────────────────────────────────────────────────────────────────────────────────┘
```
- **Mobile:** coluna única; anomalias antes do BarChart (para quem quer "o que mudou"); atalhos em lista de 4 linhas de 44 px.

**Blocos:** (1) `MetricStrip` 5 colunas (Temperatura, Umidade do ar, Umidade do solo, Luminosidade, Cobertura dos dados). A cobertura vem de ANAL.qualidade; mostrar "{x}% das leituras esperadas". (2) `BarChart` agrupado por propriedade, 2 séries (Manga, Uva), `Legend`, alternativa tabular. (3) Lista de anomalias: data, propriedade, variável, desvio descrito em texto ("acima do padrão do período"), link ao histórico com filtro; **sem limiar inventado**: "Critério de anomalia: conteúdo a definir (demonstração)". (4) Atalhos. Estados A.2.6; vazio de anomalias = "Nenhuma anomalia marcada neste período."

---
### B.6 `/analista/historico` — "Histórico"
- **Subtítulo:** "Séries por período, com comparação ao período anterior"
- **Decisão:** "Como esta variável se comportou e o que foi diferente do período anterior?"
- **Filtros:** `?periodo=`, `?cultura=`, `?propriedade=`, `?variavel=temperatura|umidade-ar|umidade-solo|luminosidade`, `?comparar=anterior|nenhum`.
```
┌ Histórico ─ Séries por período e comparação ──────────────────────────────────────┐
│ Variável (Temp)(Umid. ar)(Solo)(Luz)  Período (7d)(30d)(Safra)  Comparar [✓ ant.] │
│═══════════════════════════════════════════════════════════════════════════════════│
│ ≋ MultiLineChart: Atual · Anterior (tracejada) · ● anomalias · …projeção tracej.  │
│ Legend                                                       ▸ Ver como tabela    │
│═══════════════════════════════════════════════════════════════════════════════════│
│ RESUMO: mín · média · máx · variação vs anterior                                  │
│═══════════════════════════════════════════════════════════════════════════════════│
│ ANOMALIAS NO PERÍODO (DataTable)                              [Exportar CSV]      │
└───────────────────────────────────────────────────────────────────────────────────┘
```
- **Mobile:** gráfico de 220 px de altura; **tooltip nunca cortado** (corrige o achado F2 do QA, `AGENT_REPORTS.md:47`): ancorar tooltip dentro da área visível e abrir também por foco/teclado. Tabela de anomalias vira cartões.
- **Blocos:** (1) Controle de variável/período/comparação (ChipLink + checkbox "Comparar com período anterior"). (2) `MultiLineChart` com tooltip de valores (resolve P10/F3), pontos de anomalia com forma (losango) e legenda. A **projeção tracejada**: se houver, rotular "Projeção demonstrativa" com `DemoTag` na legenda; se não houver série, não desenhar nada. (3) `MetricStrip` 4 colunas de resumo. (4) `DataTable` de anomalias (colunas: Data, Propriedade, Valor, Observação) com exportar CSV. Estados: vazio "Sem leituras neste período para esta seleção."
- **Definição de safra:** "Safra" é rótulo demonstrativo (120 dias arbitrários, `DECISIONS.md:41`, P4). Texto de ajuda: "Safra: intervalo demonstrativo. A definição oficial está a definir."

---
### B.7 `/analista/culturas` — "Manga × Uva"
- **Subtítulo:** "Comparação entre culturas no mesmo período"
- **Decisão:** "Em que a manga e a uva diferem no clima e onde há mais risco de dado ruim?"
- **Filtros:** `?periodo=`, `?variavel=`, `?propriedade=`.
```
┌ Manga × Uva ─ Comparação entre culturas ──────────────────────────────────────────┐
│ Período (7d)(30d)(Safra)   Variável (Temp)(Umid. ar)(Solo)(Luz)                   │
│═══════════════════════════════════════════════════════════════════════════════════│
│ ≋ MultiLineChart  Manga ─── Uva ┄┄┄                    ▸ Ver como tabela          │
│═══════════════════════════════════════════════════════════════════════════════════│
│ DIFERENÇAS DO PERÍODO     Variável │ Manga │ Uva │ Diferença                        │
│═══════════════════════════════════════════════════════════════════════════════════│
│ POR PROPRIEDADE  BarChart agrupado + DataTable                                    │
└───────────────────────────────────────────────────────────────────────────────────┘
```
- **Blocos:** (1) `MultiLineChart` 2 séries (cor + traço + rótulo direto). (2) `DataTable` "Diferenças" com a diferença em texto ("Manga 0,8 °C mais quente"). (3) `BarChart` agrupado por propriedade. Regra: sem declarar "melhor cultura"; texto fixo "Comparação descritiva. Não indica qual cultura está melhor." Estados: se uma cultura não tem dados, mostrar só a outra + "Uva: sem dados no período."

---
### B.8 `/analista/mercado` — "Mercado e logística"
- **Subtítulo:** "Preços, demanda e rotas simulados"
- **Decisão:** "Como as condições de oferta se comparam à demanda e à logística (em demonstração)?"
- **Filtros:** `?cultura=`, `?periodo=`.
```
┌ Mercado e logística ─ Preços, demanda e rotas simulados ──────────────────────────┐
│ ⚠ TODOS os valores desta tela são simulados. Não representam preços nem rotas reais.│
│═══════════════════════════════════════════════════════════════════════════════════│
│ PREÇO SIMULADO (≋)                       │ DEMANDA SIMULADA (BarChart)             │
│═══════════════════════════════════════════════════════════════════════════════════│
│ LOGÍSTICA SIMULADA  DataTable: Destino · Tempo estimado · Situação da rota         │
│═══════════════════════════════════════════════════════════════════════════════════│
│ FONTE DOS DADOS: Conteúdo a definir (nenhuma fonte de mercado conectada)           │
└───────────────────────────────────────────────────────────────────────────────────┘
```
- **Regras:** `DemoTag` **em cada título** de bloco (não só na faixa). Sem símbolo de moeda real em destaque; usar "R$ (simulado)". Eixos rotulados "simulado". **Mobile:** gráficos empilhados, tabela vira cartões.
- **Estados:** vazio = "Sem dados simulados para esta cultura."; "Fonte" é sempre exibida (honestidade).

---
### B.9 `/analista/qualidade` — "Qualidade dos dados"
- **Subtítulo:** "Quanto dá para confiar nas leituras"
- **Decisão:** "Quais fontes têm lacunas, atraso ou valores suspeitos?"
- **Filtros:** `?periodo=`, `?cultura=`, `?propriedade=`.
```
┌ Qualidade dos dados ─ Quanto dá para confiar nas leituras ────────────────────────┐
│ COBERTURA   Completos 86 % │ Com lacunas 9 % │ Sem dados 5 %  (CompositionBar)     │
│═══════════════════════════════════════════════════════════════════════════════════│
│ POR PONTO DE MEDIÇÃO (DataTable)                                                   │
│ Ponto · Propriedade · Cobertura · Última leitura · Situação · Observação          │
│═══════════════════════════════════════════════════════════════════════════════════│
│ LACUNAS NO TEMPO  (linha do tempo com blocos sem dado)                             │
│ COMO LER ▸ (details): critérios de qualidade: conteúdo a definir                   │
└───────────────────────────────────────────────────────────────────────────────────┘
```
- **Blocos:** (1) `CompositionBar` (reuso; legenda por forma + número, `CompositionBar.tsx:11,18`). (2) `DataTable` ordenável por Cobertura (padrão: pior primeiro). (3) Linha de lacunas: segmentos horizontais por dia com padrão hachurado + texto "sem dado em 3 dias". (4) "Como ler". Estado vazio: "Nenhum ponto de medição para esta seleção."
- Usa a distinção EXISTENTE entre **frescor** e **situação** (eixos separados por design; correção do Mestre, `AGENT_REPORTS.md:29`). Não classificar "inconsistente" por frescor.

---
### B.10 `/admin` — "Painel do administrador"
- **Subtítulo:** "Rede, acessos e eventos recentes · demonstração"
- **Decisão:** "O que precisa de intervenção agora e quem faz parte do sistema?"
- **Sem filtros de URL**; atalhos para telas.
```
┌ Painel do administrador ─ Rede, acessos e eventos recentes ───────────────────────┐
│ ⓘ Demonstração · dados fictícios, nada é salvo, não há controle de acesso real.   │
│═══════════════════════════════════════════════════════════════════════════════════│
│ REDE  Dispositivos 128 │ Online 98 │ Atenção 6 │ Sem comunicação 4   ▸ Dispositivos │
│═══════════════════════════════════════════════════════════════════════════════════│
│ ACESSOS  Usuários demo 12 │ Perfis 3 │ Pendentes 1        ▸ Usuários  ▸ Perfis    │
│═══════════════════════════════════════════════════════════════════════════════════│
│ EVENTOS RECENTES (lista de 8)  hora · tipo · descrição        ▸ Ver relatórios     │
└───────────────────────────────────────────────────────────────────────────────────┘
```
- **Observação sobre dados:** os totais "128 / 98 / 6 / 4" e "24 de 26" **não somam** e são um fato conhecido do protótipo (`lib/mock.ts` comentário em `:16-21`; D4). O Admin deve usar **uma única fonte coerente** da camada nova e mostrar "Total na rede" com a mesma soma; se usar os números antigos, legenda "valores fictícios do protótipo". **Recomendo ao Agente 06** entregar números que somem.
- **Blocos:** (1) `MetricStrip` 4 col. Rede. (2) `MetricStrip` 3 col. Acessos (`DemoTag`). (3) Lista de eventos (ADM.eventos): ícone de forma + tipo textual + hora; sem paginação (8 itens). Vazio: "Nenhum evento recente."
- **Mobile:** MetricStrip 2×2 e 1×3; eventos em lista.

---
### B.11 `/admin/dispositivos` — "Dispositivos"
- **Subtítulo:** "Lista da rede · {n} dispositivos"
- **Decisão:** "Quais dispositivos precisam de manutenção?"
- **Filtros:** `?situacao=todos|online|atencao|sem-comunicacao`, `?cultura=`, `?q=` (busca), `?pagina=`, `?ordem=`.
```
┌ Dispositivos ─ Lista da rede · 7 dispositivos ────────────────────────────────────┐
│ (Todos)(Online)(Atenção)(Sem comunicação)  Cultura [Todas ▾]  🔍 Buscar            │
│═══════════════════════════════════════════════════════════════════════════════════│
│ ID ⇅ │ Local │ Cultura │ Temp │ Umid. ar │ Solo │ Luz │ Situação │ Última com. │ ▸ │
│ ESP32-001 Bebedouro A Manga 28,4 °C ...                                     Ver ▸  │
│═══════════════════════════════════════════════════════════════════════════════════│
│ Paginação                                                                          │
└───────────────────────────────────────────────────────────────────────────────────┘
```
- **Componentes:** `DataTable` (colunas ordenáveis), `SearchField` EXISTE, `Pagination` EXISTE (**hoje é por callback `onPage`**, `Pagination.tsx:3`; para URL precisa de variante com links; pedir ao 01b). `StatusPill` + texto.
- **Mobile:** cartões: ID mono + situação, local, 3 métricas.
- **Estados:** vazio = "Nenhum dispositivo com estes filtros. [Limpar filtros]"; erro por bloco.
- **Nota:** os dispositivos exibem aqui **linguagem técnica** (ID, sinal); é o único painel onde isso é aceitável.

---
### B.12 `/admin/dispositivos/[id]` — "{ID} · {local}"
- **Subtítulo:** "Detalhes do dispositivo"
- **Decisão:** "Este dispositivo está funcionando e o que aconteceu com ele?"
- **Voltar:** "← Dispositivos" (padrão `PageHeader back`, `PageHeader.tsx:29`; no mobile `mobile="back"`, `:41-45`, que **tem fallback `/dispositivos`**, `:43` — o Agente 01 precisa passar `back.href="/admin/dispositivos"`, senão o voltar mobile leva à Operação).
```
┌ ESP32-003 [Atenção] ─ Nilo Coelho ───────────────────────── ← Dispositivos ───────┐
│ ESTADO ATUAL  Temp 33,1 °C │ Umid. ar 41 % │ Solo 28 % │ Luz 72 % │ Sinal         │
│═══════════════════════════════════════════════════════════════════════════════════│
│ ÚLTIMAS 24 H ≋ (MultiLineChart 1 variável + seletor)                               │
│═══════════════════════════════════════════════════════════════════════════════════│
│ FICHA (dl): Local · Cultura · Sensores · Firmware · Última comunicação             │
│═══════════════════════════════════════════════════════════════════════════════════│
│ EVENTOS DO DISPOSITIVO (lista)                                                     │
└───────────────────────────────────────────────────────────────────────────────────┘
```
- **Reuso:** a tela atual `/dispositivos/[id]` (`DeviceDetailView.tsx`, 88 linhas) é a base visual; evitar duplicar: o Admin pode compartilhar a apresentação, mudando só links de retorno e o aviso. Ação "Reiniciar dispositivo" **não existe**; se houver botão operacional, ele fica `disabled` com texto "Indisponível na demonstração".
- **404:** id inexistente → `not-found` do painel com texto "Dispositivo não encontrado. [Voltar à lista]" (QA F1 já corrigiu o tema, `AGENT_REPORTS.md:105`).
- **Estados:** sem solo = "Este dispositivo não mede umidade do solo."

---
### B.13 `/admin/usuarios` — "Usuários"
- **Subtítulo:** "Usuários de demonstração · nada é salvo"
- **Decisão:** "Quem está cadastrado e qual perfil cada pessoa tem (em demonstração)?"
- **Filtros:** `?perfil=`, `?q=`.
- Layout, formulário e fluxo: **seção D.1**.

### B.14 `/admin/perfis` — "Perfis"
- **Subtítulo:** "O que cada perfil vê · descrição, não controle de acesso"
- **Decisão:** "O que cada perfil enxerga no sistema?"
- Layout e microcopy: **seção D.3**.

### B.15 `/admin/relatorios` — "Relatórios"
- **Subtítulo:** "Relatórios simulados"
- **Decisão:** "Que resumo posso gerar para apresentar?"
- **Filtros:** `?tipo=disponibilidade|alertas|usuarios`, `?periodo=`.
- Layout: **seção D.4**.

---
## C) Painel do Produtor em detalhe

### C.1 Glossário de substituição (PROPOSTA; vale para todos os textos do Produtor)
| Evitar (jargão) | Usar | Observação |
|---|---|---|
| Sensor, dispositivo, nó | "ponto de medição" | No Admin continua "dispositivo". |
| ESP32-003, DHT22 | Nome do lugar ("Nilo Coelho") | O ID aparece só em "detalhes técnicos" recolhidos, se existir. |
| Sinal, RSSI, dBm | "conexão" ("boa / fraca / sem conexão") | Sem número. |
| Última leitura | "Atualizado há 2 min" | Frescor traduzido de `ReliabilityTag` (`ReliabilityTag.tsx:4-7`). |
| Offline / down | "Sem comunicação" | Nunca "caiu". |
| Telemetria, payload, firmware | Não mostrar | |
| p.p./h, delta | "mais quente que a semana anterior" | Sempre em palavras. |
| Anomalia | "valor fora do comum" | |
| Threshold / limite | "limite" só se existir fonte; senão omitir | |
| Dashboard | "Painel" | |
| Alerta | "Aviso" no Produtor | Rotas mantêm `/produtor/alertas`. |
| Status | "Situação" | |
| Luminosidade | "Luz do dia" ou "Luz" | Unidade só se for dado real; no demo, "índice de luz" com `DemoTag`. |
| Umidade relativa | "Umidade do ar" | |
| Umidade volumétrica do solo | "Umidade do solo" | |

### C.2 Cultura selecionável
- Controle: `ChipLink` "Manga | Uva" no topo de **Início, Clima, Colheita e Avisos** (mesma posição e mesmo rótulo "Cultura"). Padrão: Manga (P12 pendente; documentar).
- **Ao trocar:** navega com `?cultura=uva`, preserva os outros parâmetros (`periodo`, `propriedade` se a propriedade existir na outra cultura; senão volta para "Todas as áreas" com a nota "A área escolhida não tem uva. Mostrando todas.").
- O **título** muda ("Colheita · Uva"), as **cores das séries não mudam** (a cultura não é uma cor), o foco vai para o `h1` (via `aria-live="polite"` no resumo: "Mostrando uva").
- A cultura escolhida persiste ao navegar pelas 4 telas do Produtor: o `ProducerNav` acrescenta `?cultura=` nos links (a navegação lateral/inferior propaga o parâmetro). **Fallback sem JS:** os chips são links reais.
- Cultura inexistente na URL (`?cultura=banana`): tratar como padrão, com mensagem discreta "Cultura não reconhecida. Mostrando manga."

### C.3 "Condições de colheita" útil e honesta
Princípios (PROPOSTA):
1. Título "Condições de colheita", **nunca** "Melhor dia para colher", "Previsão" ou "Recomendação".
2. `DemoTag` + faixa `--vs-warn` permanente: "Demonstração · Não é recomendação de colheita."
3. Os 5 símbolos (✓ ! ✕ – +) sempre com **palavra** ("Favorável", "Atenção", "Desfavorável", "Sem informação", "Janela").
4. **Fatores** (favorável/atenção/desfavorável) mostrados como etiquetas qualitativas. **Nunca** mostrar o limiar nem uma fórmula; a coluna "Observação" diz "Valor demonstrativo" ou "Conteúdo a definir".
5. A "janela" aparece como "Janela demonstrativa: 6 a 7 nov". Se não houver nenhum dia favorável: "Nenhum dia favorável nesta demonstração."
6. Texto de rodapé fixo: "Os critérios de colheita ainda serão definidos com a equipe agronômica. Esta tela mostra como a informação será apresentada."
7. Utilidade: o produtor vê num olhar quais dias mudam, qual fator pesa e para onde ir ("Ver avisos", "Ver clima"). O valor é **de leiaute e fluxo**, não de decisão agronômica.
8. Sem verbo imperativo agronômico ("Colha", "Irrigue"). Só "Observar".

### C.4 Exportação
- Botão **"Exportar CSV (demonstração)"** em Clima e em Histórico de avisos. Texto de ajuda: "O arquivo traz os dados simulados desta tela, com o filtro atual."
- Arquivo: 1ª linha "DADOS DEMONSTRATIVOS — NÃO REPRESENTAM A REALIDADE"; colunas em pt-BR com unidade no cabeçalho ("Temperatura (°C)"); separador `;` e vírgula decimal (abre no Excel pt-BR); nome `vale-sensing-demo-{tela}-{cultura}-{periodo}.csv`.
- Feedback: após clicar, `aria-live`: "Arquivo gerado: {nome}". Estado desabilitado se vazio: "Nada para exportar neste filtro." PDF **não** na Fase 1.

### C.5 Alertas que orientam (formato "Aviso")
Cada aviso mostra três campos, nesta ordem (bloco "como o produtor lê"):
| Campo | Conteúdo | Origem |
|---|---|---|
| **O que aconteceu** | Fato observado, com número e lugar. Ex.: "A temperatura em Nilo Coelho passou de 33 °C às 14h." (valor demonstrativo) | ALERTA |
| **Por que importa** | Se houver fonte: texto. Se não: **"Conteúdo a definir com a equipe agronômica."** | ALERTA, ou "a definir" |
| **O que observar** | Lista curta de **verificações**, não de recomendações: "Conferir a leitura no painel de Clima"; "Ver se o aviso se repete". Para clima: "Conteúdo a definir." | Texto genérico neutro |
- Os avisos de **equipamento (sensor)** e **sistema** têm o "o que observar" genérico seguro ("O ponto de medição parou de enviar dados. Avise quem cuida do equipamento." — esta é uma orientação operacional, não agronômica).
- Selos: severidade (`SeverityPill`) com forma e texto; categoria ("Clima", "Equipamento", "Sistema"); `DemoTag`.
- **Histórico de notificações** (bloco `/produtor/alertas`): tabela "Data/hora · Tipo · Mensagem · Canal (simulado: Aplicativo/E-mail/SMS) · Situação (Enviada/Lida)". Título: "Avisos enviados". Texto de ajuda: "Lista simulada. Nenhuma notificação foi realmente enviada." Mobile: cartões; vazio: "Nenhum aviso enviado neste período."
- Interação: expandir 1 por vez; "Marcar como visto" só em memória.

---
## D) Painel do Administrador

### D.1 Formulário de usuário (demonstrativo)
- **Local:** em `/admin/usuarios`, botão **"Novo usuário (demonstração)"** abre um painel lateral (desktop) ou tela inteira (mobile) com foco no 1º campo; fechar com Esc e botão "Cancelar" devolve o foco ao botão de origem.
- **Faixa no formulário:** "Este cadastro é uma demonstração. O usuário aparece só na lista abaixo e **não é salvo**: ao recarregar a página, desaparece."
- **Campos (`TextField`/`SelectField`; rótulo sempre visível, nunca só placeholder):**
| Campo | Tipo | Validação | Mensagem de erro |
|---|---|---|---|
| Nome completo | texto | obrigatório, 3 a 80 caracteres | "Informe o nome completo (mínimo 3 letras)." |
| E-mail | e-mail | obrigatório, formato simples, único na lista | "Informe um e-mail válido, como nome@exemplo.com." / "Este e-mail já está na lista." |
| Perfil | select | obrigatório (Produtor, Analista, Administrador) | "Escolha um perfil." |
| Cultura de interesse (só Produtor) | select | opcional; Manga, Uva, Ambas | — |
| Situação | select | Ativo / Inativo (padrão Ativo) | — |
- **Sem campo de senha** (evita parecer login real). Texto de ajuda do e-mail: "Use um e-mail fictício. Não digite dados reais."
- **Estados do formulário:** inicial; validando (erro por campo no `blur` e ao enviar; `aria-invalid`, mensagem em `id` ligada por `aria-describedby`); erro-resumo no topo ao enviar com `role="alert"`: "Corrija 2 campos para continuar." com links aos campos; enviando (200 ms simulado, botão "Adicionando…" desabilitado); sucesso.
- **Ações (`FormActions`):** [Cancelar] [Adicionar à lista (demonstração)].
- **Confirmações:** adicionar não pede confirmação (é reversível). **Remover** e **Inativar** pedem confirmação: diálogo "Remover {nome} da lista? Isto vale só nesta sessão." [Cancelar] [Remover]. Foco inicial no **Cancelar** (ação segura).
- **Resultado:** a pessoa entra no topo da lista com a etiqueta **"Novo · não salvo"**; `aria-live="polite"`: "{Nome} adicionado à lista de demonstração. Não foi salvo." Estado em memória (React state ou store de sessão do painel); recarregar zera.
- **Editar:** mesma ficha, preenchida; "Salvar alterações (demonstração)".

### D.2 Tabela de usuários
- `DataTable` ordenável: Nome · E-mail · Perfil · Situação · Criado em · Ações (Editar, Remover). Filtros por `?perfil=` (ChipLink) e `?q=` (SearchField).
- **Mobile:** cartão por usuário (nome + situação; e-mail; perfil; botões de 44 px).
- Vazio: "Nenhum usuário com estes filtros. [Limpar filtros]". Lista demo vazia total: "A lista está vazia. Use 'Novo usuário (demonstração)' para testar o formulário."
- Cabeçalho de bloco: "Usuários de demonstração" + `DemoTag`.

### D.3 Perfis (descrição, **não** controle)
- Faixa fixa em destaque: "Esta tela só **descreve** o que cada perfil vê. Não define nem bloqueia acessos. Controle de acesso real depende de autenticação e do servidor, que ainda não existem."
- Layout: 3 faixas (Produtor, Analista, Administrador), cada uma: nome; "Para quem é"; "O que vê" (lista de telas com link para a rota); "O que não faz na demonstração". Sem checkbox/switch/matriz editável (evitar confundir com permissão real).
- Opcional: tabela de leitura "Tela × Perfil" com ✓ e "–" e legenda "Apenas ilustrativo". Sem botão "Salvar".
- Link: "Ver como este perfil" → `/produtor` etc., com nota "Simulação de interface".

### D.4 Relatórios simulados
- Faixa: "Relatórios simulados. Os números são fictícios e os arquivos gerados são de exemplo."
- Seleção por `ChipLink` de tipo: **Disponibilidade da rede**, **Avisos**, **Usuários**.
```
┌ Relatórios ─ Relatórios simulados ───────────────────────────────────────────────┐
│ Tipo (Disponibilidade)(Avisos)(Usuários)   Período (7d)(30d)                      │
│═══════════════════════════════════════════════════════════════════════════════════│
│ RESUMO  MetricStrip 3-4 colunas                                                   │
│═══════════════════════════════════════════════════════════════════════════════════│
│ ≋ gráfico simples (BarChart ou MultiLineChart 1 série)  + ▸ Ver como tabela        │
│═══════════════════════════════════════════════════════════════════════════════════│
│ TABELA DETALHADA (DataTable)                       [Baixar CSV (demonstração)]    │
└───────────────────────────────────────────────────────────────────────────────────┘
```
- Conteúdo por tipo: Disponibilidade = % online por dia e por propriedade; Avisos = quantidade por categoria (clima/sensor/sistema) e tempo até "visto"; Usuários = por perfil e situação. Todos com `DemoTag`.
- "Baixar CSV (demonstração)" gera o mesmo cabeçalho de dado demonstrativo (C.4). **Sem PDF.**
- **Eventos (em `/admin` e como bloco no relatório de Avisos):** lista "hora · tipo (Acesso, Dispositivo, Aviso, Sistema) · descrição", com ícone por forma e `DemoTag`. Tipos "Acesso" são sempre rotulados "simulado" (para não sugerir log de login real).

---
## E) Reaproveitamento e convivência com as 6 telas atuais

### E.1 O que cada tela atual oferece (EXISTE)
| Tela atual | Reaproveitar |
|---|---|
| `/` Visão Geral (`OverviewView.tsx`; header `:43`, seções h2 `:77`, `:97`, `:112`) | Padrão "banda com `h2`"; `Metric` com `Sparkline`; `BulletRow` (faixa esperada por região: no Produtor **só** se houver faixa de fonte; senão não usar); `AlertCompact` de "Requer atenção". |
| `/monitoramento` | Mapa/estado dos pontos (Operação). No Produtor **não** reaproveitar o mapa (ruído); considerar para Admin/Dispositivos só como link. |
| `/dispositivos` e `/dispositivos/[id]` | `StatusPill`, `ReliabilityTag`, `SearchField`, `Pagination`, ficha de detalhe (E.2). |
| `/historico` | `TimeSeriesChart` e controles de período; **substituído em capacidades** por `MultiLineChart` nas telas do Analista, mas a Operação permanece como está. |
| `/alertas` | `AlertRow`/`AlertActions` (máquina de estados, categoria da ação, observação; `AlertActions.tsx:31-37`, `:49`), `SeverityPill`, `AlertStatusChip`. |
| Estados | `StateView` (`StateView.tsx`), `Metric` (`state`), `FilterChip`, `Button`, `PageHeader`. |

### E.2 Reuso por painel
- **Produtor:** `Metric` (via `MetricStrip`), `Sparkline`, `StatusPill`, `SeverityPill`, `ReliabilityTag` (com tradução de rótulos), `AlertCompact` (adaptado), `StateView`.
- **Analista:** `CompositionBar` (qualidade), `Metric`, `StateView`, `TimeSeriesChart` (referência de geometria; a base nova é `MultiLineChart`).
- **Admin:** `DevicesView`/`DeviceDetailView` como referência visual, `SearchField`, `Pagination`, `StatusPill`, `Button`.
- **Não reutilizar:** `AlertActions` no Produtor (ciclo "reconhecer/tratar/resolver" é de operação) nem `DeviceCard` no Produtor (jargão).

### E.3 Convivência e navegação (`lib/nav.ts`, PROPOSTA)
- **EXISTE hoje:** Sidebar com 5 itens (`Sidebar.tsx:61-67`) + "Configurações" e "Perfil" desabilitados (`:68`, `:95`); MobileNav com 4 + "Mais" (`MobileNav.tsx:112-118`) e Histórico dentro do menu "Mais" (`:160`); item ativo por prefixo (`Sidebar.tsx:70-72`; `MobileNav.tsx:120-126`).
- **PROPOSTA — navegação por perfil (até 6 itens no desktop; 5 slots no mobile):**
  | Perfil | Sidebar (desktop/rail) | Mobile (5 slots) |
  |---|---|---|
  | Produtor | Início · Clima · Colheita · Avisos · **Operação** (grupo recolhível) | Início · Clima · Colheita · Avisos · Mais |
  | Analista | Visão geral · Histórico · Manga × Uva · Mercado · Qualidade · Operação | Visão geral · Histórico · Culturas · Qualidade · Mais (Mercado e Operação em "Mais") |
  | Admin | Painel · Dispositivos · Usuários · Perfis · Relatórios · Operação | Painel · Dispositivos · Usuários · Relatórios · Mais (Perfis e Operação em "Mais") |
- **Grupo "Operação"** (6 telas atuais, **sem mudar rota nem comportamento**): sob um rótulo de grupo pequeno "OPERAÇÃO" na sidebar, com os 5 itens atuais (`/`, `/monitoramento`, `/dispositivos`, `/historico`, `/alertas`) recolhido por padrão; no mobile entra no menu "Mais" como subseção "Operação". Ao estar em uma tela de Operação, o grupo fica expandido e o item ativo marcado (`aria-current="page"`).
- **Ambiguidade a evitar:** "Alertas" (Operação) × "Avisos" (Produtor), "Dispositivos" (Operação) × "Dispositivos" (Admin) e "Histórico" (Operação) × "Histórico" (Analista). Mitigação: rótulos de grupo e prefixo no `h1`/subtítulo ("Operação · Alertas"), e `aria-label` do grupo. Mesmo nome com telas distintas exige o texto "Operação" visível no cabeçalho da tela existente (**mudança de microcopy mínima, pedir ao Agente 01**: subtítulo "Operação · …"; não altera comportamento).
- **Badge de alertas não vistos** (hoje no sino do mobile, `MobileNav.tsx:181`): continua só no item que leva a alertas do perfil (Avisos no Produtor; Operação > Alertas nos outros).
- **Rail (tablet):** só ícones + tooltip (como hoje, `app.css:333`); o grupo Operação no rail vira um único ícone que abre submenu por foco/clique (rail não comporta rótulo de grupo).
- **Perfil:** seletor no cabeçalho `PageHeader` (EXISTE só o toggle de tema, `PageHeader.tsx:30`); o seletor é um `<select>`/menu com rótulo "Perfil de demonstração" e nota de simulação (A.2.5). No mobile fica no menu "Mais" (o header já está cheio com tema, `:49`).
- **Rota fora dos painéis** (`/`, `/monitoramento`…): o perfil vem de `vs-profile` (lido de `localStorage` com try/catch). A navegação mostra o conjunto do perfil, com Operação expandida.

---
## F) Responsividade e acessibilidade por tela
Breakpoints EXISTENTES: tablet 768–1199 (rail 64 px), mobile ≤ 767 (`app.css:333`, `:367`).

| Tela | Tablet 1024 | Mobile 390 | Foco / ordem de leitura | Alternativa textual / observações |
|---|---|---|---|---|
| `/produtor` | Faixas 1 coluna se < 900 px úteis | 1 coluna; MetricStrip 2×2; timeline rolável | h1 > aviso > chips > situação > agora > colheita > áreas > avisos | Situação é frase; timeline com `aria-label` por dia |
| `/produtor/clima` | Gráficos empilhados | Altura 200 px; DataTable vira cartões | Filtros antes dos gráficos | `<details>` tabela por gráfico; resumo em frase |
| `/produtor/colheita` | Igual desktop | Lista vertical de 7 dias (botões 44 px) | Dias navegáveis por Tab; setas opcionais | Símbolo + palavra; legenda visível |
| `/produtor/alertas` | Igual | Acordeão, 1 aberto | Após expandir, foco permanece no cabeçalho do item | Texto dos 3 campos; forma+texto de severidade |
| `/analista` | MetricStrip 5 col → 3+2 | 2 col; anomalias antes do BarChart | h1 > filtros > métricas > blocos | BarChart com tabela |
| `/analista/historico` | Igual | Tooltip contido na tela; abre por foco | Pontos de anomalia focáveis (como `vs-marker`, `app.css:255-257`) | Tabela alternativa; resumo textual |
| `/analista/culturas` | Igual | Gráfico + tabelas em cartões | — | Cor + traço + rótulo direto |
| `/analista/mercado` | Igual | Empilhado | `DemoTag` em cada título | Tabela alternativa |
| `/analista/qualidade` | Igual | CompositionBar + cartões | — | Legenda por forma+número (`CompositionBar.tsx:18`) |
| `/admin` | Igual | MetricStrip 2×2 | — | Eventos em lista com texto |
| `/admin/dispositivos` | Colunas reduzidas | Cartões | Busca antes da tabela | Cabeçalho de colunas `scope="col"` |
| `/admin/dispositivos/[id]` | Igual | Header `back` | Voltar fica 1º | Sem-solo explícito |
| `/admin/usuarios` | Formulário em painel | Formulário em tela cheia | Foco 1º campo; Esc fecha; foco devolvido | `aria-invalid`, `aria-describedby`, resumo `role="alert"` |
| `/admin/perfis` | Igual | 1 coluna | — | Tabela Tela×Perfil com texto, não só ✓ |
| `/admin/relatorios` | Igual | Gráfico + cartões | — | Tabela alternativa |

Regras globais:
- **`h1` único** por tela: `PageHeader` rende dois `<h1>` (desktop e mobile) mas CSS mostra um só; o QA do Mestre deve confirmar que apenas 1 fica acessível por viewport (EXISTE: `PageHeader.tsx:26`, `:36`, `:44`, `:48`; verificar `display:none` correspondente em `app.css`).
- **DataTable no mobile** = cartões com os mesmos dados e ordem; cabeçalhos viram rótulos; ordenação vira `SelectField` "Ordenar por".
- **Alvos 44 px:** botões (`app.css:495-496` = 40 px) precisam de override nos formulários e ações dos painéis novos. Chips e paginação já têm (`app.css:442-449`).
- **Foco:** mantém o anel terracota 2 px (`app.css:10`); gráficos interativos mostram foco com forma/contorno, não só cor.
- **Tema claro:** ver A.2.9; não depender de `--vs-text-muted` para informação essencial.
- **Pagination atual** funciona por callback; para filtros na URL precisa de links (`href`), a pedir ao 01b.

---
## G) Riscos de UX e mitigação
| Risco | Gravidade | Mitigação na interface |
|---|---|---|
| **Confundir demonstração com real** (maior risco, sobretudo Colheita, Mercado, Logística) | Alta | Faixa de aviso no topo; `DemoTag` por bloco; mercado com `DemoTag` em cada título e "fonte: a definir"; exportação com 1ª linha de aviso; nunca "previsão"/"recomendação" |
| **Perfil parecer login/segurança** | Alta | Texto "Perfil de demonstração... sem login nem permissão"; sem senha no formulário; página Perfis só descritiva; sem cadeado/ícone de acesso |
| **Recomendação agronômica inventada** | Alta | "Conteúdo a definir" onde faltar fonte; sem limiar numérico; sem faixa "ideal"; "Observar" em vez de "Fazer" |
| **Jargão para o Produtor** | Média | Glossário C.1; ID técnico só no Admin |
| **Excesso de informação** | Média | 1 pergunta por tela; 1 resposta principal; faixas, não grade de cartões; detalhe sob `<details>`; limite de 4-5 métricas por faixa |
| **Cor como único canal** | Média | Forma + texto em severidade, janela e gráficos |
| **Troca de cultura perder o contexto** | Média | Parâmetros preservados; aviso quando a área não existe; `aria-live` |
| **Estado desatualizado confundido com "ok"** | Média | Frescor sempre em palavras ("há 3 h"), valor em cinza + `--vs-warn` |
| **Nomes iguais em telas diferentes (Alertas/Avisos, Dispositivos, Histórico)** | Média | Grupo "Operação" + prefixo no subtítulo; breadcrumbs "← Dispositivos" com rota correta |
| **Tema claro com contraste fraco** | Média | Evitar texto pequeno em `--vs-text-muted`; QA mede |
| **Totais inconsistentes (128/98/6/4 × 24/26)** | Baixa-Média | Fonte coerente no Admin ou legenda "valores fictícios do protótipo" |
| **Dado estado "falso positivo" de não vazio quando solo é nulo** | Baixa | Solo sempre com "n de m pontos" e "Sem medição" explícito |

---
## H) Checklist de aceitação de UX (para o Mestre/QA, verificação visual em 1440, 1024 e 390; tema escuro e claro)

### Comum
- [ ] Um `h1` por tela (conferir por viewport) e seções com `h2`.
- [ ] Faixa de aviso do painel visível ao abrir; recolher não remove o `DemoTag` do título.
- [ ] `DemoTag` ("Demonstração") em todo bloco com dado; nada diz "previsão", "recomendação" ou "ao vivo".
- [ ] Estados loading (skeleton com geometria final), vazio, erro (com "Tentar novamente") e desatualizado (texto + `--vs-warn`) existem por bloco.
- [ ] Filtros mudam a URL e funcionam ao recarregar e com o botão Voltar; chip ativo com `aria-current`.
- [ ] Sem hex literal; tema escuro e claro legíveis; alvos ≥ 44 px no mobile; foco visível com Tab; sem rolagem horizontal da página.
- [ ] Cor nunca é o único canal (forma/texto presentes).
- [ ] Console limpo; nenhuma regressão nas 6 telas atuais.

### Produtor
- [ ] Nenhum termo do glossário C.1 visível (sensor, ESP32, dBm, última leitura, firmware, delta, anomalia).
- [ ] Troca Manga↔Uva muda título, dados e URL, preserva período/área, e funciona nas 4 telas.
- [ ] Colheita: 7 dias com símbolo + palavra; "Janela demonstrativa" rotulada; sem limiar numérico; nota "Não é recomendação"; "Conteúdo a definir" onde falta fonte.
- [ ] Avisos: 3 campos (aconteceu / importa / observar) com "conteúdo a definir" quando sem fonte; sem recomendação agronômica; histórico de avisos enviados rotulado simulado.
- [ ] Exportar CSV: 1ª linha de aviso, `;` e vírgula decimal, nome com cultura e período.
- [ ] Solo nulo mostra "Sem medição", não 0 nem vazio.

### Analista
- [ ] Gráficos têm legenda, tooltip, tabela alternativa e resumo textual; tooltip não é cortado no mobile.
- [ ] Anomalia com forma própria (não só cor); critério "a definir" explícito.
- [ ] Mercado e logística: `DemoTag` em cada título, "R$ (simulado)", "Fonte: conteúdo a definir".
- [ ] Qualidade distingue frescor de situação; `CompositionBar` com forma + número.
- [ ] Comparação Manga×Uva sem juízo de "melhor".

### Administrador
- [ ] Formulário: rótulos visíveis, erros por campo e resumo, mensagens exatas da D.1, foco gerenciado, sem campo de senha.
- [ ] Resultado em memória com "Novo · não salvo"; recarregar remove; confirmação ao remover/inativar com foco no "Cancelar".
- [ ] Perfis: sem controle (nada de switch/checkbox editável/"Salvar"); aviso permanente.
- [ ] Tabela de dispositivos vira cartões no mobile; busca, ordenação e paginação na URL; "Voltar" do detalhe leva a `/admin/dispositivos` (também no mobile).
- [ ] Relatórios: gráfico simples + tabela + CSV demonstrativo; sem PDF; eventos com tipo textual e `DemoTag`.
- [ ] Totais da rede coerentes entre si, ou legenda "valores fictícios do protótipo".

### Navegação
- [ ] Cada perfil mostra o conjunto de itens da E.3; Operação agrupada, com as 6 rotas atuais inalteradas; item ativo correto em tela de Operação.
- [ ] Mobile com exatamente 5 slots; "Mais" contém o que não cabe, inclusive o seletor de perfil e Operação.
- [ ] Seletor de perfil indica "Perfil de demonstração" e a nota de simulação.

---
## Pedidos aos outros agentes (dependências identificadas)
1. **01b:** `Pagination` com variante por links (`href`); `ChipLink` com `aria-current`; `DataTable` com modo cartão e "Ordenar por" no mobile; `WindowTimeline` com botões por dia e `aria-label` completo; tooltip do `MultiLineChart` contido no viewport e acionável por foco; `DemoTag` com texto literal "Demonstração".
2. **01:** `PageHeader` com `back.href` configurável também no mobile (hoje fallback `/dispositivos`, `PageHeader.tsx:43`); subtítulo "Operação · …" nas 6 telas atuais; propagar `?cultura=` na navegação do Produtor.
3. **06:** números de rede que somem; solo `null` explícito; campo "fonte" em cada envelope; datas relativas já calculadas ou `momento` para "há X".
4. **Mestre:** religar o :3100 e capturar as 5 telas (1440/390), que não consegui capturar; confirmar medição de contraste do tema claro (P9) e decisões P12 (cultura padrão) e P15 (conteúdo dos avisos).

Arquivos relevantes lidos (EXISTE): `/home/user/Frontend-PI-IOT/docs/PHASE1_PLAN.md`, `docs/AGENT_REPORTS.md`, `docs/DECISIONS.md`, `styles/tokens.css`, `styles/app.css`, `components/shell/{PageHeader,Sidebar,MobileNav}.tsx`, `components/status/{StateView,ReliabilityTag}.tsx`, `components/data/{Metric,BulletRow,CompositionBar}.tsx`, `components/ui/{FilterChip,Pagination}.tsx`, `components/lists/{AlertRow,AlertActions}.tsx`, `components/views/OverviewView.tsx`, `lib/mock.ts`. Nenhum arquivo do projeto foi alterado.