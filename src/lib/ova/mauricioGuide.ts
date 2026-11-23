/** Selects a demo presentation only; this is never authentication. */
const fullName = ["mauricio", "esteban", "buitrago", "ropero"] as const;

function distance(a: string, b: string): number {
  const rows = Array.from({ length: a.length + 1 }, () => Array<number>(b.length + 1).fill(0));
  for (let i = 0; i <= a.length; i++) rows[i][0] = i;
  for (let j = 0; j <= b.length; j++) rows[0][j] = j;
  for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++) {
    rows[i][j] = Math.min(rows[i - 1][j] + 1, rows[i][j - 1] + 1, rows[i - 1][j - 1] + Number(a[i - 1] !== b[j - 1]));
    if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) rows[i][j] = Math.min(rows[i][j], rows[i - 2][j - 2] + 1);
  }
  return rows[a.length][b.length];
}

function similar(actual: string, expected: string): boolean {
  if (actual.length < expected.length - 2 || actual.length > expected.length + 2) return false;
  return distance(actual, expected) <= (expected.length <= 6 ? 1 : 2);
}

export function isMauricioBuitrago(name: string): boolean {
  const parts = name.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().split(/[^a-z]+/).filter(Boolean);
  if (parts.length === 1) {
    const joined = parts[0];
    return [6, 7, 8, 9, 10].some(index => similar(joined.slice(0, index), fullName[0]) && similar(joined.slice(index), fullName[2]));
  }
  if (parts.length < 2 || parts.length > 4) return false;
  const patterns = [
    [fullName[0], fullName[2]],
    [fullName[0], fullName[1], fullName[2]],
    [fullName[0], fullName[2], fullName[3]],
    [...fullName],
  ];
  return patterns.some(pattern => parts.length === pattern.length && parts.every((part, i) => similar(part, pattern[i])));
}
