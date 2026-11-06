// Entrada mantida por compatibilidade. Carga local aditiva, sem senhas fixas.
require('./seed-apresentacao').main().catch(() => {
  console.error('Seed nao concluido; verifique a configuracao local e conflitos. Registros existentes nao sao sobrescritos.');
  process.exitCode = 1;
});
