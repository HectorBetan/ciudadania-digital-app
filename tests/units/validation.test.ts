import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { createHash } from "node:crypto";
import postcss from "postcss";
import { initialProgress } from "@/modules/units/decisions/v1/lib/narrative";
import { validateDecisionProgress } from "@/modules/units/decisions/v1/lib/validation";
import { getUnit } from "@/lib/units/catalog";
import { unitCsv } from "@/lib/units/results";

describe("unit migration and progress boundaries", () => {
  it("preserves the audited media and pedagogical text of the integrated first unit", () => {
    const { assets } = getUnit("decisions").definition;
    expect(assets).toHaveLength(12);
    expect(Buffer.byteLength(JSON.stringify(getUnit("decisions").definition), "utf8")).toBeLessThan(750000);
    for (const asset of assets) {
      const bytes = readFileSync(`public${asset.path}`);
      expect(createHash("sha256").update(bytes).digest("hex")).toBe(asset.sha256);
    }
    const sourceTextHashes = {
      "story.ts": "de415a3ebc0f41995f6c9fae3f2bbb72a4808767a527f382161967dadaef406f",
      "audioScript.ts": "71279f62cc0cabfc298ef7979cbfc866aea698e04c7735102b368d1317589dce",
      "sessionThree.ts": "b52bfc33bb1701e68ad706d6b6dc64440c952037660aff2284313fd4f9ca59f9"
    };
    for (const [file, expected] of Object.entries(sourceTextHashes)) {
      const text = readFileSync(`src/modules/units/decisions/v1/data/${file}`, "utf8").replace(/\r\n/g, "\n");
      expect(createHash("sha256").update(text).digest("hex")).toBe(expected);
    }
  });
  it("scopes every migrated CSS rule to the educational experience", () => {
    const css = postcss.parse(readFileSync("src/modules/units/decisions/v1/experience.css", "utf8"));
    css.walkRules(rule => { if (rule.parent.type === "atrule" && /keyframes$/.test(rule.parent.name)) return; for (const selector of rule.selectors) expect(selector.startsWith(".didactic-experience")).toBe(true); });
    css.walkAtRules("page", rule => { expect(rule.params).toBe("decisions-v1"); });
    css.walkAtRules("keyframes", rule => { expect(rule.params).toBe("decisions-v1-reveal"); });
  });
  it("accepts a partial route and rejects identity, unknown choices and unbounded state", () => {
    expect(validateDecisionProgress(initialProgress)).toEqual(initialProgress);
    for (const value of [{ ...initialProgress, uid: "student" }, { ...initialProgress, firstDecision: "unknown" }, { ...initialProgress, screen: "teacher" }, { ...initialProgress, highestStep: 100 }, { ...initialProgress, supportRequests: ["invented"] }, { ...initialProgress, reflection: { ...initialProgress.reflection, email: "someone@example.test" } }]) expect(() => validateDecisionProgress(value)).toThrow();
  });
  it("requires the original reflective evidence before completing", () => {
    expect(() => validateDecisionProgress(initialProgress, true)).toThrow();
    expect(() => validateDecisionProgress({ ...initialProgress, screen: "done" })).toThrow();
  });
  it("exports descriptive evidence and version metadata with spreadsheet protection", () => {
    const session = { instId: "A", sid: "U", code: "A".repeat(14), unitId: "decisions", versionId: "decisions-v1", contentHash: "hash", label: "Intervención", isOpen: true, startedCount: 1, completedCount: 0, createdAt: "" };
    const csv = unitCsv(session, [{ participantId: "a".repeat(32), revision: 1, progress: { ...initialProgress, audioIdea: "=1+1" }, status: "in_progress", startedAt: "", updatedAt: "", completedAt: null, lastOperationId: null }]);
    expect(csv).toContain("decisions-v1"); expect(csv).toContain("'=1+1"); expect(csv).not.toContain("resumeSecret");
  });
});
