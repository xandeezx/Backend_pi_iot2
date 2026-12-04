# Vale Sensing — preparação para GitHub

Estado em **05/11/2026**. **Commit local criado; nenhuma publicação executada.** Sem deploy, seed, migração, alteração de funcionalidades ou reescrita de histórico.

## Backend

- Origem identificada no backup: [xandeezx/Backend_pi_iot](https://github.com/xandeezx/Backend_pi_iot), branch `main`.
- `git ls-remote` confirmou `main` em `be64ecbc2daf4d4b7c9db2c22ea75de5314dc9da`, o mesmo commit preservado no backup. A conta GitHub conectada possui permissão de escrita; a confirmação de que esse é o destino atual da equipe ainda foi solicitada ao responsável.
- Cópia de revisão local: `.local/deploy/backend-review`, sem modificar o Git do backup.
- Branch própria: `prepare/github-academic-20261105`.
- Commit: **`d1a863fab6fe2b71393739469c9d062b3a84cd9d`**, filho direto do commit original acima. Diretório de trabalho limpo após commit.
- Árvore atual: 79 arquivos rastreados. Nenhum `.env`, `.env.local`, `.local`, arquivo de credenciais, token privado, node_modules, .next ou banco local foi incluído. `.env.example` contém apenas configuração pública e espaços vazios para segredos.

**A branch é somente local. Não existe URL de branch publicada.** Não houve push, force push ou alteração de branches remotas.

## Bloqueio de segurança encontrado no histórico

A auditoria ampliada examinou todos os objetos Git locais, incluindo objetos não alcançáveis, commits, tags e blobs, tanto da cópia quanto do backup. Combinou os valores privados conhecidos com padrões de tokens Google/GitHub, chaves AWS, chaves privadas, JWT e URI Mongo autenticada. Também verificou caminhos privados rastreados e arquivos fontes atuais.

Foi encontrado um valor correspondente a `ADMIN_SENHA` do ambiente de backup em três arquivos do commit inicial: `README.md`, `src/config/env.js` e `docs/requests.http`. O valor não é reproduzido aqui. Isso não confirma que a senha ainda seja usada por uma conta; exige investigação do responsável. O `.env` não foi rastreado, mas o mesmo valor havia sido incorporado em código/documentação.

O exemplo HTTP atual ainda continha esse valor; foi substituído por `{{adminSenha}}`, sem alterar credenciais, contas ou funcionalidades. Os demais arquivos atuais já estavam saneados. A árvore do novo commit não contém correspondências dos valores privados conhecidos. **O segredo permanece nos commits antigos preservados**, portanto a auditoria completa continua reprovada e o push está bloqueado.

Não foi feita rotação, revogação, alteração de conta, limpeza de objetos ou reescrita do histórico. O responsável deve tratar a exposição histórica e avaliar revogação/rotação onde a credencial tenha sido usada, antes de decidir o procedimento da equipe. Não resolver este bloqueio com force push ou um histórico substituto sem autorização.

## Frontend

O frontend atual em `frontend/Frontend-PI-IOT-feature-vale-sensing-frontend` e seu backup não contêm `.git`. Não foi possível confirmar remote, branches, histórico ou repositório vinculado à Vercel. A busca conectada não forneceu correspondência confiável que permita assumir o destino.

Foram separados **299 arquivos de fontes** em `.local/github-prep/frontend-source`, com manifesto privado em `.local/github-prep/frontend-manifest.json`. Foram excluídos ambientes privados, credenciais, dependências, builds, caches e dados locais. Não foi inicializado um Git novo nem criado commit raiz, pois isso substituiria o histórico desconhecido da equipe. Não houve alteração funcional nas fontes do frontend.

Quando o repositório correto for confirmado, obter um checkout desse histórico e integrar a cópia filtrada em branch própria, conciliando alterações posteriores dos colegas. Somente então criar o commit correspondente e avaliar publicação. Não publicar em repositório inferido pelo nome da pasta.

## Evidências e próximos passos

Relatórios privados: `.local/github-prep/secret-audit.json`, `result.json` e `frontend-manifest.json`. O scanner retorna falha intencionalmente enquanto existirem ocorrências históricas; não interpretar a árvore atual saneada como histórico limpo. A busca não substitui auditoria completa de entropia, refs remotos não disponíveis ou classificação manual de dados pessoais.

Não foram executados testes de aplicação, seed, chamadas a provedores ou operações no banco nesta preparação, pois não houve mudança funcional. A regressão anterior permanece documentada em [FINALIZACAO_INTEGRACOES.md](FINALIZACAO_INTEGRACOES.md).

Para continuar, faltam: confirmação dos repositórios/branches atuais da equipe, identificação do histórico do frontend e tratamento aprovado da exposição histórica do backend. O commit local já é revisável; nenhum push será executado enquanto esses pontos permanecerem incertos.
