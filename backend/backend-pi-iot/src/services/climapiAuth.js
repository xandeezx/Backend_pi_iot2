// OAuth2 Client Credentials oficial AgroAPI. Segredos e tokens ficam apenas em memoria.
function criarAutenticacao({ clientId = process.env.CLIMAPI_CLIENT_ID || '', clientSecret = process.env.CLIMAPI_CLIENT_SECRET || '', token = process.env.CLIMAPI_TOKEN || '', fetcher = fetch, now = Date.now } = {}) {
  let atual; let pendente; let falhaAte = 0;
  const oauth = !!clientId && !!clientSecret;
  async function obter() {
    if (!oauth) {
      if (clientId || clientSecret || !token) throw new Error('Autenticacao ClimAPI nao configurada');
      return token;
    }
    if (atual && atual.expira > now()) return atual.token;
    if (pendente) return pendente;
    if (falhaAte > now()) throw new Error('OAuth temporariamente indisponivel');
    pendente = (async () => {
      try {
        const response = await fetcher('https://api.cnptia.embrapa.br/token', {
          method: 'POST', redirect: 'error', signal: AbortSignal.timeout(8000),
          headers: { Authorization: `Basic ${Buffer.from(`${clientId}:${clientSecret}`).toString('base64')}`, 'Content-Type': 'application/x-www-form-urlencoded', Accept: 'application/json' },
          body: 'grant_type=client_credentials',
        });
        if (!response.ok) throw new Error('OAuth recusado');
        const body = await response.json();
        const seconds = body.expires_in;
        if (typeof body.access_token !== 'string' || !body.access_token || /\s/.test(body.access_token) || String(body.token_type).toLowerCase() !== 'bearer' || !Number.isFinite(seconds) || seconds <= 0) throw new Error('Contrato OAuth invalido');
        atual = { token: body.access_token, expira: now() + seconds * 1000 - Math.min(30000, seconds * 100) };
        return atual.token;
      } catch { falhaAte = now() + 30000; throw new Error('Autenticacao ClimAPI indisponivel'); }
      finally { pendente = null; }
    })();
    return pendente;
  }
  return { obter, configurada: oauth || (!!token && !clientId && !clientSecret), invalidar: rejeitado => { if (oauth && atual?.token === rejeitado) atual = null; }, renovavel: oauth };
}
module.exports = { criarAutenticacao };
