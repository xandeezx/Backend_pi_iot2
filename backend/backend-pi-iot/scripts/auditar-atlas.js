// Auditoria estrutural SOMENTE LEITURA. Nao importa app/server, nao usa mongoose.connect,
// nao cria indices/colecoes, nao autentica usuarios da aplicacao e nao executa jobs.
const fs = require('node:fs');
const path = require('node:path');
const { createHash } = require('node:crypto');
const dotenv = require('dotenv');
const mongoose = require('mongoose');
const models = ['Usuario', 'Dispositivo', 'Leitura', 'Alerta', 'LogAcesso', 'Mercado'].map(name => require(`../src/models/${name}`));
const { MongoClient } = mongoose.mongo;

function carregarUri(arquivo) {
  const values = dotenv.parse(fs.readFileSync(arquivo));
  const uri = values.MONGO_URI;
  if (typeof uri !== 'string' || !/^mongodb(?:\+srv)?:\/\//.test(uri) || !uri.includes('.mongodb.net')) throw new Error('ATLAS_URI_AUSENTE');
  const semCredencial = uri.slice(uri.lastIndexOf('@') + 1);
  const banco = semCredencial.split('/')[1]?.split('?')[0];
  if (!banco) throw new Error('ATLAS_BANCO_NAO_EXPLICITO');
  return { uri, banco: decodeURIComponent(banco) };
}
function categoriaErro(e) {
  const text = `${e.name} ${e.message}`;
  if (/AuthenticationFailed|bad auth|authentication failed/i.test(text)) return 'autenticacao-recusada';
  if (/ENOTFOUND|querySrv|ENODATA/i.test(text)) return 'dns-indisponivel';
  if (/SSL|TLS|certificate/i.test(text)) return 'tls-indisponivel';
  if (/not authorized|Unauthorized/i.test(text)) return 'permissao-de-leitura-insuficiente';
  if (/timeout|timed out|server selection|ECONNREFUSED/i.test(text)) return 'rede-timeout-ou-ip-nao-liberado';
  if (/ATLAS_/.test(text)) return e.message;
  return 'consulta-nao-concluida';
}
async function auditarAtlas(arquivo) {
  const { uri, banco } = carregarUri(arquivo);
  const client = new MongoClient(uri, { serverSelectionTimeoutMS: 10000, connectTimeoutMS: 8000, socketTimeoutMS: 12000, maxPoolSize: 1, retryWrites: false, appName: 'ValeSensing-auditoria-somente-leitura' });
  const report = { at: new Date().toISOString(), modo: 'somente-leitura', bancoFingerprint: createHash('sha256').update(banco).digest('hex').slice(0, 12), colecoes: [], alteracoesExecutadas: 0 };
  try {
    await client.connect();
    const db = client.db(banco);
    await db.command({ ping: 1 });
    const existentes = new Set((await db.listCollections({}, { nameOnly: true, maxTimeMS: 5000 }).toArray()).map(c => c.name));
    for (const model of models) {
      const nome = model.collection.collectionName;
      if (!existentes.has(nome)) { report.colecoes.push({ model: model.modelName, existe: false }); continue; }
      const collection = db.collection(nome);
      const amostra = await collection.find({}, { maxTimeMS: 5000 }).limit(200).toArray();
      const erros = {}; const tipos = {};
      for (const doc of amostra) {
        for (const [key, value] of Object.entries(doc)) {
          if (key === 'senhaHash' || key === 'email' || key === 'note') continue;
          const t = value === null ? 'null' : value instanceof Date ? 'Date' : Array.isArray(value) ? 'Array' : typeof value;
          tipos[key] = [...new Set([...(tipos[key] || []), t])];
        }
        try { await new model(doc).validate(); }
        catch (validation) { for (const key of Object.keys(validation.errors || {})) erros[key] = (erros[key] || 0) + 1; }
      }
      const indices = (await collection.listIndexes({ maxTimeMS: 5000 }).toArray()).map(i => ({ campos: i.key, unico: !!i.unique }));
      const item = { model: model.modelName, existe: true, total: await collection.countDocuments({}, { maxTimeMS: 5000 }), amostrados: amostra.length, errosPorCampo: erros, tipos, indices };
      if (model.modelName === 'Dispositivo') item.pendenciasMetadados = { semCultura: amostra.filter(d => !['manga', 'uva'].includes(d.cultura)).length, semPropriedade: amostra.filter(d => !d.propriedadeId || !d.propriedadeNome).length };
      if (model.modelName === 'Usuario' || model.modelName === 'Leitura') {
        const group = model.modelName === 'Usuario' ? '$email' : { dispositivo: '$dispositivo', medidoEm: '$medidoEm' };
        const duplicate = await collection.aggregate([{ $group: { _id: group, n: { $sum: 1 } } }, { $match: { n: { $gt: 1 } } }, { $count: 'grupos' }], { maxTimeMS: 5000, allowDiskUse: false }).toArray();
        item.gruposDuplicados = duplicate[0]?.grupos || 0;
      }
      report.colecoes.push(item);
    }
    report.conexao = 'conectado';
    report.compatibilidade = report.colecoes.some(c => Object.keys(c.errosPorCampo || {}).length) ? 'pendencias-estruturais-na-amostra' : 'sem-erros-na-amostra-nao-equivale-a-homologacao';
    report.paineis = report.colecoes.some(c => c.pendenciasMetadados?.semCultura || c.pendenciasMetadados?.semPropriedade) ? 'cadastros-legados-sem-cultura-ou-propriedade-nao-alimentam-todas-as-agregacoes' : 'metadados-da-amostra-sem-pendencias';
    return report;
  } finally { await client.close(); }
}
async function main() {
  const args = process.argv.slice(2); const index = args.indexOf('--env-file');
  if (index < 0 || !args[index + 1]) throw new Error('ATLAS_ENV_FILE_OBRIGATORIO');
  let report;
  try { report = await auditarAtlas(path.resolve(args[index + 1])); }
  catch (e) { report = { at: new Date().toISOString(), modo: 'somente-leitura', conexao: 'nao-comprovada', motivo: categoriaErro(e), alteracoesExecutadas: 0 }; process.exitCode = 1; }
  const dir = path.join(__dirname, '../.local/deploy'); fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, 'atlas-audit.json'), JSON.stringify(report, null, 2));
  console.log(JSON.stringify({ conexao: report.conexao, modo: report.modo, motivo: report.motivo, compatibilidade: report.compatibilidade, paineis: report.paineis, alteracoesExecutadas: report.alteracoesExecutadas, colecoes: report.colecoes?.map(c => ({ model: c.model, total: c.total, amostrados: c.amostrados, errosPorCampo: c.errosPorCampo, pendenciasMetadados: c.pendenciasMetadados })) }, null, 2));
}
if (require.main === module) main().catch(() => { console.error('Auditoria nao concluida; nenhuma URI ou credencial foi exibida.'); process.exitCode = 1; });
module.exports = { auditarAtlas, carregarUri, categoriaErro };
