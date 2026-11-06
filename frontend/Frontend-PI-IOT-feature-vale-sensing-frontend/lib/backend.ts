import { cookies } from 'next/headers';
import { resolveBackendUrl } from './backend-config';

export const SESSION_COOKIE = 'vs-session';
export async function backendFetch(path: string, init: RequestInit = {}) {
  const token = (await cookies()).get(SESSION_COOKIE)?.value;
  const base = resolveBackendUrl();
  const target = new URL(`${base}/${path.replace(/^\//, '')}`);
  if (target.origin !== new URL(base).origin || !target.pathname.startsWith('/api/')) throw new Error('Rota do backend invalida.');
  const headers = new Headers(init.headers);
  headers.set('Accept', 'application/json');
  if (token) headers.set('Authorization', `Bearer ${token}`);
  const configuredTimeout = Number(process.env.BACKEND_TIMEOUT_MS || 15000);
  const timeout = Number.isFinite(configuredTimeout) ? Math.min(30000, Math.max(1000, configuredTimeout)) : 15000;
  return fetch(target, { ...init, headers, cache: 'no-store', redirect: 'error', signal: init.signal ?? AbortSignal.timeout(timeout) });
}
