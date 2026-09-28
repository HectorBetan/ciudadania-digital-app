import "server-only";
import { createHash, createHmac, timingSafeEqual } from "node:crypto";
import { AppError, canonical } from "@/lib/contracts";
export const digest = (data: unknown) => createHash("sha256").update(canonical(data)).digest("hex");
export type Admission = { scope: "survey" | "legacy"; instId: string; sid: string; version: string; expires: number };
function secret() {
  const value = process.env.PARTICIPATION_SECRET;
  if (!value || value.length < 32) throw new AppError("configuration", "Falta configurar la admisión segura del servidor.", 503);
  return value;
}
export function signAdmission(data: Omit<Admission, "expires">) {
  const encoded = Buffer.from(JSON.stringify({ ...data, expires: Date.now() + 24 * 60 * 60 * 1000 })).toString("base64url");
  return `${encoded}.${createHmac("sha256", secret()).update(encoded).digest("base64url")}`;
}
export function verifyAdmission(token: unknown, scope: Admission["scope"]): Admission {
  if (typeof token !== "string" || token.length > 2048) throw new AppError("authorization", "Vuelve a entrar con el acceso de la sesión.", 401);
  if (token.split(".").length !== 2) throw new AppError("authorization", "Acceso inválido.", 401);
  const [encoded, signature] = token.split(".");
  if (!/^[A-Za-z0-9_-]+$/.test(encoded) || !/^[A-Za-z0-9_-]+$/.test(signature)) throw new AppError("authorization", "Acceso inválido.", 401);
  const expected = createHmac("sha256", secret()).update(encoded).digest("base64url");
  if (!signature || signature.length !== expected.length || !timingSafeEqual(Buffer.from(signature), Buffer.from(expected))) throw new AppError("authorization", "Acceso inválido.", 401);
  let data: Admission;
  try { data = JSON.parse(Buffer.from(encoded, "base64url").toString()); } catch { throw new AppError("authorization", "Acceso inválido.", 401); }
  if (data.scope !== scope || !Number.isFinite(data.expires) || data.expires < Date.now()) throw new AppError("authorization", "El acceso venció. Vuelve a entrar; el borrador se conserva.", 401);
  return data;
}
