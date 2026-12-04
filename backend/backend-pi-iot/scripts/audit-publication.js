const fs = require('node:fs');
const path = require('node:path');
const { execFileSync } = require('node:child_process');
const dotenv = require('dotenv');
// Somente leitura das fontes. Os valores privados ficam na memoria e nunca sao impressos.
const backend = path.resolve(__dirname, '..');
const candidateRoot = path.resolve(backend, '../..');
const root = fs.existsSync(path.join(candidateRoot, 'frontend/Frontend-PI-IOT-feature-vale-sensing-frontend')) ? candidateRoot : backend;
const frontend = path.join(root, 'frontend/Frontend-PI-IOT-feature-vale-sensing-frontend');
const args = process.argv.slice(2); const pos = args.indexOf('--private-env');
const files = [path.join(backend, '.env'), path.join(backend, '.local/apresentacao/credenciais.env'), path.join(frontend, '.env.local'), ...(pos >= 0 && args[pos + 1] ? [path.resolve(args[pos + 1])] : [])];
const secrets = [];
for (const file of files.filter(f => fs.existsSync(f))) {
  const values = dotenv.parse(fs.readFileSync(file));
  for (const [key, value] of Object.entries(values)) {
    if (!value || value.length < 8) continue;
    if (/SECRET|SENHA|TOKEN|(?:^|_)KEY$|CLIMAPI_CLIENT_ID/.test(key)) secrets.push(value);
    if (/MONGO.*URI/.test(key) && value.includes('@')) {
      secrets.push(value);
      try { const credentials = value.slice(value.indexOf('://') + 3, value.lastIndexOf('@')); const password = credentials.slice(credentials.indexOf(':') + 1); if (password.length >= 8) secrets.push(password, decodeURIComponent(password)); } catch {}
    }
  }
}
const ignoredDirs = new Set(['.git', 'node_modules', '.next', '.local', '.vercel', '.render', 'reports', 'coverage', 'backup', 'backups', 'private', 'dados-privados']);
const hits = []; let scanned = 0;
function walk(dir, bundle = false) {
  if (!fs.existsSync(dir)) return;
  for (const item of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, item.name);
    if (item.isDirectory()) { if (bundle || !ignoredDirs.has(item.name)) walk(p, bundle); continue; }
    if (!bundle && ((item.name.startsWith('.env') && item.name !== '.env.example') || !/\.(?:js|mjs|cjs|ts|tsx|json|md|yaml|yml)$/.test(item.name))) continue;
    const content = fs.readFileSync(p); scanned++;
    if (secrets.some(s => content.includes(Buffer.from(s)))) hits.push(path.relative(root, p).replaceAll('\\', '/'));
  }
}
walk(root); walk(path.join(frontend, '.next/static'), true);
const report = { at: new Date().toISOString(), arquivosVerificados: scanned, correspondencias: hits, valoresPrivadosExibidos: false, limites: 'Busca literal dos segredos locais conhecidos; nao substitui varredura de todo o historico ou classificacao manual de dados pessoais.' };
const dir = path.join(backend, '.local/deploy'); fs.mkdirSync(dir, { recursive: true }); fs.writeFileSync(path.join(dir, 'publication-audit.json'), JSON.stringify(report, null, 2));
console.log(JSON.stringify(report, null, 2));
if (hits.length) process.exitCode = 1;
// Se executado em checkout Git, verifica tambem que nao ha arquivos privados rastreados.
try {
  const tracked = execFileSync('git', ['--no-optional-locks', '-C', root, 'ls-files', '-z'], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).split('\0').filter(Boolean);
  const privateTracked = tracked.filter(p => /(^|\/)(?:\.env(?:\.|$)|\.local\/|\.vercel\/|reports\/)/.test(p) && !p.endsWith('/.env.example') && p !== '.env.example');
  console.log(JSON.stringify({ arquivosPrivadosRastreados: privateTracked.length, caminhos: privateTracked }));
  if (privateTracked.length) process.exitCode = 1;
} catch { console.log('Pacote atual sem Git; verificar arquivos rastreados no checkout de revisao antes de qualquer publicacao.'); }
