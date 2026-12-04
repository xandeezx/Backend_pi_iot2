import { render, screen } from '@testing-library/react';
import { it, expect } from 'vitest';
import { WeatherForecastView } from './WeatherForecastView';
it('previsao confirmada usa grafico separado com unidade e horizonte relativos', () => {
  const { container } = render(<WeatherForecastView results={[{ local: 'petrolina', variable: 'tmax2m', run: '2026-11-05', message: 'Previsao', series: { unit: '°C', points: [{ leadHours: 6, value: 32.81 }, { leadHours: 12, value: 31.43 }] } }]} />);
  expect(screen.getAllByText(/separados dos sensores IoT simulados/).length).toBeGreaterThan(0);
  expect(screen.getByRole('group', { name: /previsão Embrapa em Petrolina/ })).toBeInTheDocument();
  expect(container.innerHTML).not.toMatch(/NaN|Infinity/); expect(container.querySelector('svg path')).not.toBeNull();
});
it('ausencia de serie nao desenha previsao ficticia', () => {
  const { container } = render(<WeatherForecastView results={[{ local: 'juazeiro', variable: 'rh2m', run: null, message: 'Indisponível', series: null }]} />);
  expect(screen.getByText(/Indisponível/)).toBeInTheDocument(); expect(container.querySelector('svg')).toBeNull();
});
