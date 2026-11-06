const { fetchGemini } = require('../src/services/gemini');
test('503 usa backoff exponencial e termina apos tres tentativas', async () => {
  const fetcher = jest.fn().mockResolvedValue({ status: 503 }); const wait = jest.fn().mockResolvedValue();
  const result = await fetchGemini('https://example.invalid', {}, { fetcher, wait });
  expect(result.status).toBe(503); expect(fetcher).toHaveBeenCalledTimes(3);
  expect(wait.mock.calls.map(c => c[0])).toEqual([500, 1000]);
});
test('503 seguido de sucesso devolve resposta real', async () => {
  const fetcher = jest.fn().mockResolvedValueOnce({ status: 503 }).mockResolvedValueOnce({ status: 200 });
  expect((await fetchGemini('https://example.invalid', {}, { fetcher, wait: jest.fn() })).status).toBe(200);
  expect(fetcher).toHaveBeenCalledTimes(2);
});
test.each([400, 401, 403, 404, 429])('HTTP %s nao gera novas tentativas', async status => {
  const fetcher = jest.fn().mockResolvedValue({ status });
  await fetchGemini('https://example.invalid', {}, { fetcher }); expect(fetcher).toHaveBeenCalledTimes(1);
});
test('Retry-After longo nao e antecipado', async () => {
  const fetcher = jest.fn().mockResolvedValue({ status: 503, headers: new Headers({ 'Retry-After': '30' }) });
  const wait = jest.fn(); await fetchGemini('https://example.invalid', {}, { fetcher, wait });
  expect(fetcher).toHaveBeenCalledTimes(1); expect(wait).not.toHaveBeenCalled();
});
test('cancelamento encerra antes de chamar o provedor', async () => {
  const fetcher = jest.fn();
  await expect(fetchGemini('https://example.invalid', {}, { fetcher, signal: AbortSignal.abort() })).rejects.toThrow();
  expect(fetcher).not.toHaveBeenCalled();
});
