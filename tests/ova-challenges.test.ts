import { describe, expect, it } from "vitest";
import { challenges, challengeTotal, challengeUnlocked, emptyChallenges, parseChallenges, replayChallenge, SCORING_VERSION } from "@/lib/ova/challenges";
import { ovaMissions } from "@/lib/ova/catalog";
import { newGameSave, parseGameSave } from "@/lib/ova/gameState";
import { solveChallenge } from "./fixtures/ova-challenges";
describe("Optional V9 challenges", () => {
  it.each(challenges)("$id has a reachable 100-point finish without time or moral responses", c => {
    const events = solveChallenge(c.id); const result = replayChallenge(c.id, events);
    expect(result.finished).toBe(true); expect(result.score).toBe(100);
    expect(replayChallenge(c.id, events.slice(0, -1)).finished).toBe(false);
    expect(replayChallenge(c.id, events)).toEqual(result);
  });
  it("retains exactly six missions and 42 original moments; extras do not unlock lessons", () => {
    expect(ovaMissions).toHaveLength(6); expect(ovaMissions.flatMap(m => m.moments)).toHaveLength(42);
    expect(challenges).toHaveLength(12);
    for (const m of ovaMissions) expect(challenges.filter(c => c.missionId === m.id)).toHaveLength(2);
    expect(challengeUnlocked("S02", {})).toBe(false); expect(challengeUnlocked("S02", { S01: { completed: true } })).toBe(true);
  });
  it("rejects teleportation, incomplete and oversized evidence and unknown scoring versions", () => {
    expect(() => replayChallenge("galeria", [48])).toThrow(); expect(replayChallenge("galeria", []).score).toBe(0);
    expect(() => replayChallenge("galeria", Array(4097).fill(0))).toThrow();
    expect(() => parseChallenges({ ...emptyChallenges(), pending: [{ challengeId: "ecos", scoringVersion: "other", seasonId: "inicio", events: solveChallenge("ecos") }] })).toThrow();
  });
  it("migrates V7 without points and round-trips a partial optional game", () => {
    expect(parseGameSave(newGameSave()).challenges).toBeUndefined();
    const book = { ...emptyChallenges(), drafts: { galeria: { events: [1, 2], status: "playing" as const } } };
    expect(parseGameSave({ ...newGameSave(), challenges: book }).challenges).toEqual(book);
    expect(challengeTotal(book.best)).toBe(0);
    expect(SCORING_VERSION).toBe("guardian-stars-1");
  });
});
