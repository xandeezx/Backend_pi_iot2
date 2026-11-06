// Ajuda dos testes: sobe um MongoDB para testar.
//  - Se existir MONGO_URI_TESTE usa esse banco (ex: um MongoDB local ou do Docker).
//  - Senao baixa e usa o mongodb-memory-server (precisa de internet na primeira vez).
process.env.NODE_ENV = 'test';
process.env.JWT_SECRET = 'segredo-de-teste';
process.env.GEMINI_API_KEY = '';
process.env.CLIMAPI_TOKEN = '';
process.env.CLIMAPI_CLIENT_ID = '';
process.env.CLIMAPI_CLIENT_SECRET = '';

const mongoose = require('mongoose');

let servidorMemoria = null;

async function conectarTeste() {
  let uri = process.env.MONGO_URI_TESTE;
  if (uri && !/\/pi_iot_teste(?:\?|$)/.test(uri)) {
    throw new Error('MONGO_URI_TESTE deve usar exclusivamente o banco pi_iot_teste');
  }
  if (!uri) {
    const { MongoMemoryServer } = require('mongodb-memory-server');
    servidorMemoria = await MongoMemoryServer.create({ instance: { args: ['--wiredTigerCacheSizeGB', '0.25'] }, mongoClientOptions: { runtimeAdapters: { os: require('os') } } });
    uri = servidorMemoria.getUri('pi_iot_teste');
  }
  // Workaround oficial NODE-7832: driver 7.6+ em ambiente Jest sem dynamic import.
  await mongoose.connect(uri, { serverSelectionTimeoutMS: 8000, autoIndex: false, runtimeAdapters: { os: require('os') } });
  await mongoose.connection.dropDatabase();
  // Garante os indices (ex: unicidade de leituras) antes do primeiro teste
  for (const model of Object.values(mongoose.models)) await model.createIndexes();
}

async function limparBanco() {
  await Promise.all(Object.values(mongoose.models).map((m) => m.deleteMany({})));
}

async function desconectarTeste() {
  try {
    if (mongoose.connection.readyState === 1) await mongoose.connection.dropDatabase();
  } finally {
    await mongoose.disconnect();
    if (servidorMemoria) await servidorMemoria.stop();
  }
}

module.exports = { conectarTeste, limparBanco, desconectarTeste };
