// Somente Google oficial. Nao altera .env, banco ou credenciais.
const fs = require('node:fs'); const path = require('node:path');
require('../src/config/env');
const { fetchGemini } = require('../src/services/gemini');
async function main() {
  const key = process.env.GEMINI_API_KEY; if (!key) throw new Error('Chave ausente');
  const base = 'https://generativelanguage.googleapis.com/v1beta/';
  const headers = { 'Content-Type': 'application/json', 'x-goog-api-key': key };
  const models = []; let token; let pages = 0;
  do {
    const url = new URL(`${base}models`); if (token) url.searchParams.set('pageToken', token);
    const response = await fetch(url, { headers, redirect: 'error', signal: AbortSignal.timeout(12000) });
    if (!response.ok) throw new Error('Listagem indisponivel');
    const data = await response.json(); models.push(...(data.models || []).filter(m => m.supportedGenerationMethods?.includes('generateContent')).map(m => m.name.replace(/^models\//, '')));
    token = data.nextPageToken; pages++;
  } while (token && pages < 5);
  const report = { at: new Date().toISOString(), models, listingComplete: !token, tests: [], selected: null, maxProviderAttempts: 12 };
  const preferred = ['gemini-3.7-flash', 'gemini-3.6-flash', 'gemini-3.5-flash-lite', 'gemini-3.5-flash'];
  let attempts = 0;
  for (const model of preferred.filter(m => models.includes(m))) {
    if (attempts >= 12 || (report.selected && report.tests.length >= 3)) break;
    try {
      const response = await fetchGemini(`${base}models/${encodeURIComponent(model)}:generateContent`, { method: 'POST', headers, redirect: 'error', body: JSON.stringify({ contents: [{ parts: [{ text: 'Responda apenas: Gemini conectado.' }] }], generationConfig: { maxOutputTokens: 450, temperature: 0.3 } }) }, { fetcher: (...args) => { attempts++; return fetch(...args); } });
      const data = await response.json();
      const text = data.candidates?.[0]?.content?.parts?.filter(p => !p.thought && typeof p.text === 'string').map(p => p.text).join(' ').trim();
      const valid = response.status === 200 && !!text;
      report.tests.push({ model, status: response.status, providerStatus: data.error?.status, textValid: valid, finishReason: data.candidates?.[0]?.finishReason });
      if (valid && !report.selected) report.selected = model;
      if ([401, 403, 429].includes(response.status)) break;
    } catch (e) { report.tests.push({ model, error: e.name }); }
    await new Promise(resolve => setTimeout(resolve, 1500));
  }
  report.providerAttempts = attempts;
  const dir = path.join(__dirname, '../.local/deploy'); fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, 'gemini-selection.json'), JSON.stringify(report, null, 2));
  console.log(JSON.stringify(report, null, 2));
}
main().catch(e => { console.error('Falha no diagnostico:', e.name, '(detalhes privados omitidos)'); process.exitCode = 1; });
