const { createHash } = require('node:crypto');
const mongoose = require('mongoose');
const Propriedade = require('../models/Propriedade');
const Dispositivo = require('../models/Dispositivo');
const Leitura = require('../models/Leitura');
const Usuario = require('../models/Usuario');
const Alerta = require('../models/Alerta');
const LogAcesso = require('../models/LogAcesso');
const DemoSeed = require('../models/DemoSeed');
const { chaveDia, chaveHora } = require('../utils');
const { valorSimulado } = require('./simulador');

const SEED_ID = 'apresentacao-academica-v1';
const oid = key => new mongoose.Types.ObjectId(createHash('sha256').update(`${SEED_ID}:${key}`).digest('hex').slice(0, 24));
const PROPRIEDADES = [
  { _id: 'DEMO-PET-MANGA', nome: 'Propriedade demonstrativa Manga Petrolina', cultura: 'manga', municipio: 'Petrolina', uf: 'PE' },
  { _id: 'DEMO-PET-UVA', nome: 'Propriedade demonstrativa Uva Petrolina', cultura: 'uva', municipio: 'Petrolina', uf: 'PE' },
  { _id: 'DEMO-JUA-MANGA', nome: 'Propriedade demonstrativa Manga Juazeiro', cultura: 'manga', municipio: 'Juazeiro', uf: 'BA' },
  { _id: 'DEMO-JUA-UVA', nome: 'Propriedade demonstrativa Uva Juazeiro', cultura: 'uva', municipio: 'Juazeiro', uf: 'BA' },
];
const DISPOSITIVOS = [
  { _id: 'DEMO-PET-MANGA-01', propriedade: 'DEMO-PET-MANGA', papel: 'campo', baseTemp: 27, baseUmid: 65 },
  { _id: 'DEMO-PET-UVA-01', propriedade: 'DEMO-PET-UVA', papel: 'campo', baseTemp: 35, baseUmid: 58 },
  { _id: 'DEMO-JUA-MANGA-01', propriedade: 'DEMO-JUA-MANGA', papel: 'campo', baseTemp: 28, baseUmid: 62, offline: true },
  { _id: 'DEMO-JUA-UVA-01', propriedade: 'DEMO-JUA-UVA', papel: 'campo', baseTemp: 26, baseUmid: 70 },
  { _id: 'DEMO-PET-PACK-01', propriedade: 'DEMO-PET-MANGA', papel: 'packing', baseTemp: 17, baseUmid: 65 },
  { _id: 'DEMO-JUA-PACK-01', propriedade: 'DEMO-JUA-UVA', papel: 'packing', baseTemp: 18, baseUmid: 45 },
];

function validarLocal(uri) {
  let url;
  try { url = new URL(uri); } catch { throw new Error('Seed exige URI MongoDB local valida.'); }
  if (process.env.NODE_ENV === 'production' || url.protocol !== 'mongodb:' || !['127.0.0.1', 'localhost', '[::1]'].includes(url.hostname)) throw new Error('Seed de apresentacao permitido somente em MongoDB local fora de producao.');
}

async function conferirDono(model, filtro) {
  const anterior = await model.findOne(filtro).select('demoSeed').lean();
  if (anterior && anterior.demoSeed !== SEED_ID) throw new Error('Identificador reservado ja utilizado por registro existente; carga interrompida sem sobrescrever esse registro.');
}

