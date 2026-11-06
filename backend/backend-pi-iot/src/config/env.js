// Centraliza todas as variaveis de ambiente num so lugar.
// Assim o resto do codigo nunca le process.env direto.
if (process.env.NODE_ENV !== 'production') require('dotenv').config({ path: require('path').join(__dirname, '../../.env'), quiet: true });

const num = (valor, padrao) => {
  if (valor === undefined || valor === '') return padrao;
  const n = Number(valor);
  return Number.isNaN(n) ? padrao : n;
};
const bool = (valor, padrao) => (valor === undefined || valor === '' ? padrao : valor === 'true');

const producao = process.env.NODE_ENV === 'production';

const frontUrls = (process.env.FRONT_URLS || process.env.FRONT_URL || 'http://localhost:3000').split(',').map(v => v.trim()).filter(Boolean).map(v => {
  const u = new URL(v);
  if (!['http:', 'https:'].includes(u.protocol) || u.username || u.password || u.search || u.hash || (u.pathname !== '/' && u.pathname !== '')) throw new Error('FRONT_URLS deve conter somente origens HTTP(S) exatas');
  if (producao && u.protocol !== 'https:') throw new Error('FRONT_URLS exige HTTPS em producao');
  return u.origin;
});
if (producao) {
  if (!process.env.MONGO_URI || !/^mongodb(?:\+srv)?:\/\//.test(process.env.MONGO_URI)) throw new Error('MONGO_URI e obrigatorio em producao');
  if (!process.env.JWT_SECRET || process.env.JWT_SECRET.length < 32 || /segredo-apenas|segredo-de-teste/.test(process.env.JWT_SECRET)) throw new Error('JWT_SECRET forte de pelo menos 32 caracteres e obrigatorio em producao');
  if (!process.env.FRONT_URLS && !process.env.FRONT_URL) throw new Error('FRONT_URLS e obrigatorio em producao');
  if (bool(process.env.BOOTSTRAP_ADMIN, false) && (!process.env.ADMIN_EMAIL || !process.env.ADMIN_SENHA || process.env.ADMIN_SENHA.length < 12)) throw new Error('Bootstrap exige ADMIN_EMAIL e ADMIN_SENHA forte explicitos');
}

module.exports = {
  producao,
  teste: process.env.NODE_ENV === 'test',
  porta: num(process.env.PORT, 3333),
  host: process.env.HOST || (producao ? '0.0.0.0' : '127.0.0.1'),
  mongoUri: process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/pi_iot',
  frontUrl: frontUrls[0],
  frontUrls,
  trustProxy: producao ? num(process.env.TRUST_PROXY_HOPS, 1) : false,
  bootstrapAdmin: bool(process.env.BOOTSTRAP_ADMIN, !producao),
  mongoAutoIndex: bool(process.env.MONGO_AUTO_INDEX, !producao),
  mongoAutoCreate: bool(process.env.MONGO_AUTO_CREATE, !producao),
  jobs: { ativo: bool(process.env.START_BACKGROUND_JOBS, !producao), mercadoSimulado: bool(process.env.SIMULAR_MERCADO, !producao), colheitaLegada: bool(process.env.ENABLE_LEGACY_HARVEST, !producao) },
  jwtSecret: process.env.JWT_SECRET || require('node:crypto').randomBytes(32).toString('hex'),
  jwtExpira: process.env.JWT_EXPIRA || '8h',
  tz: 'America/Recife',

  thingspeak: {
    baseUrl: 'https://api.thingspeak.com',
    channelId: process.env.THINGSPEAK_CHANNEL_ID || '',
    readKey: process.env.THINGSPEAK_READ_KEY || '',
    // RNF11: plano gratuito aceita 1 atualizacao a cada ~15s, entao nunca consultamos mais rapido que 16s
    intervaloSeg: Math.max(16, num(process.env.THINGSPEAK_INTERVALO_SEG, 20)),
    // Ordem dos campos no canal (confere com o codigo do ESP32: DHT11_ThingSpeak_MQTT_MaxMinMedia.ino)
    campos: {
      temperatura: 'field1',
      umidade: 'field2',
      maxima: 'field3',
      minima: 'field4',
      media: 'field5',
    },
  },

  simulador: {
    ativo: bool(process.env.SIMULAR, !producao),
    intervaloSeg: Math.max(5, num(process.env.SIMULADOR_INTERVALO_SEG, 60)),
  },

  limites: {
    tempMax: num(process.env.TEMP_MAX, 32),
    umidMin: num(process.env.UMID_MIN, 50),
    umidMax: num(process.env.UMID_MAX, 80),
    offlineSeg: num(process.env.OFFLINE_SEG, 300),
    cooldownAlertaMin: 30, // nao repete o mesmo alerta (tipo + dispositivo) dentro desse tempo
  },

  janela: {
    tempMin: num(process.env.JANELA_TEMP_MIN, 20),
    tempMax: num(process.env.JANELA_TEMP_MAX, 30),
  },

  safraDias: 120,

  admin: {
    email: process.env.ADMIN_EMAIL || (producao ? '' : 'admin@pi.local'),
    senha: process.env.ADMIN_SENHA || '',
  },
};
