// Smoke Next -> sessao HttpOnly -> Express -> MongoDB, apenas no banco pi_iot_teste.
const assert = require('node:assert/strict');
const path = require('node:path');
const net = require('node:net');
const { spawn } = require('node:child_process');
const fs = require('node:fs');
const { randomBytes } = require('node:crypto');
process.env.NODE_ENV = 'test';
process.env.JWT_SECRET = randomBytes(32).toString('hex');
process.env.GEMINI_API_KEY = '';
process.env.CLIMAPI_TOKEN = '';
const mongoose = require('mongoose');
const app = require('../src/app');
const Usuario = require('../src/models/Usuario');
const Dispositivo = require('../src/models/Dispositivo');
const { registrarLeitura } = require('../src/services/ingestao');
const front = path.resolve(__dirname, '../../../frontend/Frontend-PI-IOT-feature-vale-sensing-frontend');
const delay = ms => new Promise(resolve => setTimeout(resolve, ms));
async function freePort() { const s = net.createServer(); await new Promise(r => s.listen(0, '127.0.0.1', r)); const p = s.address().port; await new Promise(r => s.close(r)); return p; }
async function main() {
  let api, next;
  try {
    await mongoose.connect('mongodb://127.0.0.1:27017/pi_iot_teste', { serverSelectionTimeoutMS: 8000 });
    await mongoose.connection.dropDatabase();
    await Promise.all(Object.values(mongoose.models).map(m => m.init()));
    const senha = randomBytes(24).toString('hex');
    for (const perfil of ['admin', 'analista', 'produtor']) await Usuario.create({ nome: `Teste ${perfil}`, email: `${perfil}@smoke.invalid`, perfil, senhaHash: await Usuario.gerarHash(senha) });
    const d = await Dispositivo.create({ _id: 'SMOKE-001', place: 'Local de teste', cultura: 'manga', propriedadeId: 'smoke', propriedadeNome: 'Propriedade de teste', fonte: 'simulado' });
    await registrarLeitura(d, { temperatura: 29, umidade: 65, medidoEm: new Date() }, { fonte: 'simulado' });
    api = await new Promise(r => { const s = app.listen(0, '127.0.0.1', () => r(s)); });
    const port = await freePort(); const origin = `http://127.0.0.1:${port}`;
    next = spawn(process.execPath, [path.join(front, 'node_modules/next/dist/bin/next'), 'start', '-p', String(port), '-H', '127.0.0.1'], { cwd: front, env: { ...process.env, NODE_ENV: 'production', BACKEND_API_URL: `http://127.0.0.1:${api.address().port}/api` }, stdio: 'ignore', windowsHide: true });
    let ready = false;
    for (let i = 0; i < 60; i++) { try { const r = await fetch(`${origin}/login`); if (r.ok) { ready = true; break; } } catch {} await delay(250); }
    assert(ready, 'Next nao iniciou');
    const anonymous = await fetch(`${origin}/admin`, { redirect: 'manual' }); assert.equal(anonymous.status, 307); assert.match(anonymous.headers.get('location'), /\/login$/);
    let checks = 1;
    const timings = [];
    for (const profile of ['produtor', 'analista', 'admin']) {
      const login = await fetch(`${origin}/api/session`, { method: 'POST', headers: { Origin: origin, 'Content-Type': 'application/json' }, body: JSON.stringify({ email: `${profile}@smoke.invalid`, senha }) });
      assert.equal(login.status, 200); const body = await login.json(); assert.equal(body.profile, profile);
      const cookieHeader = login.headers.get('set-cookie'); assert.match(cookieHeader, /HttpOnly/i); assert.match(cookieHeader, /SameSite=lax/i); assert(!('token' in body));
      const cookie = cookieHeader.split(';')[0]; const headers = { Cookie: cookie };
      for (const route of profile === 'produtor' ? ['/produtor', '/produtor/clima', '/produtor/alertas', '/produtor/colheita'] : profile === 'analista' ? ['/analista', '/analista/historico', '/analista/culturas', '/analista/mercado', '/analista/qualidade'] : ['/admin', '/admin/usuarios', '/admin/dispositivos', '/admin/dispositivos/SMOKE-001', '/admin/perfis', '/admin/relatorios?tipo=seguranca', '/admin/relatorios?tipo=operacao']) {
        const start = performance.now(); const r = await fetch(origin + route, { headers }); const html = await r.text(); timings.push({ route, ms: Math.round(performance.now() - start) }); assert.equal(r.status, 200, route); assert(!html.includes(senha), 'Senha vazou no HTML'); assert(!html.includes('NEXT_REDIRECT'), route); checks++;
      }
      if (profile !== 'admin') { assert.equal((await fetch(`${origin}/admin`, { headers, redirect: 'manual' })).status, 307); assert.equal((await fetch(`${origin}/api/backend/usuarios`, { headers })).status, 403); checks += 2; }
      const weather = await fetch(`${origin}/api/embrapa`, { headers }); assert.equal(weather.status, 503); assert.equal((await weather.json()).data, null); checks++;
      const ai = await fetch(`${origin}/api/assistant`, { method: 'POST', headers: { ...headers, Origin: origin, 'Content-Type': 'application/json' }, body: JSON.stringify({ text: 'Previsão do tempo?' }) }); assert.equal(ai.status, 503); checks++;
      const csrf = await fetch(`${origin}/api/backend/usuarios`, { method: 'POST', headers: { ...headers, Origin: 'https://example.invalid', 'Content-Type': 'application/json' }, body: '{}' }); assert.equal(csrf.status, 403); checks++;
      if (profile === 'admin') {
        const create = await fetch(`${origin}/api/backend/usuarios`, { method: 'POST', headers: { ...headers, Origin: origin, 'Content-Type': 'application/json' }, body: JSON.stringify({ nome: 'Usuario smoke', email: 'novo@smoke.invalid', senha, perfil: 'produtor' }) });
        assert.equal(create.status, 201); const u = await create.json(); assert(!('senhaHash' in u));
        const update = await fetch(`${origin}/api/backend/usuarios/${u.id}`, { method: 'PATCH', headers: { ...headers, Origin: origin, 'Content-Type': 'application/json' }, body: JSON.stringify({ nome: 'Usuario editado', ativo: false }) }); assert.equal(update.status, 200); assert.equal((await update.json()).ativo, false); checks += 2;
      }
      const logout = await fetch(`${origin}/api/session`, { method: 'DELETE', headers: { ...headers, Origin: origin } }); assert.equal(logout.status, 200); assert.match(logout.headers.get('set-cookie'), /Expires=/i); checks++;
    }
    console.log(`Smoke HTTP aprovado: ${checks} verificacoes; tres perfis, paginas, cookie HttpOnly, RBAC, CSRF, usuarios, provedores sem credenciais.`);
    fs.mkdirSync(path.join(__dirname, '../reports'), { recursive: true });
    const maxPageMs = Math.max(...timings.map(t => t.ms));
    fs.writeFileSync(path.join(__dirname, '../reports/smoke-http.json'), JSON.stringify({ at: new Date().toISOString(), checks, maxPageMs, timings, scope: 'HTTP local; nao mede renderizacao do navegador, rede externa ou carga concorrente.' }, null, 2));
    console.log(`Maior tempo de pagina no smoke HTTP local: ${maxPageMs} ms (nao mede navegador/carga).`);
  } finally {
    if (next) { const stopped = new Promise(r => next.once('exit', r)); next.kill(); await stopped; }
    if (api) await new Promise(r => api.close(r));
    if (mongoose.connection.readyState === 1) await mongoose.connection.dropDatabase();
    await mongoose.disconnect();
  }
}
main().catch(e => { console.error('Smoke falhou:', e.message); process.exitCode = 1; });
