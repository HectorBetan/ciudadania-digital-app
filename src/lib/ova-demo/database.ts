import Dexie, { type Table } from "dexie";
import { newGameSave, parseGameSave, type GameSave } from "../ova/gameState";
import { demoName, DEMO_PROFILE_KEY } from "../ova/preferences";
import type { DemoSaveStore } from "../ova/runtime";
import { MAURICIO_VISIT_KEY, readVisitMemory, type VisitMemory } from "../ova/mauricioVisit";

export const DEMO_SCHEMA = 1;
export interface LocalSession {
  id: string; kind: "demo"; version: 1; appVersion: string; contentVersion: string;
  createdAt: string; updatedAt: string; name: string; save: GameSave;
  localRevision: number; remoteRevision: number; ownerUid?: string; archived: boolean;
  profileRevision?: number; visit?: VisitMemory;
}
export interface FrozenOperation {
  id: string; sessionId: string; sequence: number; expectedRevision: number; hash: string; payload: string;
}
export interface QueueEntry {
  sessionId: string; dirty: boolean; operation?: FrozenOperation;
  state: "pending" | "sending" | "confirmed" | "retry_wait" | "blocked_auth" | "blocked_rules" | "conflict";
  attempts: number; retryAt: number;
}
interface Meta { key: string; value: unknown }
export class DemoDatabase extends Dexie {
  sessions!: Table<LocalSession, string>;
  outbox!: Table<QueueEntry, string>;
  meta!: Table<Meta, string>;
  conflicts!: Table<{ id: string; sessionId: string; savedAt: string; save: GameSave }, string>;
  constructor(name = "guardianes-demo") {
    super(name);
    this.version(1).stores({ sessions: "id, updatedAt", outbox: "sessionId", meta: "key", conflicts: "id, sessionId" });
  }
}
export const newSession = (save = newGameSave(), name = ""): LocalSession => ({
  id: crypto.randomUUID(), kind: "demo", version: DEMO_SCHEMA, appVersion: "1.19.2", contentVersion: "ova-v7",
  createdAt: new Date().toISOString(), updatedAt: new Date().toISOString(), name: demoName(name), save: parseGameSave(save),
  localRevision: 0, remoteRevision: 0, archived: false,
});
const pending = (sessionId: string): QueueEntry => ({ sessionId, dirty: true, state: "pending", attempts: 0, retryAt: 0 });
const sequenceOf = (session: LocalSession) => session.localRevision + (session.profileRevision ?? 0);
const nameKey = (name: string) => demoName(name).normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLocaleLowerCase("es");
export async function sha256(value: string) {
  const bytes = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(value));
  return Array.from(new Uint8Array(bytes), n => n.toString(16).padStart(2, "0")).join("");
}
/** Classroom identities and queue metadata never enter an independent snapshot. */
export function educationalSave(save: GameSave): GameSave {
  const parsed = parseGameSave(save);
  const { participantId: _participant, ...clean } = parsed;
  return { ...clean, revision: 0, pending: [], ...(clean.challenges ? { challenges: { ...clean.challenges, publicAlias: undefined, pending: [], confirmed: {} } } : {}) };
}

