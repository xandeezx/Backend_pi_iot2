import { backendFetch } from '@/lib/backend';
import { WeatherForecastView, type ForecastResult } from './WeatherForecastView';

// Apenas series normalizadas no Express, com unidades confirmadas no catalogo ClimAPI.
export async function WeatherForecast() {
  const results = await Promise.all(['petrolina', 'juazeiro'].flatMap(local => ['tmax2m', 'tmin2m', 'rh2m', 'apcpsfc'].map(async (variable): Promise<ForecastResult> => {
    try {
      const r = await backendFetch(`clima/previsao?local=${local}&variavel=${variable}`);
      const d = await r.json();
      const s = d.data;
      const valid = r.ok && d.status === 'real' && s?.unitValidated === true && ['°C', '%', 'kg/m²'].includes(s.unit) && Array.isArray(s.points) && s.points.length > 0 && s.points.length <= 40 && s.points.every((p: { leadHours: number; value: number }, i: number) => p.leadHours === (i + 1) * 6 && Number.isFinite(p.value));
      return { local, variable, series: valid ? s : null, message: typeof d.message === 'string' ? d.message : 'Previsão meteorológica indisponível.', run: typeof d.modelRun === 'string' ? d.modelRun : null };
    } catch { return { local, variable, series: null, message: 'Previsão meteorológica indisponível. Verifique API, sessão e credenciais ClimAPI.', run: null }; }
  })));
  return <WeatherForecastView results={results} />;
}
