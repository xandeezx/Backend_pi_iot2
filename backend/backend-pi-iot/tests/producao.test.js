const path = require('node:path');
const { spawnSync } = require('node:child_process');
const { randomBytes } = require('node:crypto');
const request = require('supertest');
const app = require('../src/app');
const env = require('../src/config/env');
const productionEnv = () => ({ ...process.env, NODE_ENV: 'production', MONGO_URI: 'mongodb://127.0.0.1:27017/nao-utilizado', JWT_SECRET: randomBytes(32).toString('hex'), FRONT_URL: '', FRONT_URLS: 'https://frontend.example.invalid', SIMULAR: '', BOOTSTRAP_ADMIN: '', START_BACKGROUND_JOBS: '', MONGO_AUTO_INDEX: '', MONGO_AUTO_CREATE: '', SIMULAR_MERCADO: '', ENABLE_LEGACY_HARVEST: '' });
const load = vars => spawnSync(process.execPath, ['-e', "const e=require('./src/config/env'); console.log(JSON.stringify({host:e.host,bootstrap:e.bootstrapAdmin,autoIndex:e.mongoAutoIndex,autoCreate:e.mongoAutoCreate,jobs:e.jobs,simular:e.simulador.ativo,front:e.frontUrls}));"], { cwd: path.join(__dirname, '..'), env: vars, encoding: 'utf8' });

test('configuracao de producao nao habilita escritas automaticas de startup', () => {
  const r = load(productionEnv()); expect(r.status).toBe(0);
  expect(JSON.parse(r.stdout)).toEqual({ host: '0.0.0.0', bootstrap: false, autoIndex: false, autoCreate: false, jobs: { ativo: false, mercadoSimulado: false, colheitaLegada: false }, simular: false, front: ['https://frontend.example.invalid'] });
});
test.each(['MONGO_URI', 'JWT_SECRET', 'FRONT_URLS'])('producao recusa %s ausente sem conectar ao banco', key => {
  const vars = productionEnv(); vars[key] = ''; expect(load(vars).status).not.toBe(0);
});
test.each(['http://frontend.example.invalid', '*', 'https://frontend.example.invalid/caminho'])('producao recusa origem insegura %s', origin => {
  const vars = productionEnv(); vars.FRONT_URLS = origin; expect(load(vars).status).not.toBe(0);
});
test('bootstrap em producao exige credenciais explicitas, sem senha padrao', () => {
  const vars = productionEnv(); vars.BOOTSTRAP_ADMIN = 'true'; vars.ADMIN_EMAIL = ''; vars.ADMIN_SENHA = '';
  expect(load(vars).status).not.toBe(0);
});
test('CORS aceita somente origem exata e nao envia cookie entre dominios', async () => {
  const origin = env.frontUrls[0];
  const ok = await request(app).get('/api/health').set('Origin', origin);
  expect(ok.headers['access-control-allow-origin']).toBe(origin);
  expect(ok.headers['access-control-allow-credentials']).toBeUndefined();
  const denied = await request(app).get('/api/health').set('Origin', 'https://evil.example.invalid');
  expect(denied.headers['access-control-allow-origin']).toBeUndefined();
});