async function popularApresentacao({ credenciais, agora = new Date(), comHistorico = true } = {}) {
  for (const perfil of ['analista', 'produtor']) {
    const u = credenciais?.[perfil];
    if (!u || typeof u.email !== 'string' || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(u.email) || typeof u.senha !== 'string' || u.senha.length < 16) throw new Error('Credenciais locais de apresentacao ausentes ou invalidas.');
  }
  // Preflight: nenhuma conta, propriedade, equipamento ou evento existente e assumido pelo seed.
  for (const p of PROPRIEDADES) await conferirDono(Propriedade, { _id: p._id });
  for (const d of DISPOSITIVOS) await conferirDono(Dispositivo, { _id: d._id });
  for (const perfil of ['analista', 'produtor']) {
    await conferirDono(Usuario, { _id: oid(`usuario-${perfil}`) });
    const emailExistente = await Usuario.findOne({ email: credenciais[perfil].email.toLowerCase() }).select('demoSeed');
    if (emailExistente && (emailExistente.demoSeed !== SEED_ID || String(emailExistente._id) !== String(oid(`usuario-${perfil}`)))) throw new Error('Conta local em conflito; carga interrompida sem sobrescrever registros.');
  }
  for (let i = 0; i < 6; i++) await conferirDono(Alerta, { codigo: `DEMO-APRES-AL-${i + 1}` });
  for (let i = 0; i < 8; i++) await conferirDono(LogAcesso, { _id: oid(`evento-${i}`) });

  const state = await DemoSeed.findOneAndUpdate({ _id: SEED_ID }, { $setOnInsert: { ancora: new Date(Math.floor(agora.getTime() / 60000) * 60000) } }, { upsert: true, returnDocument: 'after' });
  const ancora = state.ancora;
  const inseridos = { propriedades: 0, usuarios: 0, dispositivos: 0, leituras: 0, alertas: 0, eventos: 0 };
  const insert = async (model, filtro, doc, key) => {
    // timestamps:false impede ate a alteracao de updatedAt em documentos ja existentes.
    const r = await model.updateOne(filtro, { $setOnInsert: doc }, { upsert: true, timestamps: false });
    inseridos[key] += r.upsertedCount;
  };
  for (const p of PROPRIEDADES) await insert(Propriedade, { _id: p._id }, { ...p, demonstrativa: true, demoSeed: SEED_ID, createdAt: ancora, updatedAt: ancora }, 'propriedades');
  for (const perfil of ['analista', 'produtor']) {
    const email = credenciais[perfil].email.toLowerCase();
    const _id = oid(`usuario-${perfil}`);
    if (!(await Usuario.exists({ _id }))) await insert(Usuario, { _id }, { _id, nome: `${perfil === 'analista' ? 'Analista' : 'Produtor'} — apresentação acadêmica`, email, perfil, ativo: true, senhaHash: await Usuario.gerarHash(credenciais[perfil].senha), demoSeed: SEED_ID, createdAt: ancora, updatedAt: ancora }, 'usuarios');
  }
  for (const d of DISPOSITIVOS) {
    const p = PROPRIEDADES.find(p => p._id === d.propriedade);
    const simulacao = { baseTemp: d.baseTemp, baseUmid: d.baseUmid, offline: !!d.offline };
    const fim = new Date(ancora.getTime() - (d.offline ? 6 * 3600000 : 0));
    const docs = [];
    for (let t = ancora.getTime() - (comHistorico ? 30 * 86400000 : 0); t <= fim.getTime(); t += 3600000) {
      const em = new Date(t);
      const v = valorSimulado({ simulacao }, em, false);
      if (d.papel === 'packing') v.temperatura = Math.round((d.baseTemp + Math.sin(t / 3600000) * 0.7) * 10) / 10;
      docs.push({ dispositivo: d._id, ...v, medidoEm: em, dia: chaveDia(em), hora: chaveHora(em), fonte: 'simulado', demoSeed: SEED_ID });
    }
    // Mesmo sem historico, o cenario offline recebe uma ultima leitura antiga.
    if (!docs.length) docs.push({ dispositivo: d._id, temperatura: d.baseTemp, umidade: d.baseUmid, medidoEm: fim, dia: chaveDia(fim), hora: chaveHora(fim), fonte: 'simulado', demoSeed: SEED_ID });
    const last = docs.at(-1);
    await insert(Dispositivo, { _id: d._id }, { _id: d._id, place: `${p.municipio} · ${d.papel === 'packing' ? 'Packing' : 'Campo'} · simulado`, regiao: `${p.municipio}/${p.uf}`, cultura: p.cultura, propriedadeId: p._id, propriedadeNome: p.nome, papel: d.papel, sensors: 'Temperatura e umidade simuladas', firmware: 'demo-academico-v1', fonte: 'simulado', channelId: '', faixaTemp: { min: d.papel === 'packing' ? 12 : 20, max: d.papel === 'packing' ? 22 : 32 }, simulacao, ativo: true, ultimaLeitura: { temperatura: last.temperatura, umidade: last.umidade, em: last.medidoEm }, demoSeed: SEED_ID, createdAt: ancora, updatedAt: ancora }, 'dispositivos');
    // Leitura com indice unico (dispositivo,data); nunca substitui medicao existente.
    const r = await Leitura.bulkWrite(docs.map(doc => ({ updateOne: { filter: { dispositivo: doc.dispositivo, medidoEm: doc.medidoEm }, update: { $setOnInsert: doc }, upsert: true } })), { ordered: false });
    inseridos.leituras += r.upsertedCount;
  }
  const scenarios = [
    { device: 'DEMO-PET-UVA-01', tipo: 'temp_alta', severity: 'Crítico', tone: 'down', status: 'pendente', title: 'Temperatura elevada no campo de uva' },
    { device: 'DEMO-JUA-MANGA-01', tipo: 'offline', severity: 'Crítico', tone: 'down', status: 'pendente', title: 'Sensor sem comunicação em Juazeiro' },
    { device: 'DEMO-JUA-PACK-01', tipo: 'umid_baixa', severity: 'Atenção', tone: 'warn', status: 'reconhecido', title: 'Umidade baixa no packing' },
    { device: 'DEMO-PET-MANGA-01', tipo: 'umid_alta', severity: 'Atenção', tone: 'warn', status: 'tratamento', title: 'Ocorrência em acompanhamento', category: 'Equipe acionada' },
    { device: 'DEMO-JUA-UVA-01', tipo: 'temp_alta', severity: 'Atenção', tone: 'warn', status: 'resolvido', title: 'Ocorrência encerrada para demonstração', category: 'Ajuste realizado' },
    { device: 'DEMO-PET-PACK-01', tipo: 'reconectado', severity: 'Informativo', tone: 'info', status: 'resolvido', title: 'Reconexão demonstrativa do equipamento' },
  ];
  for (const [i, a] of scenarios.entries()) {
    const em = new Date(ancora.getTime() - (i + 1) * 60000);
    const codigo = `DEMO-APRES-AL-${i + 1}`;
    await insert(Alerta, { codigo }, { ...a, codigo, place: 'Cenário acadêmico simulado', title: `Simulado · ${a.title}`, note: 'Dado fictício para apresentação acadêmica. Não representa ocorrência real.', simulado: true, demoSeed: SEED_ID, visto: a.status !== 'pendente', historico: [{ acao: 'cenario-simulado', de: '', para: a.status, por: 'seed-academico', em }], createdAt: em, updatedAt: em }, 'alertas');
  }
  for (let i = 0; i < 8; i++) await insert(LogAcesso, { _id: oid(`evento-${i}`) }, { _id: oid(`evento-${i}`), tipo: ['login_ok', 'login_falha', 'acesso_negado', 'login_ok'][i % 4], email: 'evento-simulado@exemplo.invalid', perfil: ['produtor', 'analista', 'admin'][i % 3], ip: '', rota: '/demonstracao-academica', metodo: 'SIMULADO', em: new Date(ancora.getTime() - (i + 1) * 180000), simulado: true, demoSeed: SEED_ID }, 'eventos');
  const totais = {};
  for (const [key, model] of Object.entries({ propriedades: Propriedade, usuarios: Usuario, dispositivos: Dispositivo, leituras: Leitura, alertas: Alerta, eventos: LogAcesso })) totais[key] = await model.countDocuments({ demoSeed: SEED_ID });
  return { seed: SEED_ID, ancora: ancora.toISOString(), inseridos, totais };
}
module.exports = { popularApresentacao, validarLocal, SEED_ID, PROPRIEDADES, DISPOSITIVOS };
