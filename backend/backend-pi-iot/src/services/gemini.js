const { setTimeout: sleep } = require('node:timers/promises');

// Tres chamadas no maximo, dentro de um unico prazo total de 12 segundos.
// Somente 503 e repetido; autenticacao, quota, timeout e demais erros encerram.
async function fetchGemini(url, options, { fetcher = (...args) => fetch(...args), wait = sleep, signal = AbortSignal.timeout(12000) } = {}) {
  for (let attempt = 0; attempt < 3; attempt++) {
    signal.throwIfAborted();
    const response = await fetcher(url, { ...options, signal });
    if (response.status !== 503 || attempt === 2) return response;
    const retryAfter = response.headers?.get('retry-after');
    let delay = 500 * 2 ** attempt;
    if (retryAfter) {
      const milliseconds = /^\d+$/.test(retryAfter) ? Number(retryAfter) * 1000 : Date.parse(retryAfter) - Date.now();
      if (milliseconds > 2000) return response; // Nao antecipar a espera solicitada pelo provedor.
      if (Number.isFinite(milliseconds)) delay = Math.max(delay, milliseconds);
    }
    await response.body?.cancel();
    await wait(delay, undefined, { signal });
  }
}
module.exports = { fetchGemini };
