const app = require('./app');
const env = require('./config/env');
const { conectarBanco, desconectarBanco } = require('./config/db');
const Usuario = require('./models/Usuario');
const { iniciarAgendador, pararAgendador } = require('./jobs/agendador');

// Primeiro acesso: se nao existe nenhum usuario, cria o admin definido no .env
async function garantirAdmin() {
  if (!env.bootstrapAdmin) return;
  if (await Usuario.exists({})) return;
  if (!env.admin.email || env.admin.senha.length < 12) throw new Error('Bootstrap local exige email e senha forte definidos no ambiente');
  await Usuario.create({
    nome: 'Administrador',
    email: env.admin.email,
    perfil: 'admin',
    senhaHash: await Usuario.gerarHash(env.admin.senha),
  });
  console.log(`[setup] usuario admin criado: ${env.admin.email} (troque a senha!)`);
}

async function iniciar() {
  await conectarBanco();
  await garantirAdmin();
  const server = app.listen(env.porta, env.host, () => console.log(`[api] escutando na porta ${env.porta}`));
  iniciarAgendador();
  let encerrando = false;
  const encerrar = () => {
    if (encerrando) return; encerrando = true; pararAgendador();
    const limite = setTimeout(() => { process.exit(1); }, 10000); limite.unref();
    server.close(async () => { await desconectarBanco(); clearTimeout(limite); process.exit(0); });
  };
  process.once('SIGTERM', encerrar); process.once('SIGINT', encerrar);
  server.on('error', () => { console.error('Falha ao abrir porta da API'); process.exit(1); });
}

iniciar().catch((erro) => {
  console.error('Falha ao iniciar a API:', erro.name, '(verifique ambiente, rede e banco; credenciais omitidas)');
  process.exit(1);
});
