import { describe, it, expect } from "vitest";
import source from "@/data/family-characterization.v1.json";
import type { SurveyDefinition, SurveyResponse } from "@/lib/surveys/definition";
import { validateSurveySubmission } from "@/lib/surveys/validation";
import { summarizeSurvey, surveyCsv } from "@/lib/surveys/results";

const family = source as SurveyDefinition;
const submission = (answers = {}) => ({ responseId: "1".repeat(32), versionId: family.versionId, participation: "yes", answers });
describe("family survey source semantics", () => {
  it("allows every question to be omitted and does not invent a consent question", () => {
    const result = validateSurveySubmission(submission(), family);
    expect(Object.values(result.answers).every(answer => answer.status === "omitted")).toBe(true);
    expect(family.participation).toBeNull();
    expect(() => validateSurveySubmission({ ...submission(), participation: "no" }, family)).toThrow();
  });
  it("preserves multiple devices, other text and the literal all-of-the-above choice", () => {
    const answers = { q02: { status: "answered", optionIds: ["q02_o02", "q02_o08"], otherText: "Dispositivo alternativo" }, q23: { status: "answered", optionIds: ["q23_o10"] } };
    expect(validateSurveySubmission(submission(answers), family).answers.q23).toEqual(answers.q23);
    expect(validateSurveySubmission(submission(answers), family).answers.q02).toEqual(answers.q02);
  });
  it("keeps uncertainty plus reservation separate from explicit refusal and omission", () => {
    const normalized = validateSurveySubmission(submission({ q01: { status: "declined", optionIds: ["q01_o06"] }, q15: { status: "answered", optionIds: ["q15_o06"] } }), family);
    const response: SurveyResponse = { ...normalized, instId: "A", sid: "FAMILY", contentHash: "hash", receivedAt: "2026-09-28" };
    const rows = summarizeSurvey(family, [response]);
    expect(rows[0].declined).toBe(1);
    expect(rows[1].omitted).toBe(1);
    expect(rows[14].declined).toBe(0);
    expect(rows[14].options[5]).toMatchObject({ label: "No lo sé o prefiero no responder", count: 1 });
    expect(() => validateSurveySubmission(submission({ q15: { status: "declined", optionIds: ["q15_o06"] } }), family)).toThrow();
  });
  it("rejects identity fields, another survey version and invalid multiple answers on a single question", () => {
    for (const extra of [{ studentCode: "link" }, { familyId: "link" }, { uid: "account" }, { versionId: "student-characterization-v1" }, { answers: { q01: { status: "answered", optionIds: ["q01_o01", "q01_o02"] } } }]) {
      expect(() => validateSurveySubmission({ ...submission(), ...extra }, family)).toThrow();
    }
  });
  it("exports exact labels, omissions, multiselection and safely quoted text without mutating data", () => {
    const normalized = validateSurveySubmission(submission({ q05: { status: "answered", optionIds: ["q05_o01", "q05_o03"] }, q24: { status: "answered", text: "=1+1" } }), family);
    const csv = surveyCsv(family, [{ ...normalized, instId: "A", sid: "FAMILY", contentHash: "hash", receivedAt: "2026-09-28" }]);
    expect(csv).toContain("family-characterization-v1");
    expect(csv).toContain("q05_o01"); expect(csv).toContain("q05_o03");
    expect(csv).toContain("omitted"); expect(csv).toContain("'=1+1");
    expect(normalized.answers.q24).toEqual({ status: "answered", text: "=1+1" });
  });
});
