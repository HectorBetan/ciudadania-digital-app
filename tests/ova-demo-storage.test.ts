import "fake-indexeddb/auto";
import { beforeEach, afterEach, expect, it, vi } from "vitest";
import { DemoDatabase, DurableDemoStore, freezeNext, acknowledge, sha256 } from "@/lib/ova-demo/database";
import { syncDemo } from "@/lib/ova-demo/sync";
import { newGameSave } from "@/lib/ova/gameState";
import { DEMO_PROFILE_KEY } from "@/lib/ova/preferences";

let db: DemoDatabase;
function memoryStorage() { const data = new Map<string, string>(); return { getItem: (k: string) => data.get(k) ?? null, setItem: (k: string, v: string) => data.set(k, v), removeItem: (k: string) => data.delete(k) }; }
beforeEach(() => { vi.stubGlobal("localStorage", memoryStorage()); vi.stubGlobal("sessionStorage", memoryStorage()); db = new DemoDatabase(`demo-test-${crypto.randomUUID()}`); });
afterEach(async () => { await db.delete(); vi.unstubAllGlobals(); });
it("migrates once, preserves original bytes/name, and retains archived pending games on reset", async () => {
  const original = JSON.stringify(newGameSave()); localStorage.setItem("ova-demo-v7", original); localStorage.setItem(DEMO_PROFILE_KEY, "Luna");
  const store = new DurableDemoStore(db); await store.read(); expect(await store.readName()).toBe("Luna"); const id = (await store.snapshot()).id;
  await store.writeName("  Luna   QA  "); await store.write(newGameSave()); await store.clear();
  expect(localStorage.getItem("ova-demo-v7")).toBe(original);
  expect((await db.sessions.get(id))?.archived).toBe(true);
  expect((await db.sessions.get(id))?.name).toBe("Luna QA");
  expect((await db.outbox.get(id))?.dirty).toBe(true);
  expect((await store.snapshot()).id).not.toBe(id);
  expect((await new DurableDemoStore(db).snapshot()).id).toBe((await store.snapshot()).id);
});
it("does not replace an unreadable legacy save", async () => {
  localStorage.setItem("ova-demo-v7", "{broken");
  await expect(new DurableDemoStore(db).read()).rejects.toThrow();
  expect(await db.sessions.count()).toBe(0); expect(localStorage.getItem("ova-demo-v7")).toBe("{broken");
});
it("atomically retains pending work, freezes immutable payloads and acknowledges only the matching operation", async () => {
  const store = new DurableDemoStore(db); await store.read(); await store.write(newGameSave());
  const id = (await store.snapshot()).id; const op = (await freezeNext(db, id))!;
  await store.write({ ...newGameSave(), progress: { missionId: "S01", missions: {}, playMode: "group" } });
  expect(await freezeNext(db, id)).toEqual(op); expect(await sha256(op.payload)).toBe(op.hash);
  await expect(acknowledge(db, op, { id: op.id, hash: "wrong", revision: 1 })).rejects.toThrow();
  await acknowledge(db, op, { id: op.id, hash: op.hash, revision: 1 });
  expect((await db.outbox.get(id))?.dirty).toBe(true);
  const next = (await freezeNext(db, id))!; expect(next.expectedRevision).toBe(1); expect(next.id).not.toBe(op.id);
  expect(JSON.parse(next.payload).progress.playMode).toBe("group");
});
it("rejects stale tab writes and preserves the conflicting snapshot", async () => {
  const first = new DurableDemoStore(db); const second = new DurableDemoStore(db);
  await first.read(); await second.read(); await first.write(newGameSave());
  await expect(second.write(newGameSave())).rejects.toThrow("Otra pestaña");
  expect(await db.conflicts.count()).toBe(1); expect((await first.snapshot()).localRevision).toBe(1);
});
it("rolls back the session when the outbox transaction fails", async () => {
  const store = new DurableDemoStore(db); await store.read();
  const hook = () => { throw new Error("QuotaExceededError"); }; db.outbox.hook("creating", hook);
  await expect(store.write(newGameSave())).rejects.toThrow();
  expect((await store.snapshot()).localRevision).toBe(0); expect(await db.outbox.count()).toBe(0);
  db.outbox.hook("creating").unsubscribe(hook);
});
it("retries the same operation after a lost acknowledgement and never rebinds an owned session", async () => {
  const store = new DurableDemoStore(db); await store.read(); await store.write(newGameSave()); const id = (await store.snapshot()).id;
  const ids: string[] = []; let lost = true;
  const cloud = { identity: async () => "uid-a", send: async (op: NonNullable<Awaited<ReturnType<typeof freezeNext>>>) => { ids.push(op.id); if (lost) { lost = false; throw new Error("connection"); } return { id: op.id, hash: op.hash, revision: op.expectedRevision + 1 }; } };
  await syncDemo(db, cloud); expect((await db.outbox.get(id))?.state).toBe("retry_wait");
  await db.outbox.update(id, { retryAt: 0 }); await syncDemo(db, cloud);
  expect(ids[0]).toBe(ids[1]); expect((await db.outbox.get(id))?.state).toBe("confirmed");
  await store.write(newGameSave()); await syncDemo(db, { ...cloud, identity: async () => "uid-b" });
  expect((await db.outbox.get(id))?.state).toBe("conflict"); expect((await store.snapshot()).ownerUid).toBe("uid-a");
});
it("queues a name-only entry, separates named adventures, and returns to the right saved response", async () => {
  const store = new DurableDemoStore(db);
  await store.selectName("Luna"); const first = await store.snapshot();
  const initial = (await freezeNext(db, first.id))!;
  expect(JSON.parse(initial.payload).ovaProfile.name).toBe("Luna");
  await store.write({ ...newGameSave(), progress: { ...newGameSave().progress, playMode: "group" } });
  await store.selectName("Sol"); expect((await store.snapshot()).id).not.toBe(first.id);
  expect((await store.read()).progress.playMode).not.toBe("group");
  await store.selectName("  luna  "); expect((await store.snapshot()).id).toBe(first.id);
  expect((await store.read()).progress.playMode).toBe("group");
});
it("syncs the teacher visit separately from game progress and retains a new visit while acknowledging an older snapshot", async () => {
  const store = new DurableDemoStore(db); await store.selectName("Mauricio Buitrago");
  const before = await store.snapshot(); const op = (await freezeNext(db, before.id))!;
  await store.writeVisit({ version: 2, stop: "map", mode: "paused" });
  expect((await store.snapshot()).save).toEqual(before.save);
  expect((await store.snapshot()).localRevision).toBe(before.localRevision);
  await acknowledge(db, op, { id: op.id, hash: op.hash, revision: 1 });
  expect((await db.outbox.get(before.id))?.dirty).toBe(true);
  const next = (await freezeNext(db, before.id))!;
  expect(JSON.parse(next.payload).ovaProfile.visit.stop).toBe("map");
});
it("imports a portable backup without the old identity and refuses remote recovery over pending work", async () => {
  const store = new DurableDemoStore(db); await store.selectName("Luna");
  const old = (await store.snapshot()).id;
  await store.importBackup({ source: "guardianes-digitales", schemaVersion: 1, displayName: "Mauricio Buitrago", save: newGameSave(), visit: { version: 2, stop: "map", mode: "paused" } });
  const imported = await store.snapshot(); expect(imported.id).not.toBe(old); expect(imported.ownerUid).toBeUndefined();
  expect((await db.sessions.get(old))?.archived).toBe(true);
  expect((await store.readVisit())?.stop).toBe("map");
  await expect(store.restoreCloud(JSON.stringify(newGameSave()), 1, "another-identity")).rejects.toThrow();
  expect((await db.outbox.get(imported.id))?.dirty).toBe(true);
});
