import { NextRequest, NextResponse } from 'next/server';
import { backendFetch } from '@/lib/backend';
import { sameOrigin } from '@/lib/same-origin';
const allowed = /^(usuarios(?:\/[a-f\d]{24})?|alertas(?:\/[^/]+(?:\/acao)?)?)$/;
async function forward(req: NextRequest, context: { params: Promise<{ path: string[] }> }) {
  const { path } = await context.params;
  const target = path.map(encodeURIComponent).join('/');
  if (!allowed.test(target)) return NextResponse.json({ erro: 'Rota indisponível.' }, { status: 404 });
  if (req.method !== 'GET' && !sameOrigin(req)) return NextResponse.json({ erro: 'Origem inválida.' }, { status: 403 });
  try {
    const body = req.method === 'GET' ? undefined : await req.text();
    if (body && body.length > 10000) return NextResponse.json({ erro: 'Requisição excessiva.' }, { status: 413 });
    const r = await backendFetch(target, { method: req.method, headers: { 'Content-Type': 'application/json' }, body });
    return NextResponse.json(await r.json(), { status: r.status, headers: { 'Cache-Control': 'no-store' } });
  } catch { return NextResponse.json({ erro: 'Backend indisponível.' }, { status: 503 }); }
}
export { forward as GET, forward as POST, forward as PATCH, forward as DELETE };
