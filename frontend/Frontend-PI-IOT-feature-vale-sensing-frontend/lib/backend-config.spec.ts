import { afterEach, expect, test, vi } from 'vitest';
import { resolveBackendUrl } from './backend-config';
afterEach(() => vi.unstubAllEnvs());
test('producao exige URL do Render explicita e HTTPS', () => {
  vi.stubEnv('NODE_ENV', 'production'); vi.stubEnv('BACKEND_API_URL', '');
  expect(resolveBackendUrl).toThrow(/ausente/);
  vi.stubEnv('BACKEND_API_URL', 'http://api.example.invalid/api'); expect(resolveBackendUrl).toThrow(/invalido/);
  vi.stubEnv('BACKEND_API_URL', 'https://api.example.invalid/api'); expect(resolveBackendUrl()).toBe('https://api.example.invalid/api');
});
test.each(['https://user:secret@api.example.invalid/api', 'https://api.example.invalid/api?token=teste', 'https://api.example.invalid/other', 'file:///api'])('URL insegura ou que mistura credenciais e recusada', url => {
  vi.stubEnv('BACKEND_API_URL', url); expect(resolveBackendUrl).toThrow();
});
test('modo local preserva loopback sem credencial', () => {
  vi.stubEnv('NODE_ENV', 'development'); vi.stubEnv('BACKEND_API_URL', ''); expect(resolveBackendUrl()).toBe('http://127.0.0.1:3333/api');
});
