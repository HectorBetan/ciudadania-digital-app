import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { installedMedia } from "@/lib/ova/assets";
import { ovaMissions } from "@/lib/ova/catalog";
import { playableText } from "@/lib/ova/canon";
import { outcomeScene } from "@/lib/ova/presentation";
import legacy from "@/lib/ova/legacy-v5.json";

describe("supplied Guardianes packages", () => {
  it("keeps every installed file byte-identical to the package", () => {
    for (const item of Object.values(installedMedia)) {
      const data = readFileSync(`public${item.url}`);
      expect(createHash("sha256").update(data).digest("hex"), item.url).toBe(item.sha256);
      expect(data.length).toBe(item.bytes);
    }
  });
  it("only maps approved names in original dilemmas, choices and consequences", () => {
    for (const [index, mission] of ovaMissions.entries()) {
      const original = legacy.missions[index];
      expect(mission.dilemma).toBe(playableText(original.dilemma));
      expect(mission.choices).toEqual(original.choices.map(c => ({ ...c, label: playableText(c.label), consequence: playableText(c.consequence), question: playableText(c.question) })));
    }
    expect(ovaMissions[5].choices).toHaveLength(4);
  });
  it("never suggests reconciliation after sharing or pressuring in S01", () => {
    expect(outcomeScene("S01", "")).toBeNull();
    for (const id of ["01", "03"]) expect(outcomeScene("S01", `S01_D01_O${id}`)?.id).toBe("s01_scene_outcome_neutral");
    for (const id of ["02", "04"]) expect(outcomeScene("S01", `S01_D01_O${id}`)?.id).toBe("s01_scene_outcome");
  });
});
