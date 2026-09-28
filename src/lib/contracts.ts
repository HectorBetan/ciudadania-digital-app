export class AppError extends Error {
  constructor(public code: string, message: string, public status = 400) { super(message); }
}
export function record(value: unknown): Record<string, unknown> {
  if (!value || typeof value !== "object" || Array.isArray(value)) throw new AppError("validation", "Formato de datos inválido.");
  return value as Record<string, unknown>;
}
export function keys(value: Record<string, unknown>, allowed: readonly string[]) {
  if (Object.keys(value).some(k => !allowed.includes(k))) throw new AppError("validation", "La respuesta contiene campos no permitidos.");
}
export function textValue(value: unknown, max = 4000, min = 0): string {
  if (typeof value !== "string" || value.length > max || value.length < min) throw new AppError("validation", "Revisa la longitud y el formato de los campos.");
  return value;
}
export function documentId(value: unknown): string {
  const id = textValue(value, 120, 1);
  if (!/^[a-zA-Z0-9_-]+$/.test(id)) throw new AppError("validation", "Identificador inválido.");
  return id;
}
/** Explicitly remove absent object properties; never silently drop array positions. */
export function withoutUndefined<T>(value: T): T {
  if (Array.isArray(value)) {
    if (value.some(v => v === undefined)) throw new AppError("validation", "Una lista contiene un valor ausente.");
    return value.map(withoutUndefined) as T;
  }
  if (value && typeof value === "object" && Object.getPrototypeOf(value) === Object.prototype) {
    return Object.fromEntries(Object.entries(value).filter(([,v]) => v !== undefined).map(([k,v]) => [k, withoutUndefined(v)])) as T;
  }
  return value;
}
export function canonical(value: unknown): string {
  const sorted = (v: unknown): unknown => Array.isArray(v) ? v.map(sorted) : v && typeof v === "object"
    ? Object.fromEntries(Object.entries(v).sort(([a],[b]) => a < b ? -1 : a > b ? 1 : 0).map(([k,x]) => [k,sorted(x)])) : v;
  return JSON.stringify(sorted(value));
}
