const { randomBytes } = require('node:crypto');
const { conectarTeste, limparBanco, desconectarTeste } = require('./setup');
const { popularApresentacao, validarLocal, SEED_ID } = require('../src/services/seedApresentacao');
const Usuario = require('../src/models/Usuario');
const Propriedade = require('../src/models/Propriedade');
const Dispositivo = require('../src/models/Dispositivo');
const Leitura = require('../src/models/Leitura');
const Alerta = require('../src/models/Alerta');
const Log = require('../src/models/LogAcesso');
const request = require('supertest');
const app = require('../src/app');
const credenciais = { analista: { email: 'analista@apresentacao-teste.invalid', senha: randomBytes(24).toString('hex') }, produtor: { email: 'produtor@apresentacao-teste.invalid', senha: randomBytes(24).toString('hex') } };
beforeAll(conectarTeste);
beforeEach(limparBanco);
afterAll(desconectarTeste);

test('seed e aditivo, idempotente e preserva senhas, dados externos e edicoes feitas apos o seed', async () => {
  const original = await Usuario.create({ nome: 'Conta existente', email: 'existente@teste.invalid', perfil: 'admin', senhaHash: await Usuario.gerarHash(randomBytes(24).toString('hex')) });
  const device = await Dispositivo.create({ _id: 'ORIGINAL', place: 'Dispositivo existente', fonte: 'thingspeak', channelId: '123456' });
  const usuarioAntes = await Usuario.findById(original._id).select('+senhaHash').lean();
  const dispositivoAntes = await Dispositivo.findById(device._id).lean();
  const primeiro = await popularApresentacao({ credenciais });
  expect(primeiro.totais).toMatchObject({ propriedades: 4, dispositivos: 6, usuarios: 2, alertas: 6, eventos: 8 });
  expect(primeiro.totais.leituras).toBe(4320);
  await Usuario.updateOne({ email: credenciais.analista.email }, { $set: { nome: 'Nome alterado depois da carga' } });
  await Alerta.updateOne({ codigo: 'DEMO-APRES-AL-1' }, { $set: { status: 'resolvido', note: 'Ação persistida durante apresentação' } });
  const antes = await Usuario.findOne({ email: credenciais.analista.email }).select('+senhaHash').lean();
  const segundo = await popularApresentacao({ credenciais, agora: new Date(Date.now() + 86400000) });
  expect(Object.values(segundo.inseridos).every(n => n === 0)).toBe(true);
  expect(segundo.totais).toEqual(primeiro.totais);
  expect(await Usuario.findOne({ email: credenciais.analista.email }).select('+senhaHash').lean()).toEqual(antes);
  expect((await Alerta.findOne({ codigo: 'DEMO-APRES-AL-1' })).status).toBe('resolvido');
  expect(await Usuario.findById(original._id).select('+senhaHash').lean()).toEqual(usuarioAntes);
  expect(await Dispositivo.findById(device._id).lean()).toEqual(dispositivoAntes);
  expect(await Leitura.countDocuments({ demoSeed: SEED_ID, fonte: { $ne: 'simulado' } })).toBe(0);
});

test('colisao de conta ou identificador interrompe antes de inserir dados do seed', async () => {
  await Usuario.create({ nome: 'Conta que deve ser preservada', email: credenciais.produtor.email, perfil: 'admin', senhaHash: await Usuario.gerarHash(randomBytes(24).toString('hex')) });
  await expect(popularApresentacao({ credenciais })).rejects.toThrow(/sem sobrescrever/);
  expect(await Propriedade.countDocuments()).toBe(0);
  expect(await Usuario.countDocuments()).toBe(1);
});

test('recusa nuvem e producao sem qualquer operacao de banco', () => {
  expect(() => validarLocal('mongodb+srv://host.invalid/database')).toThrow(/somente/);
  expect(() => validarLocal('mongodb://host.invalid:27017/database')).toThrow(/somente/);
  expect(() => validarLocal('mongodb://127.0.0.1:27017/database')).not.toThrow();
  const anterior = process.env.NODE_ENV;
  try { process.env.NODE_ENV = 'production'; expect(() => validarLocal('mongodb://127.0.0.1:27017/database')).toThrow(/somente/); }
  finally { process.env.NODE_ENV = anterior; }
});

test('perfis do seed autenticam; paineis exibem series e simulacoes; eventos ficticios nao contam como incidentes reais', async () => {
  await popularApresentacao({ credenciais });
  const login = async p => { const r = await request(app).post('/api/auth/login').send(credenciais[p]); expect(r.status).toBe(200); return { Authorization: `Bearer ${r.body.token}` }; };
  const analista = await login('analista'); const produtor = await login('produtor');
  expect((await request(app).get('/api/usuarios').set(produtor)).status).toBe(403);
  expect((await request(app).get('/api/paineis/getAnalyticsOverview').set(produtor)).status).toBe(403);
  expect((await request(app).post('/api/alertas/DEMO-APRES-AL-1/acao').set(analista).send({ acao: 'reconhecer' })).status).toBe(403);
  const ov = (await request(app).get('/api/paineis/getAnalyticsOverview').set(analista)).body;
  expect(ov.provenance.status).toBe('demo'); expect(ov.data.perProperty).toHaveLength(4); expect(ov.data.deviceCount).toBe(6);
  const hist = (await request(app).get('/api/paineis/getHistoricalAnalysis?periodo=30d').set(analista)).body;
  expect(hist.data.series.map(s => s.label)).toEqual(['Manga', 'Uva']);
  expect(hist.data.series.every(s => s.points.length >= 29 && s.points.every(p => Number.isFinite(p.v)))).toBe(true);
  await Usuario.create({ nome: 'Admin de teste', email: 'admin@teste.invalid', perfil: 'admin', senhaHash: await Usuario.gerarHash(credenciais.analista.senha) });
  const adminLogin = await request(app).post('/api/auth/login').send({ email: 'admin@teste.invalid', senha: credenciais.analista.senha });
  const admin = { Authorization: `Bearer ${adminLogin.body.token}` };
  const eventos = (await request(app).get('/api/paineis/listEvents').set(admin)).body;
  expect(eventos.data.filter(e => e.text.startsWith('Simulado · '))).toHaveLength(8);
  const seg = (await request(app).get('/api/paineis/getReport?id=rel-seguranca').set(admin)).body;
  expect(seg.data.sections).toHaveLength(2);
  expect(seg.data.sections[0].heading).toMatch(/reais/); expect(seg.data.sections[1].heading).toMatch(/simulados/);
  const legado = (await request(app).get('/api/relatorios/seguranca').set(admin)).body;
  expect(legado.totais.login_falha).toBe(0);
  expect(await Log.countDocuments({ simulado: true })).toBe(8);
});
