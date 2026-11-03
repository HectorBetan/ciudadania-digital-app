import { describe, expect, it } from "vitest";
import { journalHtml, journalSections } from "../src/lib/ova/journal";
import { completedProgress } from "./fixtures/ova-v7";

describe("private mission journal", () => {
  it("escapes student content, preserves multiline answers and includes no scripts or credentials", () => {
    const entry = completedProgress(1).missions.S01;
    entry.creation = '<img src=x onerror="alert(1)">\nOtra línea & mi propuesta';
    const html = journalHtml("S01", entry);
    expect(html).toContain('&lt;img src=x onerror=&quot;alert(1)&quot;&gt;\nOtra línea &amp; mi propuesta');
    expect(html).not.toMatch(/<script|<img|firebase|participantId|recoveryCode/);
    expect(journalSections("S01", entry)[3].lines).toEqual([entry.creation]);
  });
  it("exports all six routes and their actual answers, including workshop links and allocations", () => {
    const progress = completedProgress(6);
    for (const [id, entry] of Object.entries(progress.missions)) {
      const lines = journalSections(id, entry).flatMap(s => s.lines).join("\n");
      for (const answer of [...entry.routeAnswers, ...entry.miniGame, entry.exit, entry.workshop!.reason]) expect(lines).toContain(answer);
    }
    expect(journalHtml("S06", progress.missions.S06)).toContain("3 fichas");
    expect(journalSections("S02", progress.missions.S02)[1].lines.length).toBe(6);
  });
});
