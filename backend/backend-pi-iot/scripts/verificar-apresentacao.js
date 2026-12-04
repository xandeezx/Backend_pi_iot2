// Verifica o ambiente da apresentacao sem limpar banco ou alterar os registros do seed.
// Os logins e tentativas negadas acrescentam apenas os logs normais de autenticacao.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const env = require('../src/config/env');
const { lerCredenciais } = require('./seed-apresentacao');
const { conectarBanco, desconectarBanco } = require('../src/config/db');
const { validarLocal, SEED_ID } = require('../src/services/seedApresentacao');
const Propriedade = require('../src/models/Propriedade');
const Dispositivo = require('../src/models/Dispositivo');
const Leitura = require('../src/models/Leitura');
const Alerta = require('../src/models/Alerta');
const Log = require('../src/models/LogAcesso');
const Usuario = require('../src/models/Usuario');
const frontDir = path.resolve(__dirname, '../../../frontend/Frontend-PI-IOT-feature-vale-sensing-frontend');
const { JSDOM } = require(path.join(frontDir, 'node_modules/jsdom'));
const api = `http://127.0.0.1:${env.porta}/api`;
const origin = process.env.VERIFY_FRONT_URL || 'http://127.0.0.1:3000';

async function main() {
  validarLocal(env.mongoUri);
  const url = new URL(origin);
  if (url.protocol !== 'http:' || !['127.0.0.1', 'localhost', '[::1]'].includes(url.hostname) || url.username || url.password) throw new Error('Verificacao exige frontend local.');
  const checks = [];
  const check = (condition, name) => { assert(condition, name); checks.push(name); };
  const credenciais = lerCredenciais();
  const contas = { ...credenciais, admin: { email: env.admin.email, senha: env.admin.senha } };
  const headersFor = {};
  const tokens = {};
  const totals = {};
  const expiracoes = [];
  const pageChecks = [];
  try {
    await conectarBanco();
    for (const [k, m] of Object.entries({ propriedades: Propriedade, dispositivos: Dispositivo, leituras: Leitura, usuarios: Usuario, alertas: Alerta, eventos: Log })) totals[k] = await m.countDocuments({ demoSeed: SEED_ID });
    check(totals.propriedades === 4 && totals.dispositivos === 6 && totals.usuarios === 2 && totals.leituras === 4320, 'Dataset demonstrativo persistido no MongoDB');
    for (const [perfil, conta] of Object.entries(contas)) {
      const login = await fetch(`${api}/auth/login`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(conta) });
      check(login.status === 200, `Login Express ${perfil}`);
      const result = await login.json(); check(result.usuario.perfil === perfil && !('senhaHash' in result.usuario), `Papel e senha protegida ${perfil}`);
      tokens[perfil] = { Authorization: `Bearer ${result.token}` };
      const session = await fetch(`${origin}/api/session`, { method: 'POST', headers: { Origin: origin, 'Content-Type': 'application/json' }, body: JSON.stringify(conta) });
      check(session.status === 200, `Login Next ${perfil}`);
      const setCookie = session.headers.get('set-cookie') || '';
      check(/HttpOnly/i.test(setCookie) && /SameSite=lax/i.test(setCookie), `Cookie protegido ${perfil}`);
      headersFor[perfil] = { Cookie: setCookie.split(';')[0] };
      expiracoes.push(headersFor[perfil]);
    }
    const get = async (op, perfil, query = '') => { const r = await fetch(`${api}/paineis/${op}${query}`, { headers: tokens[perfil] }); check(r.status === 200, `${op} autorizado ${perfil}`); return r.json(); };
    for (const p of ['produtor', 'analista']) check((await fetch(`${api}/usuarios`, { headers: tokens[p] })).status === 403, `Usuarios bloqueados para ${p}`);
    check((await fetch(`${api}/paineis/getAnalyticsOverview`, { headers: tokens.produtor })).status === 403, 'Painel analitico bloqueado para Produtor');
    check((await fetch(`${api}/alertas/DEMO-APRES-AL-1/acao`, { method: 'POST', headers: { ...tokens.analista, 'Content-Type': 'application/json' }, body: JSON.stringify({ acao: 'reconhecer' }) })).status === 403, 'Analista nao executa acao sobre alerta');
    const home = await get('getProducerHome', 'produtor', '?cultura=manga');
    check(home.provenance.status === 'demo' && home.data.properties.length >= 2 && home.data.indicators.every(i => i.value === null || Number.isFinite(i.value)), 'Indicadores do Produtor identificados como simulados e finitos');
    const climate = await get('getProducerClimate', 'produtor', '?cultura=uva&periodo=30d');
    check(climate.data.variables.every(v => v.series?.points.length >= 29 && v.series.points.every(p => Number.isFinite(p.v))), 'Series climaticas do Produtor preenchidas');
    const hist = await get('getHistoricalAnalysis', 'analista', '?periodo=30d');
    check(hist.provenance.status === 'demo' && hist.data.series.length === 2 && hist.data.series.every(s => s.points.length >= 29 && s.points.every(p => Number.isFinite(p.v))), 'Historico do Analista com duas culturas e valores finitos');
    const overview = await get('getAnalyticsOverview', 'analista');
    check(overview.data.perProperty.length >= 4 && overview.data.perCulture.every(c => c.devices > 0), 'Quatro propriedades e duas culturas no Analista');
    const admin = await get('getAdminOverview', 'admin'); check(admin.data.userCount >= 3 && admin.data.deviceCount >= 6, 'Indicadores administrativos persistidos');
    const events = await get('listEvents', 'admin'); check(events.data.some(e => e.text.startsWith('Simulado · ')), 'Eventos academicos explicitamente identificados');
    const security = await get('getReport', 'admin', '?id=rel-seguranca'); check(security.data.sections.some(s => s.heading.includes('reais')) && security.data.sections.some(s => s.heading.includes('simulados')), 'Relatorio separa acessos reais e cenarios ficticios');
    for (const [perfil, routes] of Object.entries({ produtor: ['/produtor', '/produtor/clima?cultura=uva&periodo=30d', '/produtor/alertas', '/produtor/colheita'], analista: ['/analista', '/analista/historico?periodo=30d', '/analista/culturas', '/analista/qualidade'], admin: ['/admin', '/admin/usuarios', '/admin/perfis', '/admin/dispositivos', '/admin/dispositivos/DEMO-PET-UVA-01', '/admin/relatorios?tipo=eventos', '/admin/relatorios?tipo=seguranca', '/admin/relatorios?tipo=qualidade'] })) {
      for (const route of [...routes, '/perfil', '/configuracoes']) {
        const start = performance.now();
        const r = await fetch(origin + route, { headers: headersFor[perfil], redirect: 'manual' });
        check(r.status === 200, `Pagina ${perfil} ${route}`);
        const html = await r.text();
        check(!Object.values(contas).some(c => html.includes(c.senha)), `Sem senha no HTML ${perfil} ${route}`);
        const dom = new JSDOM(html); const doc = dom.window.document; const text = doc.body.textContent;
        if (route === '/admin/usuarios') check(!text.includes('nada é salvo'), 'Usuarios nao exibem aviso obsoleto de persistencia');
        if (route === '/admin/perfis') check(text.includes('Login e permissões são verificados no Express') && !text.includes('servidor, que ainda não existem'), 'Perfis descrevem RBAC implementado');
        if (route === '/perfil') check(text.includes('Conta autenticada') && !text.includes('sem e-mail, senha ou conta real'), `Perfil verificado ${perfil}`);
        if (/\/produtor\/clima|\/analista\/historico|\/analista\/culturas/.test(route)) {
          const paths = [...doc.querySelectorAll('.vs-vchart svg path')].map(p => p.getAttribute('d') || '');
          check(paths.length >= 2 && paths.every(d => d.length > 10 && !/NaN|Infinity/.test(d)), `SVG com series finitas ${perfil} ${route}`);
        }
        pageChecks.push({ perfil, route, ms: Math.round(performance.now() - start) });
        dom.window.close();
      }
    }
    for (const p of ['produtor', 'analista']) check((await fetch(origin + '/admin', { headers: headersFor[p], redirect: 'manual' })).status === 307, `Rota administrativa bloqueada ${p}`);
    const providers = {};
    if (!process.env.CLIMAPI_TOKEN) { const r = await fetch(`${api}/clima/previsao`, { headers: tokens.produtor }); const b = await r.json(); check(r.status === 503 && b.status === 'indisponivel' && b.data === null, 'ClimAPI sem token nao inventa dados'); providers.climapi = 'indisponivel-sem-token'; }
    else providers.climapi = 'configurada-nao-consultada';
    if (!process.env.GEMINI_API_KEY) { const r = await fetch(`${api}/assistant`, { method: 'POST', headers: { ...tokens.produtor, 'Content-Type': 'application/json' }, body: JSON.stringify({ text: 'Consulta de disponibilidade.' }) }); check(r.status === 503 && (await r.json()).kind === 'unavailable', 'Gemini sem chave nao inventa resposta'); providers.gemini = 'indisponivel-sem-chave'; }
    else providers.gemini = 'configurado-nao-consultado';
    providers.thingspeak = env.thingspeak.channelId ? 'canal-configurado-nao-consultado' : 'sem-canal-configurado';
    check(await Dispositivo.countDocuments({ demoSeed: SEED_ID, fonte: { $ne: 'simulado' } }) === 0, 'Seed nao se apresenta como sensores ThingSpeak reais');
    const report = { at: new Date().toISOString(), verificacoes: checks.length, checks, totaisSeed: totals, providers, paginas: pageChecks, observacao: 'Verificacao HTTP/DOM no banco local existente, sem exclusao ou atualizacao de registros. Somente logs de autenticacao foram acrescentados. Nao substitui inspecao visual no navegador.' };
    const out = path.join(__dirname, '../.local/apresentacao/verificacao.json'); fs.mkdirSync(path.dirname(out), { recursive: true }); fs.writeFileSync(out, JSON.stringify(report, null, 2));
    console.log(JSON.stringify({ verificacoes: checks.length, totaisSeed: totals, providers, resultado: 'aprovado', relatorio: '.local/apresentacao/verificacao.json' }, null, 2));
  } finally {
    for (const h of expiracoes) await fetch(`${origin}/api/session`, { method: 'DELETE', headers: { ...h, Origin: origin } }).catch(() => {});
    await desconectarBanco();
  }
}
main().catch(e => { console.error('Verificacao nao concluida:', e.name === 'AssertionError' ? e.message : 'verifique servicos locais e credenciais privadas.'); process.exitCode = 1; });
