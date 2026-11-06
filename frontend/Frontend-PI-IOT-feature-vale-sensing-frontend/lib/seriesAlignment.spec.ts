import { expect, test } from 'vitest';
import { seriesLabels, toLineSeries } from '@/components/panels/analista/charts';
import type { Series } from '@/lib/data';
test('dias ausentes em culturas distintas sao lacunas, sem deslocar observacoes', () => {
  const source: Series[] = [
    { id: 'manga', label: 'Manga', unit: '°C', domain: [0, 50], derivation: 'medido', points: [{ t: '2026-11-04', label: '04/11', v: 24 }] },
    { id: 'uva', label: 'Uva', unit: '°C', domain: [0, 50], derivation: 'medido', points: [{ t: '2026-11-05', label: '05/11', v: 31 }] },
  ];
  const result = toLineSeries(source, ['manga', 'uva']);
  expect(result.map(s => s.data)).toEqual([[24, null], [null, 31]]);
  expect(result.map(s => s.label)).toEqual(['Manga', 'Uva']);
  expect(seriesLabels(source)).toEqual(['04/11', '05/11']);
});
