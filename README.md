# Vale Sensing — frontend e backend

Entrega completa para VS Code no Windows, com histórico Git novo. Inclui código, testes, scripts, Gemini, ClimAPI e os painéis `/produtor`, `/analista` e `/admin`. As credenciais e o MongoDB local não fazem parte do repositório.

## Abrir na faculdade

Instale Git, Node.js 24.x (com npm), VS Code e 7-Zip. No PowerShell:

```powershell
git clone --branch vale-sensing-completo https://github.com/xandeezx/Backend_pi_iot2.git
cd Backend_pi_iot2
code .
```

O repositório foi confirmado como **privado** em 05/11/2026; use uma conta com acesso. Frontend: `frontend/Frontend-PI-IOT-feature-vale-sensing-frontend`. Backend: `backend/backend-pi-iot`.

## Configuração privada

Receba `Vale-Sensing-configuracao-privada.7z` pelo Google Drive com acesso **Restrito**, compartilhado somente com a conta destinatária. Receba a senha por outro canal. Extraia o `.7z` com 7-Zip e depois o `CONFIGURACAO.zip` na raiz do clone, preservando as pastas. Não coloque o pacote, a senha nem os arquivos reais de ambiente no Git. O pacote não contém banco, dumps ou logs.

Como alternativa, crie os ambientes a partir dos exemplos e preencha seus próprios valores:

```powershell
Copy-Item backend/backend-pi-iot/.env.example backend/backend-pi-iot/.env
Copy-Item frontend/Frontend-PI-IOT-feature-vale-sensing-frontend/.env.local.example frontend/Frontend-PI-IOT-feature-vale-sensing-frontend/.env.local
```

Não execute esses comandos sobre configurações privadas já restauradas. Defina `JWT_SECRET`, `ADMIN_EMAIL` e `ADMIN_SENHA`; para Gemini, `GEMINI_API_KEY`; para ClimAPI, `CLIMAPI_CLIENT_ID` e `CLIMAPI_CLIENT_SECRET` (ou `CLIMAPI_TOKEN`). Segredos ficam no Express, nunca em variáveis `NEXT_PUBLIC_*`. Os exemplos não contêm valores secretos. O modelo Gemini e as demais opções estão no exemplo do backend. Use a mesma origem para navegador e `FRONT_URL` (padrão `http://localhost:3000`).

## Instalar dependências

```powershell
Push-Location backend/backend-pi-iot
npm ci
Pop-Location
Push-Location frontend/Frontend-PI-IOT-feature-vale-sensing-frontend
npm ci
Pop-Location
```

## Executar

Em três terminais PowerShell na raiz do clone:

```powershell
# Terminal 1: somente se não houver MongoDB usando a porta configurada
cd backend/backend-pi-iot
npm run mongo:local
```

```powershell
# Terminal 2
cd backend/backend-pi-iot
npm run dev
```

```powershell
# Terminal 3
cd frontend/Frontend-PI-IOT-feature-vale-sensing-frontend
npm run dev
```

Abra `http://localhost:3000/login`. API: `http://localhost:3333/api`. Não duplique processos nas mesmas portas. `mongo:local` mantém dados na pasta ignorada `.local/mongo` e pode baixar o binário na primeira execução. Se já houver MongoDB, configure `MONGO_URI` e dispense o terminal 1.

O banco da máquina de origem não foi transferido. Uma instalação nova não terá suas propriedades, leituras ou contas de apresentação. O backend pode criar o administrador configurado ao iniciar; revise `BOOTSTRAP_ADMIN` e as opções de tarefas em segundo plano antes de conectar a um banco existente. Nenhum seed deve ser executado como parte desta transferência. Gemini e ClimAPI precisam de internet e credenciais válidas; ThingSpeak requer configuração própria. As limitações funcionais estão em `VALIDACAO_E_INTEGRACOES.md`.

## Verificação e testes

```powershell
node verificar_estrutura.js
cd frontend/Frontend-PI-IOT-feature-vale-sensing-frontend
npm test
npm run typecheck
npm run lint
npm run build
```

O backend oferece `npm test`, mas a suíte usa seed e limpeza de banco de teste. **Não execute sob a restrição de não executar seed nem apagar banco.** Os testes foram preservados; resultados anteriores estão em `FINALIZACAO_INTEGRACOES.md`. Os documentos antigos descrevem outros destinos e estados anteriores: para esta transferência prevalecem este README e `TRANSFERENCIA_FACULDADE.md`.
