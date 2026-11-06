// Adaptador dos contratos dos tres paineis. Nunca completa lacunas com fixtures.
const router = require('express').Router();
const { autenticar, permitir } = require('../middlewares/auth');
const Dispositivo = require('../models/Dispositivo');
const Leitura = require('../models/Leitura');
const Usuario = require('../models/Usuario');
const Alerta = require('../models/Alerta');
const Log = require('../models/LogAcesso');
const { calcularEstado } = require('../services/estado');
const { ErroApp, chaveDia } = require('../utils');
const adminOps = new Set(['getAdminOverview', 'listAdminDevices', 'getAdminDevice', 'listUsers', 'getProfiles', 'listEvents', 'getReportCatalog', 'getReport']);
const analystOps = new Set(['getAnalyticsOverview', 'getHistoricalAnalysis', 'getCultureComparison', 'getMarketOverview', 'getDataQuality']);
const operations = new Set([...adminOps, ...analystOps, 'getProducerHome', 'getProducerClimate', 'getHarvestOutlook', 'getProducerAlerts']);
const perfil = p => p === 'admin' ? 'administrador' : p;
const avg = a => { const n = a.filter(v => typeof v === 'number' && Number.isFinite(v)); return n.length ? n.reduce((s, v) => s + v, 0) / n.length : null; };
function health(ds) {
  const h = { total: ds.length, online: 0, atencao: 0, offline: 0, desatualizados: 0 };
  ds.forEach(d => { const s = calcularEstado(d).state; h[s === 'ok' ? 'online' : s === 'warn' ? 'atencao' : 'offline']++; if (s === 'down') h.desatualizados++; });
  return h;
}
function device(d) {
  const s = calcularEstado(d).state;
  return { id: d._id, place: d.place, propertyId: d.propriedadeId, propertyName: d.propriedadeNome || 'Propriedade não cadastrada', culture: d.cultura, role: d.papel || 'campo', connection: s === 'ok' ? 'online' : s === 'warn' ? 'atencao' : 'offline', freshness: s === 'down' ? 'sem-comunicacao' : 'atualizado', lastSeenAt: d.ultimaLeitura?.em?.toISOString() || '', sensors: ['temperatura-umidade'] };
}
router.use(autenticar);
router.get('/:op', async (req, res, next) => {
  const op = req.params.op;
  if (!operations.has(op)) throw new ErroApp(404, 'Operacao desconhecida');
  const autorizado = adminOps.has(op) ? ['admin'] : analystOps.has(op) ? ['admin', 'analista'] : ['admin', 'analista', 'produtor'];
  return permitir(...autorizado)(req, res, next);
}, async (req, res) => {
  const { op } = req.params;
  const { cultura, periodo = '7d', id, variable = 'temperatura' } = req.query;
  if ((cultura && !['manga', 'uva'].includes(cultura)) || !['7d', '30d', 'safra'].includes(periodo)) throw new ErroApp(400, 'Filtro invalido');
  const agora = new Date().toISOString();
  const env = (data, status = 'real', note = 'Dados persistidos no backend.') => ({ data, asOf: agora, provenance: { source: 'cloud', sourceRef: 'Express/MongoDB', status, fetchedAt: agora, note } });
  const unavailable = message => ({ ...env(null, 'indisponivel', message), error: { kind: 'unavailable', retryable: false, message } });
  let resultado;
  if (op === 'listUsers') {
    resultado = env((await Usuario.find().sort({ createdAt: -1 })).map(u => ({ id: String(u._id), name: u.nome, email: u.email, profile: perfil(u.perfil), status: u.ativo ? 'ativo' : 'inativo', createdAt: u.createdAt.toISOString(), lastAccess: null })));
  } else if (op === 'getProfiles') {
    resultado = env(['produtor', 'analista', 'admin'].map(p => ({ id: perfil(p), label: { produtor: 'Produtor', analista: 'Analista', admin: 'Administrador' }[p], description: p === 'admin' ? 'Administração de usuários, dispositivos e relatórios' : p === 'analista' ? 'Leitura e análise de dados' : 'Leitura e ações sobre alertas', note: 'Autorização verificada no Express. A separação por propriedade ainda não está implementada.' })));
  } else if (op === 'listEvents') {
    const logs = await Log.find().sort({ em: -1 }).limit(100);
    const temSimulacao = logs.some(l => l.simulado);
    resultado = env(logs.map(l => ({ id: String(l._id), at: l.em.toISOString(), kind: 'acesso', severity: l.tipo === 'login_ok' ? 'info' : 'atencao', text: `${l.simulado ? 'Simulado · ' : ''}${l.tipo}: ${l.email}` })), temSimulacao ? 'demo' : 'real', temSimulacao ? 'Inclui eventos acadêmicos simulados, identificados individualmente. Acessos reais são registros da autenticação local.' : 'Acessos registrados pela autenticação local.');
  } else if (op === 'getReportCatalog') {
    resultado = env([{ id: 'seguranca', title: 'Segurança', category: 'seguranca', description: 'Acessos e incidentes registrados', period: 'Últimos 7 dias' }]);
  } else if (op === 'getReport') {
    const reportId = typeof id === 'string' ? id.replace(/^rel-/, '') : '';
    if (!['seguranca', 'operacao', 'qualidade'].includes(reportId)) throw new ErroApp(404, 'Relatorio indisponivel');
    if (reportId === 'operacao') {
      const [devices, readings, alerts] = await Promise.all([Dispositivo.countDocuments({ ativo: true }), Leitura.countDocuments(), Alerta.countDocuments({ status: { $in: ['pendente', 'reconhecido', 'tratamento'] } })]);
      const simulated = await Leitura.exists({ fonte: 'simulado' });
      return res.set('Cache-Control', 'private, no-store').json(env({ id, title: 'Operação', category: 'operacao', description: 'Contagens do banco local', period: 'Acumulado', generatedAt: agora, simulated: !!simulated, sections: [{ heading: 'Operação', items: [{ label: 'Dispositivos ativos', value: String(devices) }, { label: 'Leituras persistidas', value: String(readings) }, { label: 'Alertas abertos', value: String(alerts) }] }] }, simulated ? 'demo' : 'real'));
    }
    if (reportId === 'qualidade') {
      const fs = require('fs'); const path = require('path');
      const file = path.join(__dirname, '../../reports/test-results.json');
      if (!fs.existsSync(file)) return res.json(unavailable('Relatório de testes ainda não gerado. Execute npm run test:report no backend.'));
      const r = JSON.parse(fs.readFileSync(file, 'utf8'));
      return res.set('Cache-Control', 'private, no-store').json(env({ id, title: 'Qualidade', category: 'qualidade', description: 'Resultado automatizado Jest', period: 'Última execução', generatedAt: new Date(r.startTime).toISOString(), simulated: false, sections: [{ heading: 'Testes', items: [{ label: 'Total', value: String(r.numTotalTests) }, { label: 'Aprovados', value: String(r.numPassedTests) }, { label: 'Falhas', value: String(r.numFailedTests) }] }] }));
    }
    const desde = new Date(Date.now() - 7 * 86400000);
    const [logs, simulados] = await Promise.all([false, true].map(simulado => Log.aggregate([{ $match: { em: { $gte: desde }, simulado: simulado ? true : { $ne: true } } }, { $group: { _id: '$tipo', total: { $sum: 1 } } }])));
    resultado = env({ id, title: 'Segurança', category: 'seguranca', description: 'Acessos reais separados dos cenários simulados', period: 'Últimos 7 dias', generatedAt: agora, simulated: simulados.length > 0, sections: [{ heading: 'Acessos reais registrados', items: logs.map(l => ({ label: l._id, value: String(l.total) })) }, ...(simulados.length ? [{ heading: 'Cenários acadêmicos simulados — não são incidentes reais', items: simulados.map(l => ({ label: l._id, value: String(l.total) })) }] : [])] }, simulados.length ? 'demo' : 'real', 'Os eventos simulados são apresentados em seção própria e não compõem as contagens de acessos reais.');
  } else if (op === 'getHarvestOutlook') {
    resultado = unavailable('Janela de colheita indisponível: depende de modelo validado pelo módulo de Data Science. ClimAPI fornece somente previsão meteorológica.');
  } else if (op === 'getMarketOverview') {
    resultado = unavailable('Fonte de mercado e conversão USD/BRL não integradas. Preços, demanda e logística não são estimados pelo painel.');
  } else {
    const ds = await Dispositivo.find({ ativo: true, ...(cultura ? { cultura } : {}) });
    const status = ds.some(d => d.fonte === 'simulado') ? 'demo' : 'real';
    const note = status === 'demo' ? 'Inclui leituras simuladas. Não são observações reais de campo.' : 'Observações de sensores; ausência de sensor é indicada sem estimativa.';
    const h = health(ds);
    const known = ds.filter(d => d.cultura);
    const props = new Map();
    known.forEach(d => { const k = `${d.propriedadeId || d._id}:${d.cultura}`; if (!props.has(k)) props.set(k, []); props.get(k).push(d); });
    const properties = [...props.entries()].map(([key, group]) => ({ id: key, name: group[0].propriedadeNome || group[0].place, culture: group[0].cultura, cultureLabel: group[0].cultura === 'uva' ? 'Uva' : 'Manga', places: group.map(d => d.place), deviceIds: group.map(d => d._id), health: health(group), avgTemperature: avg(group.map(d => calcularEstado(d).state === 'down' ? null : d.ultimaLeitura?.temperatura)), avgHumidity: avg(group.map(d => calcularEstado(d).state === 'down' ? null : d.ultimaLeitura?.umidade)) }));
    const perCulture = ['manga', 'uva'].filter(c => !cultura || cultura === c).map(c => { const group = known.filter(d => d.cultura === c); return { culture: c, label: c === 'uva' ? 'Uva' : 'Manga', properties: properties.filter(p => p.culture === c).length, devices: group.length, avgTemperature: avg(group.map(d => calcularEstado(d).state === 'down' ? null : d.ultimaLeitura?.temperatura)), avgHumidity: avg(group.map(d => calcularEstado(d).state === 'down' ? null : d.ultimaLeitura?.umidade)) }; });
    const dataEnv = data => env(data, status, note);
    if (op === 'getAdminOverview') {
      const [count, active] = await Promise.all([Usuario.countDocuments(), Usuario.countDocuments({ ativo: true })]);
      resultado = env({ userCount: count, activeUserCount: active, deviceCount: ds.length, system: { state: h.offline ? 'degradado' : 'operacional', text: 'API e MongoDB conectados; saúde dos provedores externos não incluída.' }, indicators: [{ id: 'online', label: 'Dispositivos online', value: h.online, unit: '' }] });
    } else if (op === 'listAdminDevices') {
      resultado = dataEnv(ds.map(device));
    } else if (op === 'getAdminDevice') {
      const d = ds.find(d => d._id === id);
      if (!d) throw new ErroApp(404, 'Dispositivo nao cadastrado');
      const eventos = await Alerta.find({ device: d._id }).sort({ createdAt: -1 }).limit(5);
      resultado = dataEnv({ ...device(d), firmware: d.firmware, rssi: null, uptime: '—', recentEvents: eventos.map(a => ({ time: a.createdAt.toLocaleString('pt-BR', { timeZone: 'America/Sao_Paulo' }), text: a.title })) });
    } else if (op === 'getProducerHome') {
      resultado = dataEnv({ culture: cultura || null, properties, sensorHealth: h, indicators: [{ id: 'temperatura', label: 'Temperatura', value: avg(ds.map(d => calcularEstado(d).state === 'down' ? null : d.ultimaLeitura?.temperatura)), unit: '°C', derivation: note }, { id: 'umidade-ar', label: 'Umidade do ar', value: avg(ds.map(d => calcularEstado(d).state === 'down' ? null : d.ultimaLeitura?.umidade)), unit: '%', derivation: note }], summary: { headline: `${ds.length} dispositivos cadastrados`, lines: ['As culturas e propriedades devem ser cadastradas; não são inferidas pelo sistema.'] }, disclaimer: note });
    } else if (op === 'getAnalyticsOverview') {
      resultado = dataEnv({ deviceCount: ds.length, connectivity: { ...h, onlinePercent: h.total ? Math.round(h.online * 100 / h.total) : 0 }, perProperty: properties.map(p => ({ propertyId: p.id, name: p.name, culture: p.culture, devices: p.deviceIds.length, avgTemperature: p.avgTemperature, avgHumidity: p.avgHumidity })), perCulture });
    } else if (op === 'getCultureComparison') {
      resultado = dataEnv({ rows: ['avgTemperature', 'avgHumidity'].map((k, i) => ({ id: k, label: i ? 'Umidade do ar' : 'Temperatura', unit: i ? '%' : '°C', manga: perCulture.find(c => c.culture === 'manga')?.[k] ?? null, uva: perCulture.find(c => c.culture === 'uva')?.[k] ?? null })), note });
    } else if (op === 'getDataQuality') {
      const sources = ds.map(d => ({ id: d._id, name: d.place, kind: 'dispositivo', availability: calcularEstado(d).state === 'down' ? 'desatualizada' : 'disponivel', lastUpdate: d.ultimaLeitura?.em?.toISOString() || null, origin: d.fonte, completenessPct: null }));
      resultado = dataEnv({ sources, summary: { available: sources.filter(s => s.availability === 'disponivel').length, stale: sources.filter(s => s.availability === 'desatualizada').length, absent: 0, completenessPct: null } });
    } else if (op === 'getProducerAlerts') {
      const alerts = (await Alerta.find({ device: { $in: known.map(d => d._id) } }).sort({ createdAt: -1 }).limit(200)).map(a => { const d = known.find(d => d._id === a.device); return { id: a.codigo, category: ['offline', 'reconectado'].includes(a.tipo) ? 'sensor' : 'clima', severity: a.severity, status: a.status, technicalTitle: a.title, plainTitle: a.title, plainMeaning: 'Ocorrência registrada pelo backend.', deviceId: a.device, place: a.place, propertyId: d.propriedadeId, propertyName: d.propriedadeNome || d.place, culture: d.cultura, timeText: a.createdAt.toLocaleString('pt-BR', { timeZone: 'America/Sao_Paulo' }), occurredAt: a.createdAt.toISOString() }; });
      resultado = dataEnv({ culture: cultura || null, alerts, counts: { total: alerts.length, open: alerts.filter(a => !['resolvido', 'falso'].includes(a.status)).length, byCategory: { clima: alerts.filter(a => a.category === 'clima').length, sensor: alerts.filter(a => a.category === 'sensor').length, sistema: 0 } }, notifications: [] });
    } else {
      if (!['temperatura', 'umidade-ar', 'luminosidade'].includes(variable)) throw new ErroApp(400, 'Variavel invalida');
      const days = periodo === 'safra' ? 120 : periodo === '30d' ? 30 : 7;
      const rows = await Leitura.aggregate([{ $match: { dispositivo: { $in: ds.map(d => d._id) }, medidoEm: { $gte: new Date(Date.now() - days * 86400000) } } }, { $group: { _id: '$dia', temperatura: { $avg: '$temperatura' }, umidade: { $avg: '$umidade' }, simulated: { $max: { $cond: [{ $eq: ['$fonte', 'simulado'] }, 1, 0] } } } }, { $sort: { _id: 1 } }]);
      const seriesFor = (key, label, unit, domain) => ({ id: key, label, unit, domain, derivation: 'Média diária das leituras persistidas; sem interpolação.', points: rows.map(r => ({ t: `${r._id}T12:00:00-03:00`, label: r._id, v: r[key] })) });
      const sTemp = seriesFor('temperatura', 'Temperatura', '°C', [0, 50]);
      const sHum = seriesFor('umidade', 'Umidade do ar', '%', [0, 100]);
      const historyEnv = data => env(data, rows.some(r => r.simulated) ? 'demo' : status, note);
      if (op === 'getProducerClimate') resultado = historyEnv({ culture: cultura || null, period: periodo, variables: [{ id: 'temperatura', label: 'Temperatura', unit: '°C', domain: [0, 50], current: avg(ds.map(d => calcularEstado(d).state === 'down' ? null : d.ultimaLeitura?.temperatura)), series: rows.length ? sTemp : null, previousSeries: null }, { id: 'umidade-ar', label: 'Umidade do ar', unit: '%', domain: [0, 100], current: avg(ds.map(d => calcularEstado(d).state === 'down' ? null : d.ultimaLeitura?.umidade)), series: rows.length ? sHum : null, previousSeries: null }], recent: rows.filter(r => r._id >= chaveDia(new Date(Date.now() - 6 * 86400000))).map(r => ({ t: `${r._id}T12:00:00-03:00`, label: r._id, temperatura: r.temperatura, umidadeAr: r.umidade, luminosidade: null })), disclaimer: `${note} Solo e luminosidade não medidos. Comparação anterior indisponível.` });
      else if (variable === 'luminosidade') resultado = unavailable('Hardware atual não mede luminosidade.');
      else {
        const key = variable === 'temperatura' ? 'temperatura' : 'umidade';
        const baseSeries = variable === 'temperatura' ? sTemp : sHum;
        const series = await Promise.all(['manga', 'uva'].filter(c => !cultura || cultura === c).map(async c => {
          const points = await Leitura.aggregate([{ $match: { dispositivo: { $in: ds.filter(d => d.cultura === c).map(d => d._id) }, medidoEm: { $gte: new Date(Date.now() - days * 86400000) } } }, { $group: { _id: '$dia', value: { $avg: `$${key}` } } }, { $sort: { _id: 1 } }]);
          return { ...baseSeries, id: `${c}-${variable}`, label: c === 'manga' ? 'Manga' : 'Uva', points: points.map(p => ({ t: `${p._id}T12:00:00-03:00`, label: p._id, v: p.value })) };
        }));
        const labels = [...new Set(series.flatMap(s => s.points.map(p => p.label)))].sort();
        resultado = historyEnv({ period: periodo, variable, series, anomalies: [], xLabels: labels.length ? [...new Set([labels[0], labels[Math.floor((labels.length - 1) / 2)], labels.at(-1)])] : [] });
      }
    }
  }
  res.set('Cache-Control', 'private, no-store').json(resultado);
});
module.exports = router;
