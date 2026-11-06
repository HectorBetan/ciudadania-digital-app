import { describe, expect, it, vi } from "vitest";
import { webcrypto } from "node:crypto";
import { completedSnapshot, grandFinalUnlocked, newGameSave, parseGameSave, patchMission, reconcileSave } from "@/lib/ova/gameState";
import { emptyMission, validateOvaProgress } from "@/lib/ova/progress";
import { privateStore, readDemo } from "@/lib/ova/localStore";
import { zipFiles } from "@/lib/ova/zip";
import { completedProgress } from "./fixtures/ova-v7";

describe("V7 exact local continuation and consolidated checkpoints", () => {
  it("migrates legacy demos without removing responses", () => {
    const old = patchMission(newGameSave().progress, "S01", { moment: 3, initialReason: "Mi decisión" });
    expect(parseGameSave(old).progress).toEqual(old);
    expect(() => parseGameSave({ ...newGameSave(), schema: 8 })).toThrow();
  });
  it("omits the unfinished mission and protects completed work", () => {
    const progress = patchMission(completedProgress(1), "S02", { moment: 4, activityIndex: 2 });
    expect(completedSnapshot(progress)).toEqual(completedProgress(1));
    expect(() => patchMission(progress, "S01", { creation: "replacement" })).toThrow();
    expect(validateOvaProgress(progress).missions.S02.activityIndex).toBe(2);
  });
  it("acknowledges a lost response without discarding newer local work or pending missions", () => {
    const p = completedProgress(2);
    const local = { ...newGameSave(), participantId: "learner", progress: patchMission(p, "S03", { moment: 2 }), pending: [1, 2].map(n => ({ operationId: String(n).repeat(32), revision: n - 1, missionId: `S0${n}`, progress: completedProgress(n) })) };
    const remote = completedProgress(1);
    remote.missions.S01 = Object.fromEntries(Object.entries(remote.missions.S01).reverse()) as typeof remote.missions.S01;
    const result = reconcileSave(local, { participantId: "learner", progress: remote, revision: 1 });
    expect(result.conflict).toBe(false); expect(result.save.pending).toHaveLength(1);
    expect(result.save.progress.missions.S03.moment).toBe(2);
    expect(parseGameSave(result.save)).toEqual(result.save);
  });
  it("detects differing completed responses and another participant", () => {
    const local = { ...newGameSave(), participantId: "learner", progress: completedProgress(1), revision: 1 };
    const altered = completedProgress(1); altered.missions.S01.creation = "Otra propuesta";
    expect(reconcileSave(local, { participantId: "learner", progress: altered, revision: 1 }).conflict).toBe(true);
    expect(reconcileSave(local, { participantId: "other", progress: local.progress, revision: 1 }).conflict).toBe(true);
  });
  it("unlocks the finale only with six completed missions and keeps the local presentation marker", () => {
    expect(grandFinalUnlocked(completedProgress(5))).toBe(false);
    expect(grandFinalUnlocked(completedProgress(6))).toBe(true);
    const reversed = completedProgress(6);
    reversed.missions = Object.fromEntries(Object.entries(reversed.missions).reverse());
    expect(grandFinalUnlocked(reversed)).toBe(true);
    const oldCompleted = { ...newGameSave(), progress: completedProgress(6) };
    expect(parseGameSave(oldCompleted).finaleSeen).toBeUndefined();
    expect(parseGameSave({ ...oldCompleted, finaleSeen: true }).finaleSeen).toBe(true);
    expect(grandFinalUnlocked(newGameSave().progress)).toBe(false);
  });
  it("rejects malformed queues and incomplete mechanics", () => {
    expect(() => parseGameSave({ ...newGameSave(), pending: [{ revision: 4, operationId: "a".repeat(32), missionId: "S01", progress: completedProgress(1) }] })).toThrow();
    const progress = completedProgress(6); progress.missions.S06.workshop!.allocations = { "0": 2 };
    expect(() => validateOvaProgress(progress)).toThrow();
  });
  it("encrypts large queues, randomizes IVs and clears private data", async () => {
    const memory = new Map<string, string>();
    const storage = { getItem: (key: string) => memory.get(key) ?? null, setItem: (key: string, value: string) => { memory.set(key, value); }, removeItem: (key: string) => { memory.delete(key); } };
    vi.stubGlobal("crypto", webcrypto); vi.stubGlobal("localStorage", storage); vi.stubGlobal("sessionStorage", storage);
    try {
      const secret = "ABCDEF0123456789ABCDEF01"; const store = await privateStore("ABCDEF01234567", secret);
      const save = { ...newGameSave(), progress: completedProgress(6), pending: [1, 2, 3, 4, 5, 6].map(n => ({ operationId: String(n).repeat(32), revision: n - 1, missionId: `S0${n}`, progress: completedProgress(n) })) };
      for (const checkpoint of save.pending) for (const m of Object.values(checkpoint.progress.missions)) { m.creation = "x".repeat(1200); m.initialReason = "y".repeat(1000); m.finalReason = "z".repeat(1000); }
      await store.write(save); const first = [...memory.values()][0];
      expect(first.length).toBeGreaterThan(100000); expect(first).not.toContain(secret); expect(first).not.toContain("initialReason");
      expect(await store.read()).toEqual(save); await store.write(save); expect([...memory.values()][0]).not.toBe(first);
      store.backup(); expect(memory.size).toBe(2); await store.clear(); expect(memory.size).toBe(0);
      storage.setItem("ova-demo-v2", JSON.stringify({ missionId: "S01", missions: { S01: emptyMission() } })); expect(readDemo().progress.missions.S01.moment).toBe(1);
    } finally { vi.unstubAllGlobals(); }
  });
  it("writes a real ZIP directory with known CRC and rejects traversal", () => {
    const zip = zipFiles([{ name: "S01/relato.html", data: new TextEncoder().encode("123456789") }]);
    const v = new DataView(zip.buffer as ArrayBuffer);
    expect(v.getUint32(0, true)).toBe(0x04034b50); expect(v.getUint32(14, true)).toBe(0xcbf43926);
    expect(v.getUint32(zip.length - 22, true)).toBe(0x06054b50); expect(v.getUint16(zip.length - 12, true)).toBe(1);
    expect(() => zipFiles([{ name: "../unsafe", data: new Uint8Array() }])).toThrow();
  });
});
