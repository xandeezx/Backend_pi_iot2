import { NextRequest, NextResponse } from 'next/server';
import { backendFetch, SESSION_COOKIE } from '@/lib/backend';
import { sameOrigin } from '@/lib/same-origin';

export async function POST(req: NextRequest) {
  if (!sameOrigin(req)) return NextResponse.json({ error: 'Origem inválida.' }, { status: 403 });
  let input;
  try { input = await req.json(); } catch { return NextResponse.json({ error: 'Dados inválidos.' }, { status: 400 }); }
  if (!input || typeof input.email !== 'string' || typeof input.senha !== 'string' || input.email.length > 254 || input.senha.length > 256) return NextResponse.json({ error: 'Dados inválidos.' }, { status: 400 });
  try {
    const r = await backendFetch('auth/login', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email: input.email, senha: input.senha }) });
    if (!r.ok) return NextResponse.json({ error: r.status === 401 ? 'E-mail ou senha inválidos.' : 'Login indisponível.' }, { status: r.status });
    const result = await r.json();
    if (!result.token || !['admin', 'analista', 'produtor'].includes(result.usuario?.perfil)) throw new Error('schema');
    const response = NextResponse.json({ profile: result.usuario.perfil }, { headers: { 'Cache-Control': 'no-store' } });
    response.cookies.set(SESSION_COOKIE, result.token, { httpOnly: true, secure: process.env.NODE_ENV === 'production', sameSite: 'lax', path: '/', maxAge: 8 * 3600 });
    return response;
  } catch { return NextResponse.json({ error: 'API ou MongoDB indisponíveis.' }, { status: 503 }); }
}
export async function DELETE(req: NextRequest) {
  if (!sameOrigin(req)) return NextResponse.json({ error: 'Origem inválida.' }, { status: 403 });
  const response = NextResponse.json({ ok: true }); response.cookies.delete(SESSION_COOKIE); return response;
}
