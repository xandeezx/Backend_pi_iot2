export function resolveBackendUrl(): string {
  const configured = process.env.BACKEND_API_URL;
  if (!configured && process.env.NODE_ENV === 'production') throw new Error('BACKEND_API_URL ausente no servidor.');
  const url = new URL(configured || 'http://127.0.0.1:3333/api');
  const loopback = ['localhost', '127.0.0.1', '[::1]'].includes(url.hostname);
  if (!['http:', 'https:'].includes(url.protocol) || url.username || url.password || url.search || url.hash || url.pathname.replace(/\/$/, '') !== '/api' || (process.env.NODE_ENV === 'production' && !loopback && url.protocol !== 'https:')) throw new Error('Endereco do backend invalido; configure HTTPS e /api, sem credenciais.');
  return `${url.origin}/api`;
}
