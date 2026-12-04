import { MultiLineChart, type LineSeries } from './MultiLineChart';
import { SectionHeader } from '@/components/ui/SectionHeader';

export interface ForecastResult {
  local: string;
  variable: string;
  run: string | null;
  message: string;
  series: { unit: string; points: { leadHours: number; value: number }[] } | null;
}
export function WeatherForecastView({ results }: { results: ForecastResult[] }) {
  return <section className="vs-pd-band" aria-labelledby="weather-forecast">
    <SectionHeader id="weather-forecast" title="Previsão meteorológica complementar" subtitle="Embrapa ClimAPI / GFS · dados reais de previsão, separados dos sensores IoT simulados" />
    {['petrolina', 'juazeiro'].map(local => {
      const rows = results.filter(r => r.local === local);
      const name = local === 'petrolina' ? 'Petrolina' : 'Juazeiro';
      return <section className="vs-pd-band" key={local} aria-label={`Previsão Embrapa ${name}`}>
        <h3>{name} · referência municipal</h3>
        <p className="vs-pd-help">Execuções consultadas: {[...new Set(rows.map(r => r.run).filter(Boolean))].join(', ') || 'indisponíveis'}. Eixo horizontal: horas de previsão informadas pela Embrapa; horário exato da execução não fornecido.</p>
        {rows.map(r => {
          const titles: Record<string, string> = { tmax2m: 'Temperatura máxima a 2 m', tmin2m: 'Temperatura mínima a 2 m', rh2m: 'Umidade relativa a 2 m', apcpsfc: 'Precipitação na superfície' };
          const title = titles[r.variable] || r.variable;
          if (!r.series) return <p className="vs-pd-help" key={r.variable}><strong>{title}:</strong> {r.message}</p>;
          const values = r.series.points.map(p => p.value);
          const min = Math.min(...values); const max = Math.max(...values);
          const margin = Math.max(1, (max - min) * 0.1);
          const series: LineSeries[] = [{ id: `${local}-${r.variable}`, label: `${title} · previsão Embrapa`, tone: 'accent', dashed: true, data: values }];
          const labels = r.series.points.map(p => `+${p.leadHours} h`);
          return <div className="vs-pd-band" key={r.variable}>
            <SectionHeader title={`${title} (${r.series.unit})`} level={3} />
            <MultiLineChart series={series} xLabels={labels} xTicks={[labels[0]!, labels[Math.floor(labels.length / 2)]!, labels.at(-1)!]} domain={[Math.max(r.variable === 'rh2m' || r.variable === 'apcpsfc' ? 0 : -90, min - margin), max + margin]} unit={` ${r.series.unit}`} ariaLabel={`${title}, previsão Embrapa em ${name}, execução ${r.run}, ${values.length} horizontes em ${r.series.unit}`} height="sm" />
            {r.variable === 'apcpsfc' && <p className="vs-pd-help">Valores de precipitação em kg/m² conforme o provedor; não somados nem apresentados como acumulado diário.</p>}
          </div>;
        })}
      </section>;
    })}
    <p className="vs-pd-help">As cidades próximas podem compartilhar a mesma célula do modelo e apresentar valores iguais. Não são medições da propriedade. Janela de colheita: responsabilidade de Data Science.</p>
  </section>;
}
