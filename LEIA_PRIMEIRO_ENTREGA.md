# Vale Sensing — ambiente local para validação

Resultado atual das integrações locais: [FINALIZACAO_INTEGRACOES.md](FINALIZACAO_INTEGRACOES.md). ClimAPI OAuth2 e Gemini foram testados em rede. Preparação de nuvem: [DEPLOY_NUVEM.md](DEPLOY_NUVEM.md). Nenhum push ou deploy foi realizado.


Atualizado em **05/11/2026**. O ambiente local foi configurado e os três painéis foram conectados ao Express, preservando CSS e ativos visuais.

Acesse **http://127.0.0.1:3000/login** enquanto os processos locais estiverem rodando. Use a conta definida por `ADMIN_EMAIL` e `ADMIN_SENHA` no arquivo privado `backend/backend-pi-iot/.env`. Credenciais não devem ser copiadas para documentação ou chat.

Leia **[VALIDACAO_E_INTEGRACOES.md](VALIDACAO_E_INTEGRACOES.md)** para configuração, evidências, matriz RF01–RF12/RNF01–RNF11 e limitações. Esse é o registro atual; outros planos e diagnósticos do pacote descrevem etapas anteriores.

Para apresentar, siga **[APRESENTACAO_ACADEMICA.md](APRESENTACAO_ACADEMICA.md)**. O banco já recebeu 4 propriedades, 6 dispositivos, 4.320 leituras, 6 alertas e 8 eventos simulados. As credenciais privadas das contas Analista e Produtor estão somente em `backend/backend-pi-iot/.local/apresentacao/credenciais.env`.

## O que está funcionando localmente
- MongoDB persistente, API com health 200 e login real com cookie HttpOnly.
- Painéis `/produtor`, `/analista` e `/admin` conectados aos contratos autenticados do backend.
- Usuários persistidos, desativação com histórico preservado, alertas e relatórios reais do backend.
- ThingSpeak com validação, deduplicação e intervalo protegido por canal, inclusive sob concorrência.
- ClimAPI com OAuth2 Client Credentials, token em memória, cache, oito séries reais e gráficos separados das observações IoT simuladas.
- Gemini autenticado no Express, chave server-side e tratamento de indisponibilidade.

## O que depende de terceiros ou permanece demonstrativo
- ClimAPI e Gemini foram validados com as credenciais locais; ausência de configuração ou falha dos provedores continua gerando indisponibilidade, sem inventar dados. ThingSpeak ainda requer canal real.
- ClimAPI: JSON e unidades confirmados por chamadas reais e catálogo oficial. Horizontes relativos são usados porque o horário exato da execução não é fornecido; precipitação não é somada em totais diários.
- Janela de colheita depende de Data Science. Mercado, demanda e logística reais ainda não têm contrato integrado.
- As telas antigas fora dos três painéis mantêm dados demonstrativos. Simulações persistidas no Mongo continuam identificadas como demonstração.
- Nuvem, escala, SLA, LGPD completa, isolamento por propriedade e usabilidade com usuários não foram homologados.

## Verificações
- Backend: **67 testes aprovados**.
- Frontend: **18 testes Node + 433 testes Vitest aprovados**.
- TypeScript e build aprovados; lint sem erros, com 1 aviso existente sobre fonte.
- Verificação acadêmica: **88 verificações HTTP/DOM aprovadas**, com os três perfis e dados persistidos, sem limpar o banco. Os gráficos SVG foram conferidos sem NaN/Infinity. A inspeção visual no navegador permanece manual.
- Auditoria das dependências de produção: **0 vulnerabilidades reportadas**, frontend e backend. Pendências das ferramentas de desenvolvimento constam no relatório.

## Reiniciar
Em `backend/backend-pi-iot`, execute `npm run mongo:local` em um terminal e `npm run dev` em outro. Em `frontend/Frontend-PI-IOT-feature-vale-sensing-frontend`, execute `npm run dev -- --hostname 127.0.0.1` em um terceiro terminal. Não duplique processos nas mesmas portas.

O seed acadêmico foi executado duas vezes: a primeira preservou os 7 documentos preexistentes; a segunda inseriu zero registros e preservou os 4.354 documentos comparados. Não houve limpeza de banco existente, exclusão de dados ou deploy. Para repetir: `npm run seed:apresentacao`; para verificar sem limpar dados: `npm run verify:apresentacao`, ambos na pasta do backend.


