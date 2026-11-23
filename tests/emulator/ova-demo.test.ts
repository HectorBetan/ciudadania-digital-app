import { beforeAll, afterAll, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { initializeTestEnvironment, assertFails, assertSucceeds, type RulesTestEnvironment } from "@firebase/rules-unit-testing";
import { doc, getDoc, getDocs, collection, writeBatch, setDoc, updateDoc } from "firebase/firestore";
let env: RulesTestEnvironment;
const sid = "12345678-1234-1234-1234-123456789012";
const op = "12345678-1234-1234-1234-123456789013";
const anon = (uid: string) => env.authenticatedContext(uid, { firebase: { sign_in_provider: "anonymous" } }).firestore();
const parent = { ownerUid: "demo-a", kind: "demo", schemaVersion: 1, revision: 1, lastOperation: op, updatedAt: new Date().toISOString() };
const record = { ownerUid: "demo-a", kind: "demo", schemaVersion: 1, revision: 1, sequence: 1, hash: "a".repeat(64), payload: "{}" };
beforeAll(async () => {
  if (process.env.FIRESTORE_EMULATOR_HOST !== "127.0.0.1:8080") throw new Error("Local emulator required");
  env = await initializeTestEnvironment({ projectId: "demo-ciudadania-phase2a", firestore: { host: "127.0.0.1", port: 8080, rules: readFileSync("firestore.rules", "utf8") } });
});
afterAll(async () => { await env?.cleanup(); });
it("accepts only an atomic parent/immutable record pair for its anonymous owner", async () => {
  const db = anon("demo-a");
  await assertFails(setDoc(doc(db, "ova_demo_sessions", sid), parent));
  const batch = writeBatch(db); batch.set(doc(db, "ova_demo_sessions", sid), parent); batch.set(doc(db, "ova_demo_sessions", sid, "records", op), record);
  await assertSucceeds(batch.commit());
  expect((await getDoc(doc(db, "ova_demo_sessions", sid))).data()?.revision).toBe(1);
  await assertFails(updateDoc(doc(db, "ova_demo_sessions", sid, "records", op), { payload: "changed" }));
  await assertFails(updateDoc(doc(db, "ova_demo_sessions", sid), { revision: 3 }));
});
it("blocks other owners, teachers, unauthenticated readers and global listings", async () => {
  for (const db of [anon("demo-b"), env.unauthenticatedContext().firestore(), env.authenticatedContext("teacher", { email: "teacher@example.test", email_verified: true }).firestore()]) {
    await assertFails(getDoc(doc(db, "ova_demo_sessions", sid)));
    await assertFails(getDoc(doc(db, "ova_demo_sessions", sid, "records", op)));
  }
  await assertFails(getDocs(collection(anon("demo-a"), "ova_demo_sessions")));
});
it("denies anonymous access to research, role grants and classroom records", async () => {
  const db = anon("demo-a");
  for (const path of ["institutions/A/research_sessions/one", "institutions/A/ova_sessions/one", "role_grants/teacher@example.test", "access_codes/ABC123"]) {
    await assertFails(getDoc(doc(db, path))); await assertFails(setDoc(doc(db, path), { ownerUid: "demo-a" }));
  }
});
it("rejects extra fields, oversized payloads, ownership changes and orphan records", async () => {
  const db = anon("demo-a"); const next = "12345678-1234-1234-1234-123456789014";
  await assertFails(setDoc(doc(db, "ova_demo_sessions", sid, "records", next), { ...record, revision: 2 }));
  for (const mutation of [{ ...record, revision: 2, secret: "not-allowed" }, { ...record, revision: 2, payload: "a".repeat(240001) }, { ...record, revision: 2, ownerUid: "demo-b" }]) {
    const batch = writeBatch(db); batch.set(doc(db, "ova_demo_sessions", sid), { ...parent, revision: 2, lastOperation: next }); batch.set(doc(db, "ova_demo_sessions", sid, "records", next), mutation);
    await assertFails(batch.commit());
  }
});
