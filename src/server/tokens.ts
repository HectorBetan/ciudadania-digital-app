import "server-only";
import { createHash, createHmac, timingSafeEqual } from "node:crypto";
import { AppError, canonical } from "@/lib/contracts";
export const digest = (data: unknown) => createHash("sha256").update(canonical(data)).digest("hex");
export type Admission = { scope: "survey" | "legacy" | "unit" | "research" | "ova"; instId: string; sid: string; version: string; participantId?: string; credentialVersion?: number; expires: number };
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
  let data: unknown;
  try { data = JSON.parse(Buffer.from(encoded, "base64url").toString()); } catch { throw new AppError("authorization", "Acceso inválido.", 401); }
  if (!data || typeof data !== "object") throw new AppError("authorization", "Acceso inválido.", 401);
  const admission = data as Partial<Admission>;
  if (admission.credentialVersion !== undefined && (scope !== "ova" || !Number.isSafeInteger(admission.credentialVersion) || admission.credentialVersion < 0)) throw new AppError("authorization", "Acceso inválido.", 401);
  const id = (value: unknown) => typeof value === "string" && /^[A-Za-z0-9_-]{1,120}$/.test(value);
  if (admission.scope !== scope || !id(admission.instId) || !id(admission.sid)
    || typeof admission.version !== "string" || admission.version.length < 1 || admission.version.length > 128
    || ((scope === "unit" || scope === "ova") && (typeof admission.participantId !== "string" || !/^[a-f0-9]{32}$/.test(admission.participantId)))
    || (scope !== "unit" && scope !== "ova" && admission.participantId !== undefined)) throw new AppError("authorization", "Acceso inválido.", 401);
  if (typeof admission.expires !== "number" || !Number.isFinite(admission.expires) || admission.expires <= Date.now()) throw new AppError("authorization", "El acceso venció. Vuelve a entrar; el borrador se conserva.", 401);
  return admission as Admission;
}
