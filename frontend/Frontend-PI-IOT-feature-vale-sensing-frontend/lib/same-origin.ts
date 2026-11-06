import type { NextRequest } from 'next/server';
// Next pode normalizar nextUrl.hostname; Host identifica a origem publica recebida.
export function sameOrigin(request: NextRequest): boolean {
  const origin = request.headers.get('origin');
  if (!origin) return false;
  try {
    const url = new URL(origin);
    const configured = process.env.APP_ORIGIN;
    if (configured) {
      const publicUrl = new URL(configured);
      if (publicUrl.username || publicUrl.password || publicUrl.search || publicUrl.hash || publicUrl.pathname !== '/' || (process.env.NODE_ENV === 'production' && publicUrl.protocol !== 'https:') || publicUrl.origin !== origin) return false;
    }
    // Na Vercel o TLS termina no proxy. Nao confiar em X-Forwarded-* enviado pelo cliente.
    const protocol = configured ? new URL(configured).protocol : process.env.VERCEL === '1' ? 'https:' : request.nextUrl.protocol;
    return url.origin === origin && url.host === request.headers.get('host') && url.protocol === protocol;
  } catch { return false; }
}
