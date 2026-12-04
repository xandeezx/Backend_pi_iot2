// MongoDB local persistente, ligado somente ao loopback. Nao remove banco ao encerrar.
const fs = require('fs');
const path = require('path');
const { MongoMemoryServer } = require('mongodb-memory-server');
const env = require('../src/config/env');
async function main() {
  const uri = new URL(env.mongoUri);
  if (uri.protocol !== 'mongodb:' || !['localhost', '127.0.0.1'].includes(uri.hostname) || uri.username || uri.password) throw new Error('Este comando exige MONGO_URI local sem credenciais.');
  const dbPath = path.join(__dirname, '../.local/mongo');
  fs.mkdirSync(dbPath, { recursive: true });
  const server = await MongoMemoryServer.create({ instance: { ip: '127.0.0.1', port: Number(uri.port || 27017), dbPath, dbName: uri.pathname.slice(1) || 'pi_iot', args: ['--wiredTigerCacheSizeGB', '0.25'] } });
  console.log('MongoDB local persistente iniciado no loopback. Dados em .local/mongo.');
  const stop = async () => { await server.stop({ doCleanup: false }); process.exit(0); };
  process.once('SIGINT', stop); process.once('SIGTERM', stop);
  setInterval(() => {}, 60000);
}
main().catch(() => { console.error('Não foi possível iniciar MongoDB local. Verifique porta, espaço e URI.'); process.exitCode = 1; });
