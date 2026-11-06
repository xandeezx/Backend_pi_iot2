// Teste local real, sem login ou escrita no Mongo. Nunca imprime chave ou JWT.
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const jwt = require('jsonwebtoken');
const { MongoClient } = require('mongodb');
const env = require('../src/config/env');

async function main() {
  const uri = new URL(env.mongoUri);
  if (!['127.0.0.1', 'localhost', '[::1]'].includes(uri.hostname)) throw new Error('Verificacao limitada ao Mongo local');
  const client = new MongoClient(env.mongoUri, { maxPoolSize: 1, retryWrites: false });
  const report = { at: new Date().toISOString(), keyLoaded: !!process.env.GEMINI_API_KEY, model: process.env.GEMINI_MODEL || 'gemini-2.5-flash' };
  try {
    await client.connect();
    const db = client.db();
    async function snapshot() {
      const hash = crypto.createHash('sha256');
      const collections = (await db.listCollections({}, { nameOnly: true }).toArray()).map(c => c.name).sort();
      for (const name of collections) {
        hash.update(name);
        for await (const doc of db.collection(name).find({}).sort({ _id: 1 })) hash.update(JSON.stringify(doc));
      }
      return hash.digest('hex');
    }
    const before = await snapshot();
    report.profiles = {};
    for (const perfil of ['admin', 'analista', 'produtor']) {
    const user = await db.collection('usuarios').findOne({ ativo: true, perfil });
    if (!user) throw new Error('Usuario ativo necessario para teste autenticado somente de leitura');
    const token = jwt.sign({ perfil: user.perfil, nome: user.nome, email: user.email }, env.jwtSecret, { subject: String(user._id), expiresIn: '5m' });
    report.profiles[perfil] = {};
    const page = await fetch(`http://127.0.0.1:3000/${perfil}`, { headers: { Cookie: `vs-session=${token}` }, redirect: 'manual', signal: AbortSignal.timeout(20000) });
    report.profiles[perfil].pageStatus = page.status;
    await page.text();
    for (const [name, url, auth] of [
      ['backend', `http://127.0.0.1:${env.porta}/api/assistant`, { Authorization: `Bearer ${token}` }],
      ['frontend', 'http://127.0.0.1:3000/api/assistant', { Cookie: `vs-session=${token}`, Origin: 'http://127.0.0.1:3000' }],
    ]) {
      if (name === 'backend' && process.argv.includes('--frontend-only')) continue;
      const response = await fetch(url, { method: 'POST', headers: { ...auth, 'Content-Type': 'application/json' }, body: JSON.stringify({ text: 'Explique em uma frase a diferença entre observação de sensor e previsão meteorológica.' }), signal: AbortSignal.timeout(25000) });
      const body = await response.json();
      report.profiles[perfil][name] = { status: response.status, kind: body.kind, code: body.code, answerPresent: body.kind === 'answer' && typeof body.text === 'string' && !!body.text.trim(), secretExposed: !!process.env.GEMINI_API_KEY && JSON.stringify(body).includes(process.env.GEMINI_API_KEY) };
      await new Promise(resolve => setTimeout(resolve, 1000));
    }
    }
    report.databaseUnchanged = before === await snapshot();
    const dir = path.join(__dirname, '../.local/deploy'); fs.mkdirSync(dir, { recursive: true });
    fs.writeFileSync(path.join(dir, 'gemini-verification.json'), JSON.stringify(report, null, 2));
    console.log(JSON.stringify(report, null, 2));
    if (!report.databaseUnchanged || Object.values(report.profiles).some(p => p.pageStatus !== 200 || Object.values(p).filter(r => typeof r === 'object').some(r => r.secretExposed || r.status !== 200 || !r.answerPresent))) process.exitCode = 1;
  } finally { await client.close(); }
}
main().catch(error => { console.error('Falha na verificacao local:', error.name, '(detalhes privados omitidos)'); process.exitCode = 1; });
