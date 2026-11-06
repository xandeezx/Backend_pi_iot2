"use server";
import type { Envelope } from "./contracts/common";

export async function fetchOperation<T>(name: string, period: string, culture: string | undefined, extra: Record<string, string> = {}): Promise<Envelope<T>> {
  const now = new Date().toISOString();
  try {
    const { backendFetch } = await import('../backend');
    const q = new URLSearchParams({ periodo: period, ...extra });
    if (culture) q.set('cultura', culture);
    const r = await backendFetch(`paineis/${encodeURIComponent(name)}?${q}`);
    if (!r.ok) return { data: null, asOf: now, provenance: { source: 'cloud', status: 'indisponivel', fetchedAt: now }, error: { kind: r.status === 401 || r.status === 403 ? 'forbidden' : r.status === 404 ? 'not-found' : 'unavailable', retryable: r.status >= 500, message: r.status === 401 ? 'Entre na sua conta para consultar os dados.' : r.status === 403 ? 'Seu perfil não permite consultar estes dados.' : 'Dados indisponíveis no backend.' } };
    const result = await r.json();
    if (!result || !('data' in result) || !result.provenance || typeof result.asOf !== 'string') throw new Error('schema');
    return result as Envelope<T>;
  } catch {
    return { data: null, asOf: now, provenance: { source: 'cloud', status: 'indisponivel', fetchedAt: now }, error: { kind: 'unavailable', retryable: true, message: 'Não foi possível consultar o backend. Verifique API e MongoDB.' } };
  }
}

