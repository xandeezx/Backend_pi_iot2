// Verificacao real aditiva zero: consulta Mongo, assina sessoes em memoria, nao faz login.
const fs = require('node:fs'); const path = require('node:path'); const crypto = require('node:crypto');
const jwt = require('jsonwebtoken'); const { MongoClient } = require('mongodb');
const env = require('../src/config/env');
const { JSDOM } = require(path.resolve(__dirname, '../../../frontend/Frontend-PI-IOT-feature-vale-sensing-frontend/node_modules/jsdom'));
async function main() {
  if (!['127.0.0.1', 'localhost', '[::1]'].includes(new URL(env.mongoUri).hostname)) throw new Error('Exige Mongo local');
  const client = new MongoClient(env.mongoUri, { retryWrites: false, maxPoolSize: 1 });
  const report = { at: new Date().toISOString(), model: process.env.GEMINI_MODEL, climate: [], profiles: {}, checks: [], failed: [] };
  const check = (value, name) => (value ? report.checks : report.failed).push(name);
  const privateFiles = ['../.env', '../../../frontend/Frontend-PI-IOT-feature-vale-sensing-frontend/.env.local', '../.local/apresentacao/credenciais.env'].map(p => path.resolve(__dirname, p));
  const digest = data => crypto.createHash('sha256').update(data).digest('hex');
  const privateBefore = privateFiles.map(p => digest(fs.readFileSync(p)));
  const secrets = [process.env.GEMINI_API_KEY, process.env.CLIMAPI_CLIENT_ID, process.env.CLIMAPI_CLIENT_SECRET, process.env.CLIMAPI_TOKEN].filter(Boolean);
  const api = `http://127.0.0.1:${env.porta}/api`; const origin = 'http://127.0.0.1:3000';
  try {
    await client.connect(); const db = client.db();
    async function snapshot() {
      const hash = crypto.createHash('sha256');
      for (const name of (await db.listCollections({}, { nameOnly: true }).toArray()).map(c => c.name).sort()) {
        hash.update(name); for await (const doc of db.collection(name).find({}).sort({ _id: 1 })) hash.update(JSON.stringify(doc));
      }
      return hash.digest('hex');
    }
    const before = await snapshot();
    const tokens = {};
    for (const perfil of ['admin', 'analista', 'produtor']) {
      const user = await db.collection('usuarios').findOne({ ativo: true, perfil });
      if (!user) throw new Error('Perfil ativo ausente');
      tokens[perfil] = jwt.sign({ perfil, nome: user.nome, email: user.email }, env.jwtSecret, { subject: String(user._id), expiresIn: '5m' });
    }
    for (const local of ['petrolina', 'juazeiro']) for (const variable of ['tmax2m', 'tmin2m', 'rh2m', 'apcpsfc']) {
      const r = await fetch(`${api}/clima/previsao?local=${local}&variavel=${variable}`, { headers: { Authorization: `Bearer ${tokens.admin}` }, signal: AbortSignal.timeout(35000) });
      const d = await r.json();
      const valid = r.status === 200 && d.status === 'real' && d.data?.unitValidated && d.data.points?.length === 40 && d.data.points.every((p, i) => p.leadHours === (i + 1) * 6 && Number.isFinite(p.value));
      report.climate.push({ local, variable, status: r.status, run: d.modelRun, unit: d.data?.unit, points: d.data?.points?.length, valid: !!valid });
      check(valid, `Previsao real ${local}/${variable}`); check(!secrets.some(s => JSON.stringify(d).includes(s)), `Sem segredo ${local}/${variable}`);
    }
    for (const perfil of ['admin', 'analista', 'produtor']) {
      const cookie = { Cookie: `vs-session=${tokens[perfil]}` };
      const route = perfil === 'produtor' ? '/produtor/clima' : `/${perfil}`;
      const page = await fetch(`${origin}${route}`, { headers: cookie, redirect: 'manual', signal: AbortSignal.timeout(25000) });
      const html = await page.text(); const dom = new JSDOM(html); const doc = dom.window.document;
      check(page.status === 200, `Pagina ${perfil}`); check(!secrets.some(s => html.includes(s)), `HTML sem segredo ${perfil}`);
      const forecast = doc.querySelector('[aria-labelledby="weather-forecast"]');
      const graphs = forecast ? [...forecast.querySelectorAll('[role="group"][aria-label*="previsão Embrapa"]')] : [];
      if (perfil !== 'admin') {
        check(graphs.length === 8, `Oito graficos ClimAPI ${perfil}`);
        check(graphs.every(g => [...g.querySelectorAll('path[d]')].some(p => p.getAttribute('d').length > 20) && [...g.querySelectorAll('path[d]')].every(p => !/NaN|Infinity/.test(p.getAttribute('d')))), `SVGs validos ${perfil}`);
        check(forecast.textContent.includes('sensores IoT simulados'), `Fontes separadas ${perfil}`);
      }
      const result = { pageStatus: page.status, forecastGraphs: graphs.length }; dom.window.close();
      const chat = await fetch(`${origin}/api/assistant`, { method: 'POST', headers: { ...cookie, Origin: origin, 'Content-Type': 'application/json' }, body: JSON.stringify({ text: 'Em uma frase curta, explique por que previsão meteorológica não é leitura de sensor.' }), signal: AbortSignal.timeout(20000) });
      const answer = await chat.json();
      result.chatStatus = chat.status; result.answerPresent = answer.kind === 'answer' && typeof answer.text === 'string' && !!answer.text.trim();
      check(chat.status === 200 && result.answerPresent, `Gemini real ${perfil}`); check(!secrets.some(s => JSON.stringify(answer).includes(s)), `Chat sem segredo ${perfil}`);
      report.profiles[perfil] = result;
      await new Promise(resolve => setTimeout(resolve, 1500));
    }
    report.databaseUnchanged = before === await snapshot(); check(report.databaseUnchanged, 'Documentos Mongo preservados');
    report.credentialsUnchanged = privateFiles.every((p, i) => privateBefore[i] === digest(fs.readFileSync(p))); check(report.credentialsUnchanged, 'Arquivos privados preservados');
  } finally { await client.close(); }
  const dir = path.resolve(__dirname, '../.local/deploy'); fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, 'integracoes-final.json'), JSON.stringify(report, null, 2)); console.log(JSON.stringify(report, null, 2));
  if (report.failed.length) process.exitCode = 1;
}
main().catch(e => { console.error('Verificacao nao concluida:', e.name, '(detalhes privados omitidos)'); process.exitCode = 1; });
