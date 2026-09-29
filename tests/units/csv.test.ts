import { describe, expect, it } from 'vitest';
import { countBy, countListValues, parseCsv } from '@/modules/units/decisions/v1/lib/csv';

describe('parseCsv', () => {
  it('parses quoted commas and line breaks', () => {
    const rows = parseCsv('studentCode,justification\n5A-01,"Pensé en Andrés, el grupo y\nlas consecuencias"');

    expect(rows).toHaveLength(1);
    expect(rows[0].studentCode).toBe('5A-01');
    expect(rows[0].justification).toContain('las consecuencias');
  });
});

describe('teacher summaries', () => {
  const rows = parseCsv(
    'firstDecision,perspectivesViewed\npause,andres | samuel\nsilent,andres\npause,',
  );

  it('counts one-value fields', () => {
    expect(countBy(rows, 'firstDecision')).toEqual([
      { label: 'pause', count: 2 },
      { label: 'silent', count: 1 },
    ]);
  });

  it('counts list-like fields', () => {
    expect(countListValues(rows, 'perspectivesViewed')).toEqual([
      { label: 'andres', count: 2 },
      { label: 'samuel', count: 1 },
      { label: 'Sin registro', count: 1 },
    ]);
  });
});