export class DurableDemoStore implements DemoSaveStore {
  readonly archivesOnReset = true;
  private loaded?: Promise<LocalSession>;
  private current?: LocalSession;
  constructor(readonly db = new DemoDatabase()) {}
  private async initialize() {
    const active = await this.db.meta.get("active");
    if (typeof active?.value === "string") {
      const existing = await this.db.sessions.get(active.value);
      if (!existing) throw new Error("No se encontró la partida activa; sus respaldos se conservan.");
      parseGameSave(existing.save); this.current = existing; return existing;
    }
    // Preserve source bytes. A malformed legacy save is never replaced by a blank save.
    const sources: Record<string, string> = {};
    for (const key of ["ova-demo-v7", "ova-demo-v2"]) { const value = localStorage.getItem(key); if (value !== null) sources[key] = value; }
    const v1 = sessionStorage.getItem("ova-demo-v1"); if (v1 !== null) sources["ova-demo-v1"] = v1;
    const raw = sources["ova-demo-v7"] ?? sources["ova-demo-v2"] ?? sources["ova-demo-v1"];
    const session = newSession(raw ? parseGameSave(JSON.parse(raw)) : newGameSave(), localStorage.getItem(DEMO_PROFILE_KEY) ?? "");
    await this.db.transaction("rw", this.db.sessions, this.db.outbox, this.db.meta, async () => {
      const concurrent = await this.db.meta.get("active");
      if (concurrent) { this.current = await this.db.sessions.get(String(concurrent.value)); return; }
      await this.db.sessions.add(session);
      await this.db.meta.bulkPut([{ key: "active", value: session.id }, { key: "migration-v1", value: { sources, at: new Date().toISOString() } }]);
      if (raw) await this.db.outbox.add(pending(session.id));
      this.current = session;
    });
    if (!this.current) throw new Error("No pudimos abrir la partida.");
    return this.current;
  }
  private ready() { return this.loaded ??= this.initialize().catch(error => { this.loaded = undefined; throw error; }); }
  async read() { await this.ready(); return this.current!.save; }
  async readName() { await this.ready(); return this.current!.name; }
  async writeName(value: string) {
    await this.ready(); const name = demoName(value);
    await this.db.transaction("rw", this.db.meta, this.db.sessions, this.db.outbox, async () => {
      if ((await this.db.meta.get("active"))?.value !== this.current!.id) throw new Error("Otra pestaña inició una aventura. Recarga para continuar.");
      const stored = (await this.db.sessions.get(this.current!.id))!;
      if (stored.name === name) return;
      await this.db.sessions.update(stored.id, { name, profileRevision: (stored.profileRevision ?? 0) + 1, updatedAt: new Date().toISOString() });
      const queue = await this.db.outbox.get(stored.id) ?? pending(stored.id);
      await this.db.outbox.put({ ...queue, dirty: true });
    });
    this.current!.name = name;
  }
  async clearName() { await this.writeName(""); }
  async selectName(name: string) {
    await this.ready();
    if (this.current!.name && nameKey(this.current!.name) !== nameKey(name)) {
      const selected = await this.db.transaction("rw", this.db.sessions, this.db.meta, async () => {
        if ((await this.db.meta.get("active"))?.value !== this.current!.id) throw new Error("Otra ventana cambió de aventura. Recarga para continuar.");
        const previous = (await this.db.sessions.toArray()).filter(s => !s.archived && nameKey(s.name) === nameKey(name)).sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))[0];
        const selected = previous ?? newSession(undefined, name);
        if (!previous) await this.db.sessions.add(selected);
        await this.db.meta.put({ key: "active", value: selected.id });
        return selected;
      });
      this.current = selected;
    }
    await this.writeName(name);
    // A newly selected named session also needs an initial cloud snapshot.
    if (!(await this.db.outbox.get(this.current!.id))) await this.db.outbox.put(pending(this.current!.id));
    return this.current!.save;
  }
  async readVisit() {
    await this.ready(); const saved = readVisitMemory((await this.snapshot()).visit);
    if (saved || await this.db.meta.get("visit-migrated-v1")) return saved;
    let legacy: VisitMemory | null = null;
    try { legacy = readVisitMemory(JSON.parse(localStorage.getItem(MAURICIO_VISIT_KEY) ?? "null")); } catch { /* Preserve malformed source bytes. */ }
    if (legacy) await this.writeVisit(legacy);
    await this.db.meta.put({ key: "visit-migrated-v1", value: true });
    return legacy;
  }
  async writeVisit(value: VisitMemory) {
    await this.ready(); const visit = readVisitMemory(value);
    if (!visit) throw new Error("No se pudo guardar la etapa de la visita.");
    await this.db.transaction("rw", this.db.sessions, this.db.outbox, this.db.meta, async () => {
      const session = await this.db.sessions.get(this.current!.id);
      if (!session || (await this.db.meta.get("active"))?.value !== session.id) throw new Error("La aventura cambió en otra ventana.");
      await this.db.sessions.update(session.id, { visit, profileRevision: (session.profileRevision ?? 0) + 1, updatedAt: new Date().toISOString() });
      const queue = await this.db.outbox.get(session.id) ?? pending(session.id);
      await this.db.outbox.put({ ...queue, dirty: true });
    });
  }
  async importBackup(raw: unknown) {
    if (!raw || typeof raw !== "object") throw new Error("El respaldo no es válido.");
    const data = raw as { source?: string; schemaVersion?: number; displayName?: string; save?: unknown; visit?: unknown };
    if (!["guardianes-demo", "guardianes-digitales"].includes(data.source ?? "") || data.schemaVersion !== 1 || !data.save || !demoName(data.displayName ?? "")) throw new Error("Selecciona un respaldo JSON de Guardianes Digitales.");
    const session = newSession(educationalSave(parseGameSave(data.save)), data.displayName);
    const visit = readVisitMemory(data.visit); if (visit) session.visit = visit;
    await this.ready();
    await this.db.transaction("rw", this.db.sessions, this.db.outbox, this.db.meta, async () => {
      if ((await this.db.meta.get("active"))?.value !== this.current!.id) throw new Error("Otra ventana cambió de aventura. Recarga antes de importar.");
      await this.db.sessions.update(this.current!.id, { archived: true });
      await this.db.sessions.add(session); await this.db.outbox.put(pending(session.id));
      await this.db.meta.put({ key: "active", value: session.id });
    });
    this.current = session; this.loaded = Promise.resolve(session);
  }
  async restoreCloud(payload: string, revision: number, uid: string) {
    await this.ready(); const session = await this.snapshot();
    const parsed = JSON.parse(payload) as { ovaProfile?: { name?: string; visit?: unknown } };
    const save = parseGameSave(parsed); const visit = readVisitMemory(parsed.ovaProfile?.visit);
    const restored = { ...session, save, name: demoName(parsed.ovaProfile?.name ?? session.name), ...(visit ? { visit } : {}), ownerUid: uid, remoteRevision: revision, localRevision: session.localRevision + 1 };
    await this.db.transaction("rw", this.db.sessions, this.db.outbox, this.db.meta, this.db.conflicts, async () => {
      const queue = await this.db.outbox.get(session.id);
      const latest = await this.db.sessions.get(session.id);
      if (!latest || (await this.db.meta.get("active"))?.value !== session.id || sequenceOf(latest) !== sequenceOf(session) || queue?.dirty || queue?.operation || session.ownerUid !== uid || revision < session.remoteRevision) throw new Error("Hay cambios pendientes o una identidad diferente. Conserva el respaldo y sincroniza antes de recuperar.");
      await this.db.conflicts.add({ id: crypto.randomUUID(), sessionId: session.id, savedAt: new Date().toISOString(), save: session.save });
      await this.db.sessions.put(restored); await this.db.outbox.put({ ...pending(session.id), dirty: false, state: "confirmed" });
    });
    this.current = restored;
  }
  async write(raw: GameSave) {
    await this.ready(); const save = parseGameSave(raw); const previous = this.current!;
    const next = await this.db.transaction("rw", this.db.sessions, this.db.outbox, this.db.meta, this.db.conflicts, async () => {
      const active = await this.db.meta.get("active"); const stored = await this.db.sessions.get(previous.id);
      if (!stored || stored.archived || active?.value !== previous.id || stored.localRevision !== previous.localRevision) {
        await this.db.conflicts.add({ id: crypto.randomUUID(), sessionId: previous.id, savedAt: new Date().toISOString(), save });
        return null;
      }
      const value = { ...stored, save, localRevision: stored.localRevision + 1, updatedAt: new Date().toISOString() };
      const queue = await this.db.outbox.get(value.id) ?? pending(value.id);
      await this.db.sessions.put(value);
      // The durable dirty marker coalesces typing; a frozen in-flight operation stays immutable.
      await this.db.outbox.put({ ...queue, dirty: true });
      return value;
    });
    if (!next) throw new Error("Otra pestaña cambió esta aventura. Conservamos tu copia. Exporta tu avance y recarga para continuar.");
    this.current = next;
  }
  async clear() {
    await this.ready(); const previous = this.current!; const fresh = newSession();
    await this.db.transaction("rw", this.db.sessions, this.db.meta, async () => {
      if ((await this.db.meta.get("active"))?.value !== previous.id) throw new Error("Otra pestaña inició una aventura. Recarga antes de continuar.");
      await this.db.sessions.update(previous.id, { archived: true });
      await this.db.sessions.add(fresh); await this.db.meta.put({ key: "active", value: fresh.id });
    });
    this.current = fresh; this.loaded = Promise.resolve(fresh);
  }
  async snapshot() { await this.ready(); return (await this.db.sessions.get(this.current!.id))!; }
}

