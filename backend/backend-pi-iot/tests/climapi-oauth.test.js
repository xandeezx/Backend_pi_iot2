const { criarAutenticacao } = require('../src/services/climapiAuth');
const { criarClimapi } = require('../src/services/climapi');
const { normalizarSerie, dataIso } = require('../src/services/climapiContrato');
const tokenResponse = (token = 'token-teste') => ({ ok: true, json: async () => ({ access_token: token, token_type: 'Bearer', expires_in: 100 }) });
const json = data => ({ ok: true, status: 200, text: async () => JSON.stringify(data) });
const metadata = [{ nome: 'tmax2m', unidade_original: 'K', unidade_convertida: '°C', conversao: '°C=K-273.15' }];
test('Client Credentials usa Basic no endpoint oficial e compartilha renovacao antecipada', async () => {
  let time = 0; const fetcher = jest.fn().mockResolvedValue(tokenResponse());
  const auth = criarAutenticacao({ clientId: 'id-teste', clientSecret: 'segredo', fetcher, now: () => time });
  expect(await Promise.all([auth.obter(), auth.obter()])).toEqual(['token-teste', 'token-teste']);
  expect(fetcher).toHaveBeenCalledTimes(1);
  expect(fetcher.mock.calls[0][0]).toBe('https://api.cnptia.embrapa.br/token');
  expect(fetcher.mock.calls[0][1]).toMatchObject({ method: 'POST', redirect: 'error', body: 'grant_type=client_credentials', headers: { Authorization: `Basic ${Buffer.from('id-teste:segredo').toString('base64')}` } });
  time = 91000; await Promise.all([auth.obter(), auth.obter()]); expect(fetcher).toHaveBeenCalledTimes(2);
});
test('falha OAuth tem cooldown e nao expoe resposta privada', async () => {
  const fetcher = jest.fn().mockResolvedValue({ ok: false });
  const auth = criarAutenticacao({ clientId: 'id-teste', clientSecret: 'segredo', fetcher });
  await expect(auth.obter()).rejects.toThrow('Autenticacao ClimAPI indisponivel');
  await expect(auth.obter()).rejects.toThrow('OAuth temporariamente indisponivel'); expect(fetcher).toHaveBeenCalledTimes(1);
});
test('401 renova uma vez, valida metadados e nunca inclui credenciais no envelope', async () => {
  let tokens = 0; let failed = false;
  const fetcher = jest.fn().mockImplementation(async url => {
    if (url.endsWith('/token')) return tokenResponse(`token-${++tokens}`);
    if (!failed) { failed = true; return { ok: false, status: 401 }; }
    return json(url.endsWith('/ncep-gfs') ? metadata : [{ horas: 6, valor: 32.81 }]);
  });
  const api = criarClimapi({ clientId: 'id-privado', clientSecret: 'segredo-privado', fetcher });
  const result = await api.consultar({ data: '2026-11-05' });
  expect(result.status).toBe('real'); expect(tokens).toBe(2); expect(result.data.points[0]).toEqual({ leadHours: 6, value: 32.81 });
  expect(JSON.stringify(result)).not.toMatch(/id-privado|segredo-privado|token-\d/);
});
test('401 persistente nao entra em loop', async () => {
  const fetcher = jest.fn().mockImplementation(url => Promise.resolve(url.endsWith('/token') ? tokenResponse() : { ok: false, status: 401 }));
  const result = await criarClimapi({ clientId: 'id', clientSecret: 'segredo', fetcher }).consultar({ data: '2026-11-05' });
  expect(result.status).toBe('indisponivel'); expect(fetcher).toHaveBeenCalledTimes(4);
});
test.each([[{ horas: 6, valor: 300 }], [{ horas: 12, valor: 30 }], [{ horas: 6, valor: '30' }], [{ horas: 6, valor: NaN }]])('rejeita valores ou horizontes desconhecidos %j', point => {
  expect(() => normalizarSerie([point], metadata, 'tmax2m')).toThrow();
});
test('nao adivinha unidade nem reconverte temperatura', () => {
  expect(() => normalizarSerie([{ horas: 6, valor: 30 }], [], 'tmax2m')).toThrow();
  expect(normalizarSerie([{ horas: 6, valor: 30 }], metadata, 'tmax2m').points[0].value).toBe(30);
  expect(dataIso('2026-02-31')).toBe(false); expect(dataIso('2026-11-05')).toBe(true);
});
