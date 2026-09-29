import "server-only";
import { adminAuth, adminDb } from "./firebaseAdmin";
import { AppError, documentId } from "@/lib/contracts";
import type { RoleGrant } from "@/lib/types";
import { validRoleGrant } from "@/lib/roles";
export { validRoleGrant } from "@/lib/roles";
export type Actor = { email: string; grant: RoleGrant };
function firebaseErrorCode(error: unknown): string {
  return typeof error === "object" && error !== null && "code" in error && typeof error.code === "string" ? error.code : "";
}
export async function authenticate(request: Request): Promise<Actor> {
  const bearer = request.headers.get("authorization");
  if (!bearer?.startsWith("Bearer ")) throw new AppError("authorization", "Inicia sesión con una cuenta autorizada.", 401);
  // Initialize Admin outside the token-validation catch. Server credential errors
  // are configuration failures (503), not evidence that the user's session is invalid.
  const auth = adminAuth();
  let email: string;
  try { const token = await auth.verifyIdToken(bearer.slice(7), true); if (!token.email || !token.email_verified) throw Error(); email = token.email.toLowerCase(); }
  catch (e) {
    if (e instanceof AppError && e.code === "configuration") throw e;
    const code = firebaseErrorCode(e);
    if (code === "app/invalid-credential" || code === "auth/insufficient-permission") {
      throw new AppError("configuration", "Firebase Admin no pudo validar sus credenciales del servidor.", 503);
    }
    throw new AppError("authorization", "La sesión administrativa no es válida. Vuelve a iniciar sesión.", 401);
  }
  const grant = (await adminDb().doc(`role_grants/${email}`).get()).data();
  if (!validRoleGrant(grant)) throw new AppError("authorization", "Tu cuenta no tiene permisos válidos.", 403);
  return { email, grant };
}
export function authorize(actor: Actor, inst: unknown, roles: RoleGrant["roles"] = ["teacher"]): string {
  const instId = documentId(inst);
  if (!validRoleGrant(actor.grant)) throw new AppError("authorization", "Tu cuenta no tiene permisos válidos.", 403);
  if (actor.grant.roles.includes("superadmin") || (actor.grant.institutionIds.includes(instId) && roles.some(r => actor.grant.roles.includes(r)))) return instId;
  throw new AppError("authorization", "No tienes acceso a esta institución.", 403);
}
