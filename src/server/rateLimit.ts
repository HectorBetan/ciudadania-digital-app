import "server-only";
import { createHash } from "node:crypto";
import { AppError } from "@/lib/contracts";

// Process-local protection, scoped to access codes/sessions or a random unit attempt.
// No IP address, account identity, or identifier shared between activities is used.
// A shared deployment limiter is still needed for protection across server instances.
const buckets = new Map<string, { until: number; count: number }>();
export function limitAdmission(scope: string, key: unknown, limit = 120, now = Date.now()) {
  const id = createHash("sha256").update(`${scope}:${String(key).slice(0,256)}`).digest("hex");
  for (const [k, value] of buckets) if (value.until <= now) buckets.delete(k);
  if (buckets.size >= 5000 && !buckets.has(id)) throw new AppError("rate_limit", "Hay demasiadas solicitudes. Espera un minuto y reintenta.", 429);
  const entry = buckets.get(id) ?? { until: now + 60000, count: 0 };
  if (entry.count >= limit) throw new AppError("rate_limit", "Hay demasiados intentos para este acceso. Espera un minuto y reintenta.", 429);
  entry.count++; buckets.set(id, entry);
}
