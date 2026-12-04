# Vale Sensing — teste real do Gemini

Atualizado em **05/11/2026**. **Gemini funcionando localmente com `gemini-3.6-flash`**, com resposta real pelo Next → Express → Google nos três perfis. A chave foi preservada, sem exposição ou cópia para o frontend. Nenhum deploy foi realizado.

## Resultado atual

Atualização posterior: [FINALIZACAO_INTEGRACOES.md](FINALIZACAO_INTEGRACOES.md) registra nova confirmação real nos três perfis, correção do status após resposta e formatação segura de títulos como `Desenvolvimento:*`, além da integração ClimAPI OAuth2.

A listagem oficial autenticada retornou os modelos com suporte a `generateContent`, incluindo os três candidatos solicitados. O diagnóstico realizou somente três chamadas de geração, abaixo do teto de 12; não continuou procurando após encontrar opções válidas.

| Modelo | Chamada mínima |
|---|---|
| `gemini-3.7-flash` | Timeout dentro do limite de 12 segundos |
| `gemini-3.6-flash` | HTTP 200, texto válido, término STOP; selecionado |
| `gemini-3.5-flash-lite` | HTTP 200, texto válido, término STOP |

Após sucesso, foram alteradas somente `GEMINI_MODEL=gemini-3.6-flash` no `.env` do backend e `NEXT_PUBLIC_ENABLE_AI=true` no `.env.local` do frontend, conforme autorizado. As demais variáveis foram comparadas antes/depois e preservadas. Ambos os serviços foram reiniciados; bootstrap, jobs e criação automática de índices/coleções continuam desativados no processo do backend para preservar o banco.

| Perfil | Página autenticada | Next → Express → Gemini |
|---|---|---|
| Administrador | 200 | 200, texto válido |
| Analista | 200 | 200, texto válido |
| Produtor | 200 | 200, texto válido |

A primeira rodada teve respostas válidas no Express para os três perfis e no Next para Admin/Analista, mas um HTTP 503 no Next para Produtor. Após o build e reinício do frontend, a rodada final passou nos três perfis (cerca de 6–7,4 segundos por resposta). Isso comprova funcionamento local, sem garantir disponibilidade permanente do provedor.

O teste usa sessão temporária assinada em memória para usuários ativos existentes, sem login que grave logs. A comparação por hash de todos os documentos locais antes/depois confirmou **MongoDB inalterado**, tanto na rodada inicial quanto na final. Não cria contas, mensagens ou coleções. Credenciais e JWT não aparecem nos relatórios.

## Backoff e regressão

O Express repete **somente HTTP 503**, até três chamadas por solicitação, com esperas de 500 ms e 1.000 ms dentro de um prazo total de 12 segundos. Respeita `Retry-After` curto; se o provedor pedir espera superior a 2 segundos, encerra sem antecipá-la. Não repete 400/401/403/404/429, timeout ou falha de rede. Não troca modelos silenciosamente. A implementação tem testes de recuperação, esgotamento, quota, Retry-After e cancelamento. Referência: [tratamento oficial de erros Gemini](https://ai.google.dev/gemini-api/docs/api-errors).

**89 testes backend + 18 Node + 442 Vitest aprovados (549 ao todo)**. TypeScript e build Next aprovados; ESLint sem erros e com um aviso existente de fonte. Os testes de componentes usam flags explícitas, independentes do ambiente local ativado, e não chamam o provedor real. A busca em 401 arquivos de fonte/bundle não encontrou os segredos locais conhecidos.

Relatórios locais ignorados pelo Git: `.local/deploy/gemini-selection.json`, `gemini-verification-first.json` e `gemini-verification.json`, na pasta do backend. O teste real incluiu endpoints e páginas HTTP, com componentes verificados em DOM de teste; inspeção manual de interação no navegador permanece recomendada. A conversa não consulta telemetria privada nem substitui o módulo agronômico de Data Science.

## Histórico do bloqueio anterior (superado pela seleção acima)

- Backend reiniciado com bootstrap, criação automática de índices/coleções e jobs desativados somente no ambiente do processo, sem editar o `.env` privado.
- A listagem oficial de modelos retornou HTTP 200 com a chave configurada.
- `gemini-2.5-flash:generateContent` retornou HTTP 404: a Google informou que o modelo não está mais disponível para novos usuários dessa API e sugeriu `gemini-3.8-flash`.
- O usuário autorizou testar esse modelo e configurá-lo **se funcionasse**. O teste alternativo teve timeout e duas respostas HTTP 503 por alta demanda. Um diagnóstico adicional com nível `minimal` foi recusado com 400; com `low`, também houve 503. Nenhum retorno bem-sucedido de geração foi obtido.
- Naquela etapa, modelo e flag permaneceram inalterados, pois a ativação dependia de sucesso. A seleção posterior descrita acima satisfez essa condição; a chave permaneceu intacta em todas as etapas.
- Os endpoints reais Express e Next do chatbot foram testados com sessão temporária em memória: ambos retornaram indisponibilidade do modelo, sem chave na resposta. Não foi executado login que gravasse logs. Um hash dos documentos de todas as coleções locais antes/depois confirmou que o MongoDB permaneceu igual durante essa verificação.

## Correções

O backend distingue modelo indisponível, quota, autenticação/permissão e alta demanda com mensagens controladas. Não repassa erros brutos do provedor ou segredos. Conteúdo marcado como pensamento não é exibido como resposta.

O frontend mantém o design e distingue o modo desativado do modo integrado: selo, botão e aviso deixam de afirmar indisponibilidade permanente quando o adaptador API está ativo. Falhas são mensagens do sistema, sem respostas fictícias. Testes cobrem essa apresentação.

O teste do frontend incluiu o endpoint Next real e componentes em DOM de teste. Não houve inspeção manual em navegador nem comprovação de resposta real bem-sucedida do modelo.

Validação da etapa anterior: **80 testes backend + 18 Node + 442 Vitest aprovados**. Os resultados atuais estão na seção de regressão acima.

## Repetir com segurança

Com o backend rodando **sem jobs, bootstrap e índices automáticos**, na pasta `backend/backend-pi-iot`:

```powershell
node scripts/verificar-gemini.js
# Somente fluxo completo pelo Next, tres chamadas em vez de seis:
node scripts/verificar-gemini.js --frontend-only
```

Esse comando faz chamadas reais ao modelo configurado e pode consumir quota. Exige Mongo de loopback; só consulta documentos, cria JWT de curta duração em memória e não publica JWT, chave ou dados pessoais. O relatório sanitizado fica em `.local/deploy/gemini-verification.json`, ignorado pelo Git.

Não é necessário insistir nos modelos que falharam para usar o chatbot local. Recarregue a página autenticada, abra o assistente e envie uma pergunta informativa. Em falha transitória, a interface apresenta indisponibilidade sem inventar resposta. Não houve deploy nem alteração no Atlas.
