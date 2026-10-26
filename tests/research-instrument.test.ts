import { describe, expect, it } from "vitest";
import { assertResearchInstrument, researchForm, researchInstrument } from "@/lib/researchInstrument";

describe("consolidated research instrument", () => {
  it("has complete fifth-grade forms with the same Likert IDs and distinct dilemmas", () => {
    expect(assertResearchInstrument()).toBe(true);
    const pre = researchForm(researchInstrument, "pretest");
    const post = researchForm(researchInstrument, "postest");
    expect(pre.likert).toHaveLength(36);
    expect(post.likert).toHaveLength(36);
    expect(pre.dilemmas).toHaveLength(6);
    expect(post.dilemmas).toHaveLength(6);
    expect(new Set(pre.likert.map(item => item.id))).toEqual(new Set(post.likert.map(item => item.id)));
    expect(pre.likert.map(item => item.id)).not.toEqual(post.likert.map(item => item.id));
    expect(pre.dilemmas.flatMap(item => item.questionIds)).toHaveLength(18);
    expect(pre).not.toHaveProperty("rubric");
  });
});
