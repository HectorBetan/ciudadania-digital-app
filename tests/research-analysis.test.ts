import { describe, expect, it } from "vitest";
import { buildResearchSummary, researchDilemmaRows, researchIntegrationRows, type ResearchResponse } from "@/lib/researchAnalysis";
import { researchInstrument } from "@/lib/researchInstrument";

describe("research analysis denominators", () => {
  it("compares group means without linking submissions even if historical codes match", () => {
    const ids = researchInstrument.likert.items.filter(item => item.dimensionId === "CD_PRIV").map(item => item.id);
    const base = (phase: "pretest" | "postest", participantCode: string, attemptId: string): ResearchResponse => ({ phase, participantCode, attemptId, status: "complete", likert: Object.fromEntries(researchInstrument.likert.items.map(item => [item.id, 1])), dilemmas: {} });
    const pre = base("pretest", "AAAAAAAA", "att_a"); const post = base("postest", "AAAAAAAA", "att_b"); const unmatched = base("postest", "BBBBBBBB", "att_c");
    ids.forEach(id => { pre.likert[id] = 0; post.likert[id] = 3; });
    pre.likert[ids[0]] = null; pre.likert[ids[2]] = null;
    const otherDimension = researchInstrument.research.dimensions.find(row => row.id !== "CD_PRIV")!;
    researchInstrument.likert.items.filter(item => item.dimensionId === otherDimension.id).forEach(item => { post.likert[item.id] = 2; });
    const summary = buildResearchSummary(researchInstrument, [pre, post, unmatched], []);
    const privacy = summary.dimensions.find(row => row.id === "CD_PRIV")!;
    expect(summary.preCount).toBe(1);
    expect(summary.postCount).toBe(2);
    expect(summary).not.toHaveProperty("pairedParticipants");
    expect(privacy.notApplicablePre).toBe(2);
    expect(privacy.preMean).toBeNull();
    expect(privacy.groupMeanDifference).toBeNull();
    expect(summary.dimensions.find(row => row.id === otherDimension.id)?.groupMeanDifference).toBe(0.5);
    expect(summary.variables.find(row => row.id === "CD")?.preMean).toBeNull();
    expect(summary.rubric.every(row => row.preMean === null && row.postMean === null)).toBe(true);
    expect(summary.items).toHaveLength(36);
    expect(summary.indicators).toHaveLength(27);
    expect(summary).not.toHaveProperty("pairedRows");
  });
  it("requires enough coded dilemmas and keeps rubric 0–2 separate from Likert", () => {
    const make = (phase: "pretest" | "postest", attemptId: string): ResearchResponse => ({ phase, participantCode: "CCCCCCCC", attemptId, status: "complete", likert: Object.fromEntries(researchInstrument.likert.items.map(item => [item.id, 3])), dilemmas: {} });
    const pre = make("pretest", "att_pre"), post = make("postest", "att_post");
    const one = buildResearchSummary(researchInstrument, [pre, post], [{ attemptId: pre.attemptId, dilemmaId: "D5", scores: { REC_DANO: 0 } }]);
    expect(one.rubric.find(row => row.id === "REC_DANO")?.preMean).toBeNull();
    const full = buildResearchSummary(researchInstrument, [pre, post], [
      { attemptId: pre.attemptId, dilemmaId: "D5", scores: { REC_DANO: 0 } },
      { attemptId: pre.attemptId, dilemmaId: "D6", scores: { REC_DANO: 0 } },
      { attemptId: post.attemptId, dilemmaId: "D7", scores: { REC_DANO: 2 } },
      { attemptId: post.attemptId, dilemmaId: "D10", scores: { REC_DANO: 2 } },
    ]);
    const damage = full.rubric.find(row => row.id === "REC_DANO")!;
    expect(damage.preMean).toBe(0);
    expect(damage.postMean).toBe(2);
    expect(damage.groupMeanDifference).toBe(2);
    expect(full.dimensions.find(row => row.id === "REC_DANO")?.preMean).toBe(3);
    expect(full.dimensions.find(row => row.id === "REC_DANO")?.groupMeanDifference).toBe(0);
    expect(full.variables).toHaveLength(2);
    expect(full.variables.every(row => row.preMean === 3 && row.postMean === 3 && row.groupMeanDifference === 0)).toBe(true);
    const matrix = researchIntegrationRows(full);
    expect(matrix).toHaveLength(11);
    expect(matrix.find(row => row.dimension_id === "REC_DANO")).toMatchObject({
      likert_pre_mean_0_3: 3, rubric_pre_mean_0_2: 0, rubric_post_mean_0_2: 2, rubric_group_mean_difference: 2,
      anonymized_excerpt_reviewed: "", unit_evidence_reviewed: "", contextual_interpretation: ""
    });
    expect(matrix[0]).not.toHaveProperty("likert_paired_change");
  });
  it("exports each open case with its original question IDs and a coding work status", () => {
    const dilemma = researchInstrument.dilemmas.items.find(item => item.form === "pretest")!;
    const response: ResearchResponse = { attemptId: "att_case", participantCode: "ABCDEFGH", phase: "pretest", status: "complete", likert: {},
      dilemmas: { [dilemma.id]: Object.fromEntries(dilemma.questionIds.map(id => [id, "Una respuesta sin datos personales."])) } };
    const scores = Object.fromEntries(dilemma.scoredDimensionIds.map(id => [id, 0]));
    const rows = researchDilemmaRows(researchInstrument, [response], [{ attemptId: response.attemptId, dilemmaId: dilemma.id, scores, notes: "Revisión manual" }], new Set([response.attemptId]));
    expect(rows).toHaveLength(6);
    expect(rows[0]).toMatchObject({ dilemma_id: dilemma.id, question_1_id: dilemma.questionIds[0], answer_1: "Una respuesta sin datos personales.", coding_status: "coded", excluded_from_analysis: true, coding_notes: "Revisión manual" });
    expect(rows[0][`rubric_${dilemma.scoredDimensionIds[0]}_0_2`]).toBe(0);
    expect(rows.slice(1).every(row => row.coding_status === "pending")).toBe(true);
  });
  it("keeps an explicitly unevaluable rubric criterion distinct from zero", () => {
    const dilemma = researchInstrument.dilemmas.items.find(item => item.form === "pretest")!;
    const response: ResearchResponse = { attemptId: "att_null", participantCode: "ABCDEFGH", phase: "pretest", status: "complete", likert: {}, dilemmas: {} };
    const scores = Object.fromEntries(dilemma.scoredDimensionIds.map(id => [id, null]));
    const rows = researchDilemmaRows(researchInstrument, [response], [{ attemptId: response.attemptId, dilemmaId: dilemma.id, scores }]);
    expect(rows[0].coding_status).toBe("coded");
    expect(rows[0][`rubric_${dilemma.scoredDimensionIds[0]}_0_2`]).toBeNull();
    expect(buildResearchSummary(researchInstrument, [response], [{ attemptId: response.attemptId, dilemmaId: dilemma.id, scores }]).rubric.find(row => row.id === dilemma.scoredDimensionIds[0])?.preMean).toBeNull();
  });
});
