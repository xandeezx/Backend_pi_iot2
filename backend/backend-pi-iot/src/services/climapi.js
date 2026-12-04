// Contrato: Swagger oficial ClimAPI v1, /ncep-gfs/{variavel}/{data}/{longitude}/{latitude}.
// A especificacao nao publica schema de resposta: dados desconhecidos nunca viram medicoes.
const { criarAutenticacao } = require('./climapiAuth');
const { dataIso, normalizarSerie } = require('./climapiContrato');
const LOCAIS = Object.freeze({ petrolina: { nome: 'Petrolina', latitude: -9.3891, longitude: -40.5031 }, juazeiro: { nome: 'Juazeiro', latitude: -9.4167, longitude: -40.5 } });
const VARIAVEIS = new Set(['tmax2m', 'tmin2m', 'rh2m', 'apcpsfc']);

function criarClimapi({ token = process.env.CLIMAPI_TOKEN || '', clientId = process.env.CLIMAPI_CLIENT_ID || '', clientSecret = process.env.CLIMAPI_CLIENT_SECRET || '', baseUrl = process.env.CLIMAPI_BASE_URL || 'https://api.cnptia.embrapa.br/climapi/v1', ttlMs = Number(process.env.CLIMAPI_CACHE_SEG || 21600) * 1000, fetcher = fetch, now = Date.now } = {}) {
  const auth = criarAutenticacao({ token, clientId, clientSecret, fetcher, now });
  let catalogo; let catalogoPendente; let catalogoExpira = 0;
  const cache = new Map();
  const pendentes = new Map();
  const indisponivel = (motivo) => ({ source: 'Embrapa ClimAPI / GFS', kind: 'previsao-meteorologica', status: 'indisponivel', message: motivo, data: null });
  async function consultar({ local = 'petrolina', variavel = 'tmax2m', data } = {}) {
    if (typeof local !== 'string' || !Object.hasOwn(LOCAIS, local) || typeof variavel !== 'string' || !VARIAVEIS.has(variavel) || (data !== undefined && !dataIso(data))) {
      const erro = new Error('Local, variavel ou data invalidos'); erro.status = 400; throw erro;
    }
    if (!auth.configurada) return indisponivel('Previsão meteorológica indisponível: configure as credenciais OAuth2 da ClimAPI.');
    let base;
    try { base = new URL(baseUrl); } catch { return indisponivel('Configuração ClimAPI inválida.'); }
    if (base.origin !== 'https://api.cnptia.embrapa.br' || base.pathname.replace(/\/$/, '') !== '/climapi/v1' || base.username || base.password || base.search || base.hash) return indisponivel('Configuração ClimAPI inválida.');
    const key = `${local}:${variavel}:${data || 'ultima'}`;
    const salvo = cache.get(key);
    if (salvo && salvo.expira > now()) return { ...salvo.resultado, cached: true };
    if (pendentes.has(key)) return pendentes.get(key);
    const executar = async () => {
      async function obter(path) {
        async function chamada() {
          const bearer = await auth.obter();
          const r = await fetcher(`${base.href.replace(/\/$/, '')}${path}`, { headers: { Authorization: `Bearer ${bearer}`, Accept: 'application/json' }, redirect: 'error', signal: AbortSignal.timeout(8000) });
          return { r, bearer };
        }
        let { r, bearer } = await chamada();
        if (r.status === 401 && auth.renovavel) { await r.body?.cancel(); auth.invalidar(bearer); ({ r } = await chamada()); }
        if (!r.ok) { const e = new Error('upstream'); e.status = r.status; throw e; }
        const body = await r.text();
        if (body.length > 2_000_000) throw new Error('resposta excessiva');
        return JSON.parse(body);
      }
      try {
        let execucao = data;
        if (!execucao) {
          const datas = await obter(`/ncep-gfs/${variavel}`);
          // Somente lista de datas ISO explicitas; formato novo exige adaptacao validada.
          if (!Array.isArray(datas)) throw new Error('schema de datas desconhecido');
          if (!datas.length || !datas.every(dataIso)) throw new Error('datas invalidas');
          execucao = datas.filter(d => d <= new Date(now()).toISOString().slice(0, 10)).sort().at(-1);
          if (!execucao) throw new Error('sem execucao valida');
        }
        const ponto = LOCAIS[local];
        if (!catalogo || catalogoExpira <= now()) {
          if (!catalogoPendente) catalogoPendente = obter('/ncep-gfs').then(c => { if (!Array.isArray(c)) throw new Error('catalogo invalido'); catalogo = c; catalogoExpira = now() + 21600000; return c; }).finally(() => { catalogoPendente = null; });
          await catalogoPendente;
        }
        const bruto = await obter(`/ncep-gfs/${variavel}/${execucao}/${ponto.longitude}/${ponto.latitude}`);
        const serie = normalizarSerie(bruto, catalogo, variavel);
        const resultado = { source: 'Embrapa ClimAPI / GFS', kind: 'previsao-meteorologica', status: 'real', local: ponto, variavel, modelRun: execucao, fetchedAt: new Date(now()).toISOString(), cached: false, data: serie, message: 'Previsão GFS validada; referência municipal, não medição de propriedade ou sensor. Horizontes relativos à execução; horário exato não fornecido. Não calcula janela de colheita.' };
        cache.set(key, { expira: now() + Math.max(60000, Number.isFinite(ttlMs) ? ttlMs : 21600000), resultado });
        return resultado;
      } catch (e) {
        const resultado = indisponivel(e.status === 401 || e.status === 403 ? 'Token ClimAPI inválido, expirado ou sem assinatura.' : e.status === 429 ? 'Limite de consultas ClimAPI atingido.' : 'Não foi possível obter uma previsão ClimAPI com formato validado.');
        // Cache curto de falhas evita consumir quota repetidamente; nao serve previsao antiga como atual.
        cache.set(key, { expira: now() + 30000, resultado });
        return resultado;
      }
    };
    const p = executar(); pendentes.set(key, p);
    try { return await p; } finally { pendentes.delete(key); }
  }
  return { consultar };
}
module.exports = { criarClimapi, LOCAIS, VARIAVEIS };