/** Freeze a consistent snapshot outside the IndexedDB transaction (crypto is asynchronous). */
export async function freezeNext(db: DemoDatabase, sessionId: string): Promise<FrozenOperation | null> {
  const existing = await db.outbox.get(sessionId);
  if (existing?.operation) return existing.operation;
  const session = await db.sessions.get(sessionId);
  if (!existing?.dirty || !session) return null;
  const payload = JSON.stringify({ ...educationalSave(session.save), ovaProfile: { version: 1, name: session.name, ...(session.visit ? { visit: session.visit } : {}) } });
  if (new TextEncoder().encode(payload).byteLength > 240_000) throw new Error("La partida supera el límite de sincronización; conserva la exportación local.");
  const operation: FrozenOperation = { id: crypto.randomUUID(), sessionId, sequence: sequenceOf(session), expectedRevision: session.remoteRevision, payload, hash: await sha256(payload) };
  return db.transaction("rw", db.sessions, db.outbox, async () => {
    const current = await db.sessions.get(sessionId); const queue = await db.outbox.get(sessionId);
    if (queue?.operation) return queue.operation;
    if (!queue?.dirty || !current || sequenceOf(current) !== sequenceOf(session)) return null;
    await db.outbox.put({ ...queue, operation }); return operation;
  });
}
export async function acknowledge(db: DemoDatabase, operation: FrozenOperation, receipt: { id: string; hash: string; revision: number }) {
  if (receipt.id !== operation.id || receipt.hash !== operation.hash || receipt.revision !== operation.expectedRevision + 1) throw new Error("Acuse remoto incompatible.");
  await db.transaction("rw", db.sessions, db.outbox, async () => {
    const session = await db.sessions.get(operation.sessionId); const queue = await db.outbox.get(operation.sessionId);
    if (!session || queue?.operation?.id !== operation.id) return;
    await db.sessions.update(session.id, { remoteRevision: receipt.revision });
    await db.outbox.put({ ...pending(session.id), dirty: sequenceOf(session) > operation.sequence, state: sequenceOf(session) > operation.sequence ? "pending" : "confirmed" });
  });
}
