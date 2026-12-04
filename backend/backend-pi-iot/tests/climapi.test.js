const { criarClimapi: criar } = require('../src/services/climapi');
const criarClimapi = options => criar({ clientId: '', clientSecret: '', ...options });
const ok = data => ({ ok: true, text: async () => JSON.stringify(data) });
const metadata = [{ nome: 'tmax2m', unidade_original: 'K', unidade_convertida: '°C', conversao: '°C=K-273.15' }];
test('sem token nao consulta provedor nem inventa dados', async () => {
  const fetcher = jest.fn();
  const r = await criarClimapi({ token: '', fetcher }).consultar();
  expect(r.status).toBe('indisponivel'); expect(r.data).toBeNull(); expect(fetcher).not.toHaveBeenCalled();
});
test('usa Bearer, ordem longitude/latitude, cache e uma consulta em voo', async () => {
  const fetcher = jest.fn().mockImplementation(url => Promise.resolve(ok(url.endsWith('/ncep-gfs') ? metadata : [{ horas: 6, valor: 30 }])));
  const api = criarClimapi({ token: 'segredo-teste', fetcher });
  const args = { local: 'petrolina', data: '2026-11-05', variavel: 'tmax2m' };
  const [a, b] = await Promise.all([api.consultar(args), api.consultar(args)]);
  expect(a.status).toBe('real'); expect(b.data).toEqual(a.data);
  expect(fetcher).toHaveBeenCalledTimes(2);
  expect(fetcher.mock.calls[1][0]).toContain('/tmax2m/2026-11-05/-40.5031/-9.3891');
  expect(fetcher.mock.calls[0][1].headers.Authorization).toBe('Bearer segredo-teste');
  expect(JSON.stringify(a)).not.toContain('segredo-teste');
  expect((await api.consultar(args)).cached).toBe(true);
  expect(a.data.unit).toBe('°C'); expect(a.data.points[0].value).toBe(30);
});
test.each([401, 403, 429, 500])('HTTP %s resulta em indisponibilidade segura', async status => {
  const fetcher = jest.fn().mockResolvedValue({ ok: false, status });
  const r = await criarClimapi({ token: 'nao-vazar', fetcher }).consultar({ data: '2026-11-05' });
  expect(r.status).toBe('indisponivel'); expect(r.data).toBeNull(); expect(JSON.stringify(r)).not.toContain('nao-vazar');
});
test('timeout e formato desconhecido nao produzem previsao', async () => {
  for (const fetcher of [jest.fn().mockRejectedValue(new Error('timeout')), jest.fn().mockResolvedValue(ok({ inesperado: true }))]) {
    expect((await criarClimapi({ token: 'teste', fetcher }).consultar()).status).toBe('indisponivel');
  }
});
test('rejeita local e data invalidos, e URL que exporia token', async () => {
  const fetcher = jest.fn();
  const api = criarClimapi({ token: 'teste', fetcher });
  await expect(api.consultar({ local: '../../' })).rejects.toMatchObject({ status: 400 });
  await expect(api.consultar({ data: '2026-02-31' })).rejects.toMatchObject({ status: 400 });
  const bad = criarClimapi({ token: 'teste', baseUrl: 'https://example.com', fetcher });
  expect((await bad.consultar()).status).toBe('indisponivel'); expect(fetcher).not.toHaveBeenCalled();
});
