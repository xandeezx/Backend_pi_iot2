# Transferência para a faculdade — 05/11/2026

Destino: https://github.com/xandeezx/Backend_pi_iot2 (privado na consulta autenticada).

Frontend e backend publicados juntos na branch `vale-sensing-completo`, com histórico independente, sem importar objetos ou commits dos projetos antigos. A branch `main` preexistente é preservada. Código funcional, testes, scripts e integrações são copiados sem alterações; foram adicionados documentação, exemplo `.env.local.example` e regras de exclusão.

Todos os arquivos candidatos foram verificados contra valores secretos dos ambientes locais atuais e do backup disponível, além de padrões de tokens GitHub, chaves Google/AWS, chaves privadas, JWTs e URI MongoDB com credenciais. A auditoria não é garantia contra todo formato possível de segredo. Nenhum ambiente real, dependência instalada, build Next.js, banco, dump, log ou pacote privado foi incluído.

Configuração privada: pacote 7z com AES-256 e nomes de arquivos criptografados, senha aleatória separada e teste de integridade aprovado. Preparado localmente para envio pelo Google Drive restrito; não foi enviado ao Drive nesta etapa. Nunca envie o arquivo de senha junto ao pacote.

Não houve seed, limpeza de banco ou mudança de funcionalidades. A suíte backend não foi executada, pois realiza seed e limpeza em bancos de teste. Consulte o README para execução Windows e os relatórios existentes para validações funcionais anteriores.

Validação desta transferência: 18 testes Node e 448 testes Vitest do frontend aprovados. Verificação estrutural dos nove componentes aprovada. Fontes, testes, scripts e ativos comparados byte a byte com a origem antes do commit.
