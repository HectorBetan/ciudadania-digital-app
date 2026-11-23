import { acknowledge, freezeNext, type DemoDatabase } from "./database";
import type { DemoCloud } from "./cloud";

export function retryDelay(attempt: number, random = Math.random) { return Math.min(300_000, 2000 * 2 ** Math.min(attempt, 7)) * (0.8 + random() * 0.4); }
export function classifySyncError(error: unknown) {
  const code = String((error as { code?: string })?.code ?? "");
  return code === "demo/conflict" ? "conflict" : code.includes("permission-denied") ? "blocked_rules" : code.startsWith("auth/") || code.includes("unauthenticated") ? "blocked_auth" : "retry_wait";
}
async function withTimeout<T>(operation: Promise<T>): Promise<T> {
  let timeout: ReturnType<typeof setTimeout> | undefined;
  try { return await Promise.race([operation, new Promise<never>((_, reject) => { timeout = setTimeout(() => reject(new Error("Tiempo de conexión agotado.")), 20_000); })]); }
  finally { clearTimeout(timeout); }
}
/** A lease coordinates tabs; immutable operations and server revisions also protect expired leases. */
export async function syncDemo(db: DemoDatabase, cloud: DemoCloud, notify: (message: string) => void = () => {}) {
  const owner = crypto.randomUUID();
  const locked = await db.transaction("rw", db.meta, async () => {
    const lock = (await db.meta.get("sync-lease"))?.value as { owner: string; until: number } | undefined;
    if (lock && lock.until > Date.now()) return false;
    await db.meta.put({ key: "sync-lease", value: { owner, until: Date.now() + 90_000 } }); return true;
  });
  if (!locked) return;
  try {
    const queues = await db.outbox.toArray();
    for (const queue of queues) {
      if ((!queue.dirty && !queue.operation) || queue.state === "conflict" || queue.retryAt > Date.now()) continue;
      const renewed = await db.transaction("rw", db.meta, async () => {
        const lease = (await db.meta.get("sync-lease"))?.value as { owner?: string } | undefined;
        if (lease?.owner !== owner) return false;
        await db.meta.put({ key: "sync-lease", value: { owner, until: Date.now() + 90_000 } }); return true;
      });
      if (!renewed) break;
      try {
        notify("Sincronizando copia de la aventura…");
        const uid = await withTimeout(cloud.identity());
        await db.transaction("rw", db.sessions, async () => {
          const session = await db.sessions.get(queue.sessionId);
          if (!session || (session.ownerUid && session.ownerUid !== uid)) throw Object.assign(new Error("La identidad anterior no está disponible; conservamos la copia local."), { code: "demo/conflict" });
          if (!session.ownerUid) await db.sessions.update(session.id, { ownerUid: uid });
        });
        const operation = await freezeNext(db, queue.sessionId);
        if (!operation) continue;
        await db.outbox.update(queue.sessionId, { state: "sending" });
        const receipt = await withTimeout(cloud.send(operation, uid));
        await acknowledge(db, operation, receipt);
        const pending = await db.outbox.get(queue.sessionId);
        notify(pending?.dirty ? "Guardado local. Hay cambios nuevos por sincronizar." : "Copia sincronizada. El avance sigue guardado en este equipo.");
      } catch (error) {
        const state = classifySyncError(error);
        await db.outbox.update(queue.sessionId, { state, attempts: queue.attempts + 1, retryAt: Date.now() + retryDelay(queue.attempts) });
        notify(state === "conflict" ? "Conservamos la copia local: hay un conflicto de identidad o revisión." : state === "blocked_rules" || state === "blocked_auth" ? "Guardado local. La sincronización necesita revisar su configuración." : "Guardado local. La copia se sincronizará cuando el servicio esté disponible.");
      }
    }
  } finally {
    await db.transaction("rw", db.meta, async () => { if (((await db.meta.get("sync-lease"))?.value as { owner?: string })?.owner === owner) await db.meta.delete("sync-lease"); });
  }
}
