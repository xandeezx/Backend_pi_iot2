const fs = require('node:fs');
const path = require('node:path');
const { randomBytes, createHash } = require('node:crypto');
const mongoose = require('mongoose');
const dotenv = require('dotenv');
const env = require('../src/config/env');
const { conectarBanco, desconectarBanco } = require('../src/config/db');
const { popularApresentacao, validarLocal } = require('../src/services/seedApresentacao');
const DemoSeed = require('../src/models/DemoSeed');
const arquivoCredenciais = path.join(__dirname, '../.local/apresentacao/credenciais.env');

function lerCredenciais({ criar = false } = {}) {
  if (!fs.existsSync(arquivoCredenciais) && criar) {
    fs.mkdirSync(path.dirname(arquivoCredenciais), { recursive: true });
    const suffix = randomBytes(6).toString('hex');
    const texto = `# Credenciais exclusivas do ambiente local. Nao publicar.\nTEST_ANALISTA_EMAIL=analista.${suffix}@apresentacao.invalid\nTEST_ANALISTA_SENHA=${randomBytes(24).toString('base64url')}\nTEST_PRODUTOR_EMAIL=produtor.${suffix}@apresentacao.invalid\nTEST_PRODUTOR_SENHA=${randomBytes(24).toString('base64url')}\n`;
    try { fs.writeFileSync(arquivoCredenciais, texto, { flag: 'wx', mode: 0o600 }); }
    catch (e) { if (e.code !== 'EEXIST') throw e; }
  }
  const values = dotenv.parse(fs.readFileSync(arquivoCredenciais));
  return { analista: { email: values.TEST_ANALISTA_EMAIL, senha: values.TEST_ANALISTA_SENHA }, produtor: { email: values.TEST_PRODUTOR_EMAIL, senha: values.TEST_PRODUTOR_SENHA } };
}
async function main() {
  validarLocal(env.mongoUri);
  try {
    await conectarBanco();
    if (!fs.existsSync(arquivoCredenciais) && await DemoSeed.exists({ _id: 'apresentacao-academica-v1' })) throw new Error('Arquivo privado ausente para carga ja existente; credenciais nao serao recriadas nem redefinidas.');
    const existentes = [];
    const hash = doc => createHash('sha256').update(JSON.stringify(doc)).digest('hex');
    for (const c of await mongoose.connection.db.listCollections().toArray()) {
      if (c.name.startsWith('system.')) continue;
      for (const doc of await mongoose.connection.db.collection(c.name).find().toArray()) existentes.push({ collection: c.name, id: doc._id, hash: hash(doc) });
    }
    const result = await popularApresentacao({ credenciais: lerCredenciais({ criar: true }), comHistorico: !process.argv.includes('--sem-historico') });
    let preservados = 0;
    for (const e of existentes) { const doc = await mongoose.connection.db.collection(e.collection).findOne({ _id: e.id }); if (doc && hash(doc) === e.hash) preservados++; }
    result.preservacao = { existentesAntes: existentes.length, preservadosSemAlteracao: preservados, diferencasDuranteExecucao: existentes.length - preservados };
    fs.mkdirSync(path.dirname(arquivoCredenciais), { recursive: true });
    fs.writeFileSync(path.join(path.dirname(arquivoCredenciais), 'resultado-seed.json'), JSON.stringify(result, null, 2));
    console.log(JSON.stringify(result, null, 2));
    console.log('Credenciais salvas somente em .local/apresentacao/credenciais.env (arquivo privado, ignorado pelo Git).');
  } finally { await desconectarBanco(); }
}
if (require.main === module) main().catch(() => { console.error('Seed nao concluido. Verifique MongoDB local, arquivo privado e possivel conflito de identificadores. Nenhum registro existente e sobrescrito pelo seed.'); process.exitCode = 1; });
module.exports = { main, lerCredenciais, arquivoCredenciais };
