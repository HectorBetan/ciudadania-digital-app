export type CsvRow = Record<string, string>;

export type CountItem = {
  label: string;
  count: number;
};

export function parseCsv(text: string): CsvRow[] {
  const rows: string[][] = [];
  let current = '';
  let row: string[] = [];
  let inQuotes = false;

  for (let index = 0; index < text.length; index += 1) {
    const char = text[index];
    const next = text[index + 1];

    if (char === '"' && inQuotes && next === '"') {
      current += '"';
      index += 1;
    } else if (char === '"') {
      inQuotes = !inQuotes;
    } else if (char === ',' && !inQuotes) {
      row.push(current);
      current = '';
    } else if ((char === '\n' || char === '\r') && !inQuotes) {
      if (char === '\r' && next === '\n') index += 1;
      row.push(current);
      rows.push(row);
      row = [];
      current = '';
    } else {
      current += char;
    }
  }

  if (current || row.length > 0) {
    row.push(current);
    rows.push(row);
  }

  const [headers, ...body] = rows.filter((items) => items.some((item) => item.trim()));
  if (!headers) return [];

  return body.map((items) =>
    headers.reduce<CsvRow>((record, header, index) => {
      record[header.trim()] = (items[index] ?? '').trim();
      return record;
    }, {}),
  );
}

export function countBy(rows: CsvRow[], key: string): CountItem[] {
  const counts = new Map<string, number>();

  rows.forEach((row) => {
    const label = row[key]?.trim() || 'Sin respuesta';
    counts.set(label, (counts.get(label) ?? 0) + 1);
  });

  return [...counts.entries()]
    .map(([label, count]) => ({ label, count }))
    .sort((a, b) => b.count - a.count || a.label.localeCompare(b.label, 'es'));
}

export function countListValues(rows: CsvRow[], key: string): CountItem[] {
  const counts = new Map<string, number>();

  rows.forEach((row) => {
    const values = row[key]
      ?.split('|')
      .map((item) => item.trim())
      .filter(Boolean);

    if (!values || values.length === 0) {
      counts.set('Sin registro', (counts.get('Sin registro') ?? 0) + 1);
      return;
    }

    values.forEach((value) => counts.set(value, (counts.get(value) ?? 0) + 1));
  });

  return [...counts.entries()]
    .map(([label, count]) => ({ label, count }))
    .sort((a, b) => b.count - a.count || a.label.localeCompare(b.label, 'es'));
}
