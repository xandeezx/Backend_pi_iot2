const DEFINICOES = Object.freeze({
  tmax2m: { label: 'Temperatura máxima a 2 m', unit: '°C', original: 'K', min: -90, max: 65 },
  tmin2m: { label: 'Temperatura mínima a 2 m', unit: '°C', original: 'K', min: -90, max: 65 },
  rh2m: { label: 'Umidade relativa a 2 m', unit: '%', original: '%', min: 0, max: 100 },
  apcpsfc: { label: 'Precipitação na superfície', unit: 'kg/m²', original: 'kg/m^2', min: 0, max: 5000 },
});
function dataIso(value) {
  return typeof value === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value) && Number.isFinite(Date.parse(value)) && new Date(value).toISOString().slice(0, 10) === value;
}
function normalizarSerie(bruto, metadados, variavel) {
  const def = DEFINICOES[variavel];
  const meta = Array.isArray(metadados) && metadados.find(m => m.nome === variavel);
  if (!def || !meta || meta.unidade_original !== def.original || (def.original === 'K' && (meta.unidade_convertida !== '°C' || meta.conversao !== '°C=K-273.15'))) throw new Error('Unidades nao confirmadas');
  if (!Array.isArray(bruto) || !bruto.length || bruto.length > 40) throw new Error('Serie desconhecida');
  const points = bruto.map((p, i) => {
    if (!p || p.horas !== (i + 1) * 6 || typeof p.valor !== 'number' || !Number.isFinite(p.valor) || p.valor < def.min || p.valor > def.max) throw new Error('Serie invalida');
    return { leadHours: p.horas, value: p.valor };
  });
  // ClimAPI ja entrega temperatura convertida, conforme catalogo e manual oficiais.
  return { variable: variavel, label: def.label, unit: def.unit, points, timeBasis: 'Horas de previsão informadas pelo provedor; horário da execução não fornecido.', unitValidated: true };
}
module.exports = { DEFINICOES, dataIso, normalizarSerie };
