import { redirect } from 'next/navigation';
import { backendFetch } from './backend';
export async function requireProfile(profile: string) {
  if (process.env.NEXT_PUBLIC_DATA_SOURCE !== 'api') return;
  let actual: string | undefined;
  try { const r = await backendFetch('auth/me'); if (r.ok) actual = (await r.json()).perfil; } catch {}
  if (!actual) redirect('/login');
  if (actual !== profile) redirect(`/${['admin', 'analista', 'produtor'].includes(actual) ? actual : 'login'}`);
}
