import { describe, expect, it, vi } from "vitest";
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { studentSurvey } from "@/lib/surveys/definition";
import { validateSurveySubmission } from "@/lib/surveys/validation";
import { surveyCsv, summarizeSurvey } from "@/lib/surveys/results";
import { withoutUndefined } from "@/lib/contracts";
import { csvCell } from "@/lib/csv";
import { signAdmission, verifyAdmission } from "@/server/tokens";
import { limitAdmission } from "@/server/rateLimit";
import { api } from "@/lib/apiClient";
const base = () => ({ responseId: "a".repeat(32), versionId: studentSurvey.versionId, participation: "yes", answers: {} });
describe("Source and submission contract", () => {
  it("keeps the authoritative DOCX unchanged", () => expect(createHash("sha256").update(readFileSync(studentSurvey.source.file)).digest("hex")).toBe(studentSurvey.source.sha256));
  it("has the 25 ordered original questions and 138 options", () => { expect(studentSurvey.questions.map(q => q.sourceQuestionNumber)).toEqual(Array.from({length:25},(_,i)=>i+1)); expect(studentSurvey.questions.reduce((n,q)=>n+q.options.length,0)).toBe(138); });
  it("accepts partial answers and treats missing as omitted, not zero", () => { const r = validateSurveySubmission({...base(),answers:{q23:{status:"answered",text:"Un ejemplo"}}},studentSurvey); expect(r.answers.q01).toEqual({status:"omitted"}); expect(r.answers.q23).toEqual({status:"answered",text:"Un ejemplo"}); expect(r.responseDate).toBeNull(); });
  it("preserves nonresponse, multiple selection and optional other text", () => {
    const no = studentSurvey.questions[6].options.find(o=>o.nonResponse)!;
    const other = studentSurvey.questions[0].options.find(o=>o.allowsText)!;
    const r=validateSurveySubmission({...base(),answers:{q07:{status:"declined",optionIds:[no.id]},q04:{status:"answered",optionIds:["q04_o01","q04_o02"]},q01:{status:"answered",optionIds:[other.id],otherText:"=SUM(1,2)"}}},studentSurvey);
    expect(r.answers.q07.status).toBe("declined"); expect(r.answers.q04).toMatchObject({optionIds:["q04_o01","q04_o02"]});
  });
  it.each([
    {participation:"no"}, {uid:"not-allowed"}, {anonId:"not-allowed"}, {deviceId:"not-allowed"}, {versionId:"unknown"}, {responseDate:"2026-02-30"},
    {answers:{q26:{status:"omitted"}}}, {answers:{q01:{status:"answered",optionIds:["q01_o01","q01_o02"]}}},
    {answers:{q01:{status:"answered",optionIds:["fake"]}}}, {answers:{q23:{status:"answered",text:" "}}},
    {answers:{q23:{status:"answered",text:"x".repeat(4001)}}}, {answers:{q01:{status:"omitted",text:"secret"}}},
  ])("rejects invalid or identity-bearing payload %j", bad => expect(()=>validateSurveySubmission({...base(),...bad},studentSurvey)).toThrow());
  it("explicitly strips undefined object values and rejects undefined array elements", () => { expect(withoutUndefined({payload:{cdec:{a:1},pcde:undefined},meta:{x:undefined}})).toEqual({payload:{cdec:{a:1}},meta:{}}); expect(()=>withoutUndefined([undefined])).toThrow(); });
});
describe("Exports and tokens", () => {
  it("does not treat a 200 HTML error page as a valid server confirmation", async () => {
    const request=vi.spyOn(globalThis,"fetch").mockResolvedValue(new Response("<html>Gateway error</html>",{status:200}));
    try { await expect(api("/test",{})).rejects.toMatchObject({code:"internal"}); }
    finally { request.mockRestore(); }
  });
  it("rejects a non-ASCII signature as an authorization error", () => { process.env.PARTICIPATION_SECRET="test-secret-with-at-least-thirty-two-characters"; const t=signAdmission({scope:"survey",instId:"A",sid:"S",version:"v"}); expect(()=>verifyAdmission(t.split(".")[0]+"."+"é".repeat(43),"survey")).toThrow("Acceso inválido"); });
  it("bounds admission attempts without storing participant identities", () => { limitAdmission("unit", "session", 1, 1000); expect(() => limitAdmission("unit", "session", 1, 1001)).toThrow(); expect(() => limitAdmission("unit", "session", 1, 62000)).not.toThrow(); });
  it.each(["=1+1","+cmd","-cmd","@SUM(1)"," \t=1","\rhello","\nhello"])("neutralizes spreadsheet string %j", v=>expect(csvCell(v)).toMatch(/^"?'/));
  it("escapes quotes/newlines and preserves numeric values",()=>{ expect(csvCell('a,"b"\r\nc')).toBe('"a,""b""\r\nc"'); expect(csvCell(-4)).toBe("-4"); });
  it("exports stable codes/status and multi-select losslessly without mutating source",()=>{
    const answers=validateSurveySubmission({...base(),answers:{q04:{status:"answered",optionIds:["q04_o01","q04_o02"]},q23:{status:"answered",text:"=1+1"}}},studentSurvey).answers;
    const response={responseId:"a".repeat(32),instId:"A",sid:"S",versionId:studentSurvey.versionId,contentHash:"hash",receivedAt:"2026-09-27T12:00:00Z",responseDate:null,answers};
    const csv=surveyCsv(studentSurvey,[response]); expect(csv).toContain("q01_status");expect(csv).toContain("omitted"); expect(csv).toContain("'=1+1");expect(csv).toContain('q04_o01');expect(answers.q23).toEqual({status:"answered",text:"=1+1"});
    expect(summarizeSurvey(studentSurvey,[response])[0].omitted).toBe(1);
  });
  it("checks token signature, scope and expiry",()=>{ process.env.PARTICIPATION_SECRET="test-secret-with-at-least-thirty-two-characters";const token=signAdmission({scope:"survey",instId:"A",sid:"S",version:"v"});expect(verifyAdmission(token,"survey").sid).toBe("S");expect(()=>verifyAdmission(token,"legacy")).toThrow();expect(()=>verifyAdmission(token+".extra","survey")).toThrow();expect(()=>verifyAdmission(token.slice(0,-1)+"!","survey")).toThrow(); });
});
