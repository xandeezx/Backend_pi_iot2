# P9 — Tokens de cor alterados (aguardando validação de Design)

**Estado: APROVADO pelo responsável pelo projeto (2026-11-05).** As alterações abaixo foram feitas pelo frontend para atingir critérios WCAG 2.1 AA. A aprovação vale para os tokens, o fundo do login (D29) e os componentes novos (login, configurações, perfil, assistente, notificações, diálogo de remoção). Se a equipe de Design oficial quiser ajustar, basta alterar `styles/tokens.css`. Os valores "anteriores" são os do Design Handoff (commit `37a3801`). Para reverter, basta restaurar os valores anteriores em `styles/tokens.css`; o teste `styles/tokens.spec.ts` passará a falhar nos pares listados, o que mostra exatamente o que a decisão de manter o handoff deixa abaixo do critério.

## 1. Tokens alterados, razões de contraste e critério

Razão antes → depois, calculada pela fórmula WCAG de luminância relativa. Fundos: tema claro `bg #f5f3ee`, `surface #fbfaf7`, `raised #ece8e0`; tema escuro `bg #0e0d0c`, `surface #100f0d`, `raised #1a1714`.

| Tema | Token | Anterior | Atual | Razão (antes → depois) | Critério |
|---|---|---|---|---|---|
| claro | `--vs-text-muted` | `#716961` | `#6a625a` | bg: 4.86 → 5.40 ; raised: 4.41 → 4.90 | ≥ 4.5:1 |
| claro | `--vs-accent` | `#b4542c` | `#a84d27` | bg: 4.46 → 5.04 ; raised: 4.05 → 4.58 | ≥ 4.5:1 |
| claro | `--vs-ok` | `#3e7a51` | `#37704a` | bg: 4.61 → 5.29 ; raised: 4.18 → 4.80 | ≥ 4.5:1 |
| claro | `--vs-warn` | `#94650f` | `#8a5d0c` | bg: 4.59 → 5.19 ; raised: 4.16 → 4.71 | ≥ 4.5:1 |
| claro | `--vs-border-control` | `#c2baad` | `#8a8176` | bg: 1.73 → 3.45 ; surface: 1.84 → 3.67 ; raised: 1.57 → 3.13 | ≥ 3.0:1 |
| escuro | `--vs-border-control` | `#3a342e` | `#6b6358` | bg: 1.58 → 3.28 ; surface: 1.56 → 3.24 ; raised: 1.45 → 3.02 | ≥ 3.0:1 |

Critérios: 4,5:1 é o texto normal (WCAG 1.4.3); 3:1 é o contorno de componente de interface (WCAG 1.4.11).

## 2. Justificativa
- **`--vs-text-muted`, `--vs-accent`, `--vs-ok`, `--vs-warn` (claro):** são usados como cor de texto (rótulos, links, estados). Sobre `bg` e `raised` ficavam entre 4,05:1 e 4,86:1.
- **`--vs-border-control` (claro e escuro):** é a borda de campos de formulário, do botão secundário e de estados de hover. No handoff ficava em 1,73:1 (claro) e 1,58:1 (escuro). O contorno é o único indicador visual do limite do campo, e por isso o critério de 3:1 se aplica.
- **Selos (`.vs-pill`, em `styles/app.css`)**: não é token, é regra de estilo. O texto do selo usa a cor do tom com 12% de tinta de fundo. No tema claro o tom é escurecido em 20% (mistura com preto) e no escuro é clareado em 16% (mistura com branco). Pior razão medida no navegador (28 selos por tema): claro 4,31 → 5,95; escuro 4,28 → 5,40.
- Tokens sem uso como texto ou contorno **não** foram alterados só para melhorar números.

## 3. Impactos visuais observados
- **Claro:** bordas de campos e do botão secundário ficam mais marcadas (cinza médio no lugar de bege claro); o laranja de destaque fica ligeiramente mais escuro (botão primário e links); verde e âmbar de estado ficam mais densos. Texto branco sobre o novo destaque passa de 4,95:1 para 5,59:1.
- **Escuro:** bordas de campos ficam visíveis (antes quase invisíveis sobre o fundo); texto dos selos fica um pouco mais claro.
- Identidade e diferenciação das severidades se mantêm: as cores dos tons não mudaram, só a luminosidade do texto do selo.

## 4. Situação com Design
1. **Aprovado** pelo responsável pelo projeto. Um ajuste posterior da equipe de Design continua possível (alternativa: manter o handoff e aceitar o descumprimento do critério).
2. Confirmar os cinzas de borda em ambos os temas.
3. Revisar o texto de selos e o botão primário no tema claro com o novo destaque.
