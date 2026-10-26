import type { SurveyDefinition, SurveyResponse } from "./definition";
import { toCsv } from "@/lib/csv";

export function summarizeSurvey(definition: SurveyDefinition, responses: SurveyResponse[]) {
  return definition.questions.map(q => ({ question: q,
    omitted: responses.filter(r => !r.answers[q.id] || r.answers[q.id].status === "omitted").length,
    declined: responses.filter(r => r.answers[q.id]?.status === "declined").length,
    options: q.options.map(o => ({ ...o, count: responses.filter(r => { const a = r.answers[q.id]; return a && a.status !== "omitted" && a.optionIds?.includes(o.id); }).length })),
    texts: responses.flatMap(r => { const a = r.answers[q.id]; return a && a.status !== "omitted" && (a.text || a.otherText) ? [{ responseId: r.responseId, text: a.text || a.otherText || "" }] : []; }),
  }));
}

export function surveyCsv(definition: SurveyDefinition, responses: SurveyResponse[]) {
  const rows = responses.map(r => {
    const row: Record<string, unknown> = { response_id: r.responseId, institution_id: r.instId, session_id: r.sid, survey_version: r.versionId, definition_hash: r.contentHash, received_at: r.receivedAt, response_date: r.responseDate,
      recorded_status: r.status ?? "", recorded_answer_count: r.answerCount ?? "", recorded_omitted_count: r.omittedCount ?? "" };
    for (const q of definition.questions) {
      const a = r.answers[q.id] ?? { status: "omitted" };
      row[`${q.id}_status`] = a.status;
      row[`${q.id}_options_json`] = a.status !== "omitted" && a.optionIds ? JSON.stringify(a.optionIds) : "";
      row[`${q.id}_labels_json`] = a.status !== "omitted" && a.optionIds ? JSON.stringify(q.options.filter(o => a.optionIds?.includes(o.id)).map(o => o.label)) : "";
      row[`${q.id}_text`] = a.status !== "omitted" ? a.text ?? a.otherText ?? "" : "";
    }
    return row;
  });
  return toCsv(rows);
}
