// Verifica presença estrutural, sem afirmar integração funcional. Execute: node verificar_estrutura.js
const fs = require('node:fs');
const path = require('node:path');
const root = __dirname;
const front = path.join(root, 'frontend/Frontend-PI-IOT-feature-vale-sensing-frontend');
const back = path.join(root, 'backend/backend-pi-iot');
const items = [
  ['Painel produtor', path.join(front, 'app/produtor/page.tsx')],
  ['Painel analista', path.join(front, 'app/analista/page.tsx')],
  ['Painel administrador', path.join(front, 'app/admin/(painel)/page.tsx')],
  ['Contratos do frontend', path.join(front, 'lib/data/source.ts')],
  ['Adaptador assistente', path.join(front, 'lib/assistant/adapter.ts')],
  ['Rota Gemini', path.join(front, 'app/api/assistant/route.ts')],
  ['Rota Embrapa', path.join(front, 'app/api/embrapa/route.ts')],
  ['Backend Express', path.join(back, 'src/app.js')],
  ['Backend ThingSpeak', path.join(back, 'src/jobs/agendador.js')],
];
let errors = 0;
for(const [label, file] of items) {
  const ok = fs.existsSync(file);
  console.log(`${ok ? 'OK' : 'FALTA'} - ${label}`);
  if(!ok) errors++;
}
const datasource = fs.readFileSync(path.join(front,'lib/data/source.ts'),'utf8');
console.log(datasource.includes('return mockDataSource') ? 'AVISO: dados dos paineis ainda mockados' : 'Verificar origem de dados');
if (errors) process.exitCode = 1;
