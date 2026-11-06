import { afterEach, describe, expect, test, vi } from 'vitest';
import type { NextRequest } from 'next/server';
import { sameOrigin } from './same-origin';
const req = (origin: string, host: string, protocol = 'http:') => ({ headers: new Headers({ origin, host }), nextUrl: { protocol } }) as NextRequest;
afterEach(() => vi.unstubAllEnvs());
describe('protecao de origem', () => {
  test('aceita host publico loopback com hostname normalizado no Next', () => { expect(sameOrigin(req('http://127.0.0.1:3000', '127.0.0.1:3000'))).toBe(true); });
  test.each(['https://evil.invalid', 'http://localhost:3000', 'null', 'http://127.0.0.1:3001', 'http://127.0.0.1:3000/path'])('rejeita origem %s', origin => { expect(sameOrigin(req(origin, '127.0.0.1:3000'))).toBe(false); });
  test('rejeita protocolo diferente', () => { expect(sameOrigin(req('https://localhost:3000', 'localhost:3000'))).toBe(false); });
  test('Vercel aceita HTTPS externo mesmo quando o protocolo interno e HTTP', () => {
    vi.stubEnv('VERCEL', '1'); expect(sameOrigin(req('https://app.example.invalid', 'app.example.invalid'))).toBe(true);
    expect(sameOrigin(req('http://app.example.invalid', 'app.example.invalid'))).toBe(false);
  });
  test('origem publica explicita nao permite outros projetos ou previews', () => {
    vi.stubEnv('APP_ORIGIN', 'https://app.example.invalid');
    expect(sameOrigin(req('https://app.example.invalid', 'app.example.invalid'))).toBe(true);
    expect(sameOrigin(req('https://other.vercel.app', 'other.vercel.app'))).toBe(false);
  });
});
