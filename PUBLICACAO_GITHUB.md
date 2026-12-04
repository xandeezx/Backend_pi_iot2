# Vale Sensing — resultado da publicação autorizada

Verificado em **05/11/2026**. Este documento atualiza o resultado anterior de `PREPARACAO_GITHUB.md` após a autorização explícita dos destinos.

## Frontend: publicado com sucesso em repositório privado

- Repositório: [xandeezx/Vale-Sensing-Frontend](https://github.com/xandeezx/Vale-Sensing-Frontend).
- Branch: [main](https://github.com/xandeezx/Vale-Sensing-Frontend/tree/main).
- Commit: **`5e249aea18a9eeb85be62b3fae00c6de04b9b45f`**.
- Push: concluído; SHA remoto conferido com `git ls-remote`.
- Privacidade: **PRIVATE**, confirmada pela API GitHub após a publicação.
- Arquivos: 302 rastreados, sendo 299 arquivos da versão atual do frontend e três relatórios acadêmicos sem segredos.
- A comparação das fontes com o commit confirmou o mesmo conteúdo, normalizando somente terminações de linha. Nenhuma funcionalidade foi alterada para publicar.

O repositório foi criado vazio, sem vinculação à Vercel. O novo histórico foi explicitamente autorizado pelo responsável e não substitui nem altera o repositório original da equipe. O `vercel.json` publicado mantém deploy Git desabilitado; não houve importação de projeto ou alteração remota de hospedagem.

## Backend: commit local pronto, push bloqueado

- Destino autorizado: [xandeezx/Backend_pi_iot](https://github.com/xandeezx/Backend_pi_iot).
- Branch **somente local**: `feature/vale-sensing-integracao-final`.
- Commit preparado: **`81f79c24f178c6fbd6e4d09f455a666c2c6c325c`**.
- Não existe URL publicada dessa branch: o push foi bloqueado antes de executar.
- `main` remoto permanece em **`be64ecbc2daf4d4b7c9db2c22ea75de5314dc9da`**.
- Cópia local com o histórico preservado: `.local/deploy/backend-review`.

**A revisão automática de aprovação rejeitou o push do backend.** Motivo informado: a branch preserva commits antigos com uma senha administrativa conhecida e seu envio ao repositório público foi considerado divulgação sensível não especificamente autorizada. Nenhuma tentativa de contornar a rejeição foi executada.

A ocorrência está em três arquivos do commit original já existente no remoto, conforme a auditoria anterior. A nova árvore está saneada e não introduz segredos; isso não apaga nem resolve a exposição histórica. O responsável foi consultado sobre preparar um plano de tratamento ou confirmar se a credencial já foi revogada. Não houve revogação, rotação, mudança de conta ou reescrita do histórico.

## Auditoria e preservação

Antes dos commits e do push, foram verificados os arquivos staged e objetos Git locais. O histórico novo do frontend e as árvores atuais dos dois projetos apresentaram **zero correspondências dos segredos conhecidos**, sem arquivos privados rastreados. A auditoria completa do backend continua registrando as três ocorrências legadas, também presentes no backup; não declarar o histórico inteiro limpo.

Não foram publicados `.env`, `.env.local`, `.local`, credenciais privadas, tokens reais, node_modules, .next, dados Mongo ou dumps. Os `.env.example` contêm somente campos vazios para segredos e configuração pública. A busca cobre valores privados conhecidos e padrões de alta confiança; não substitui auditoria integral de entropia ou de referências remotas indisponíveis.

O conector GitHub disponível não oferece criação de repositório; a criação privada e sua conferência foram realizadas pela API oficial usando a autenticação já armazenada no Git Credential Manager. O token permaneceu em memória, sem impressão ou gravação. A publicação do frontend usou Git normal, com refspec explícito para o destino autorizado, sem force push ou envio de tags.

Não houve deploy, alteração na Vercel/Render/Atlas, seed, migração, exclusão de dados ou alteração no repositório original da equipe. Não foram repetidos testes da aplicação porque esta etapa não alterou funcionalidades; a regressão anterior está registrada em `FINALIZACAO_INTEGRACOES.md`.

Relatório sanitizado privado: `.local/github-prep/publication-result.json`. O frontend está concluído; o backend depende do tratamento do bloqueio de aprovação, mantendo a proibição de force push e preservação de main.
