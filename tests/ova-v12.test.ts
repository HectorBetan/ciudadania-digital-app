import { describe, it, expect } from "vitest";
import { missionStatus } from "@/lib/ova/gameState";
import { emptyMission } from "@/lib/ova/progress";
import { challenges, emptyChallenges, parseChallenges, replayChallenge, SCORING_VERSION, MAX_TOTAL_POINTS } from "@/lib/ova/challenges";
import { solveChallenge } from "./fixtures/ova-challenges";
describe("V12 hub and optional-game compatibility",()=>{
  it("derives four mission states without using points to unlock the story",()=>{
    const p={missionId:"S01",missions:{S01:emptyMission()}};
    expect(missionStatus(p,"S01")).toBe("inProgress"); expect(missionStatus(p,"S02")).toBe("locked");
    p.missions.S01.completed=true; expect(missionStatus(p,"S01")).toBe("completed"); expect(missionStatus(p,"S02")).toBe("available");
  });
  it("preserves old points and pending traces and permits a bounded queue of twelve",()=>{
    const book=emptyChallenges(); book.pending=challenges.map(c=>({challengeId:c.id,events:solveChallenge(c.id),scoringVersion:SCORING_VERSION,seasonId:"inicio"}));
    expect(parseChallenges(book).pending).toHaveLength(12); expect(MAX_TOTAL_POINTS).toBe(1200);
    book.pending.push(book.pending[0]); expect(()=>parseChallenges(book)).toThrow();
  });
  it("mistakes are recoverable without reward or speed penalties",()=>{
    expect(replayChallenge("resonancia",[3]).score).toBe(0);
    expect(replayChallenge("resonancia",[3,...solveChallenge("resonancia")]).score).toBe(100);
    expect(replayChallenge("archivo",[1,3,5,...solveChallenge("archivo")]).score).toBe(100);
    expect(replayChallenge("trazado",[2]).board).toEqual([0]);
    expect(replayChallenge("trazado",[3,0,...solveChallenge("trazado")]).score).toBe(100);
    expect(replayChallenge("pasarelas",[0,6,1,6,4,6]).finished).toBe(false);
    expect(()=>replayChallenge("cerraduras",[48])).toThrow();
  });
});
