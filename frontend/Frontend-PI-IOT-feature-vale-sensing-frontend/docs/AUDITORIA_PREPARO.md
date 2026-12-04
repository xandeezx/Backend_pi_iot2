# Preparo para a auditoria independente (rodada final de correções)

Este roteiro permite a um auditor que **não participou da implementação** reproduzir as verificações. Nada aqui declara aprovação.

## 1. Comandos e resultado esperado
| Verificação | Comando | Esperado |
|---|---|---|
| Tipos | `npx tsc --noEmit` | sem saída, exit 0 |
| Lint | `npx eslint .` | 0 erros, 3 avisos já aceitos (`app/layout.tsx`, `components/shell/icons.tsx`, `lib/useForcedState.ts`) |
| Testes | `npm test` | 18 unitários (node:test) + 34 arquivos / 420 testes (Vitest) |
| Build | `npx next build` | compila, 32 páginas |
| Servir | `npx next start -p <porta>` (não use a porta de outro processo) | rotas respondem |
| 404 real | `curl -s -o /dev/null -w "%{http_code}" localhost:<porta>/admin/dispositivos/XYZ` | `404` (e `ESP32-003` → `200`; `/dispositivos/XYZ` → `404`) |

## 2. O que verificar no navegador (Playwright/Chromium)
1. 24 rotas × desktop 1440, tablet 1024, mobile 390 × tema escuro e claro: status 200, um único h1 visível, sem rolagem horizontal, sem erro de console, uma faixa de aviso do shell.
2. Selos (`.vs-pill`): razão de contraste calculada no navegador ≥ 4,5:1 nos dois temas (medido: claro 5,95; escuro 5,40).
3. `--vs-border-control` ≥ 3:1 sobre bg, surface, raised e elevated (medido: claro ≥ 3,13; escuro ≥ 3,02). O teste `styles/tokens.spec.ts` calcula as razões de `styles/tokens.css`.
4. Estados `?state=loading|error|empty|stale`: **só existem em build com `NEXT_PUBLIC_STATE_PREVIEW=1` ou em desenvolvimento**. Reproduza em cópia do projeto (sem `node_modules/.next/.git`, `node_modules` por symlink, `NEXT_PUBLIC_STATE_PREVIEW=1 npx next build --webpack`). Nas 15 rotas de painel: error com "Tentar novamente", empty com mensagem, stale com aviso e conteúdo, loading com esqueleto e texto visível. Nas telas antigas: loading/error/empty (stale não se aplica). Em produção normal o parâmetro é ignorado.
5. Teclado: Tab em `/produtor`, `/analista/historico`, `/admin/usuarios`, `/alertas`, `/dispositivos` com foco visível; seletor de perfil (Enter abre, Esc fecha e devolve o foco); diálogo de remoção (foco inicial em Cancelar, Esc cancela); erro de formulário com `aria-invalid` e `aria-describedby`.
6. Cabeçalho com botão "voltar" em `/admin/dispositivos/*` sem sobreposição ao seletor (800 a 1440 px).

## 3. Mudanças desta rodada para conferir
Classificação, arquivos e evidências estão no relatório final entregue ao usuário. Arquivos de apoio: `docs/P9_DESIGN_TOKENS.md`, `docs/DEPENDENCIAS_EXTERNAS.md`, `docs/DECISIONS.md` (D16 a D19, P20).

## 4. Limites conhecidos (não verificados)
- Leitor de tela real (NVDA, VoiceOver, TalkBack) não está disponível no ambiente. A verificação foi por papéis, nomes e atributos ARIA no DOM e pela ordem de foco.
- Só Chromium foi usado.
- Contraste de texto sobre imagens (hero da Visão Geral) não é medido por varredura.

## 5. Rodada de correções pós-auditoria (C1 a C5)
Para conferir no navegador, além do roteiro acima:
- **C1:** com o assistente fechado, role cada página até o fim: nenhum controle ou texto deve ficar sob o botão flutuante (reserva de espaço em `.vs-main > .vs-page`, `styles/assistant.css`).
- **C4:** em `/admin/usuarios`, "Remover" abre um diálogo modal (fundo escurecido): foco inicial em "Cancelar", Tab e Shift+Tab não saem do diálogo, Esc cancela de qualquer ponto, clicar no fundo cancela, e depois de confirmar o foco vai ao botão "Novo usuário (demonstração)".
- **C5:** em 390 px, a janela do assistente é modal (`aria-modal`, foco preso). Em 768 px ou mais continua não modal.
