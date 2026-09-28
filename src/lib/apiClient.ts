import { AppError } from "./contracts";
export async function api<T>(url: string, data: unknown, idToken?: string): Promise<T> {
  let response: Response;
  try {
    response = await fetch(url, { method: "POST", headers: { "Content-Type": "application/json", ...(idToken ? { Authorization: `Bearer ${idToken}` } : {}) }, body: JSON.stringify(data), signal: AbortSignal.timeout(25000), credentials: "omit" });
  } catch { throw new AppError("connectivity", "No pudimos confirmar la recepción. Conserva esta página y reintenta con el mismo envío.", 503); }
  let result;
  try { result = await response.json(); }
  catch { throw new AppError("internal", "No pudimos leer la confirmación del servidor. Reintenta el mismo envío.", 502); }
  if (!result || typeof result !== "object") throw new AppError("internal", "La confirmación del servidor no es válida.", 502);
  if (!response.ok) throw new AppError(result.code ?? "internal", result.message ?? "No se pudo completar la operación.", response.status);
  return result as T;
}
