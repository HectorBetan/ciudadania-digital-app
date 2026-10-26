import type { ResearchInstrument, ResearchPhase } from "./researchInstrument";

export type ResearchResponse = { attemptId: string; participantCode: string; phase: ResearchPhase; status: string; likert: Record<string, number | null>; dilemmas: Record<string, Record<string, string>> };
export type ResearchCoding = { attemptId: string; dilemmaId: string; scores: Record<string, number>; notes?: string; coderEmail?: string; updatedAt?: string; revision?: number };
type Measurement = { mean: number | null; valid: number; notApplicable: number; missing: number };

function likertMeasurement(response: ResearchResponse, itemIds: string[], minimum: number): Measurement {
  const values = itemIds.map(id => response.likert[id]);
  const valid = values.filter((value): value is number => typeof value === "number" && value >= 0 && value <= 3);
  return { mean: valid.length >= minimum ? valid.reduce((sum, value) => sum + value, 0) / valid.length : null,
    valid: valid.length, notApplicable: values.filter(value => value === null).length,
    missing: values.filter(value => value === undefined).length };
}

const average = (values: number[]) => values.length ? values.reduce((sum, value) => sum + value, 0) / values.length : null;

export function buildResearchSummary(definition: ResearchInstrument, responses: ResearchResponse[], codings: ResearchCoding[]) {
  const complete = responses.filter(response => response.status === "complete");
  const pre = complete.filter(response => response.phase === "pretest");
  const post = complete.filter(response => response.phase === "postest");
  const postByCode = new Map(post.map(response => [response.participantCode, response]));
  const pairs = pre.flatMap(response => { const match = postByCode.get(response.participantCode); return match ? [{ pre: response, post: match }] : []; });
  const dimensions = definition.research.dimensions.map(dimension => {
    const itemIds = definition.likert.items.filter(item => item.dimensionId === dimension.id).map(item => item.id);
    const minimum = (definition.likert.scoring.minValidItemsByDimension as Record<string, number>)[dimension.id] ?? 1;
    const measures = (list: ResearchResponse[]) => list.map(response => likertMeasurement(response, itemIds, minimum));
    const preMeasures = measures(pre), postMeasures = measures(post);
    const mean = (list: Measurement[]) => average(list.flatMap(row => row.mean === null ? [] : [row.mean]));
    const pairedScores = pairs.flatMap(pair => {
      const a = likertMeasurement(pair.pre, itemIds, minimum).mean;
      const b = likertMeasurement(pair.post, itemIds, minimum).mean;
      return a === null || b === null ? [] : [{ pre: a, post: b }];
    });
    const pairedMeanChange = average(pairedScores.map(pair => pair.post - pair.pre));
    const pairedBaselineMean = average(pairedScores.map(pair => pair.pre));
    return { id: dimension.id, name: dimension.name, variableId: dimension.variableId, itemCount: itemIds.length, minimum,
      preMean: mean(preMeasures), postMean: mean(postMeasures), preValidParticipants: preMeasures.filter(row => row.mean !== null).length, postValidParticipants: postMeasures.filter(row => row.mean !== null).length,
      notApplicablePre: preMeasures.reduce((sum, row) => sum + row.notApplicable, 0), notApplicablePost: postMeasures.reduce((sum, row) => sum + row.notApplicable, 0),
      missingPre: preMeasures.reduce((sum, row) => sum + row.missing, 0), missingPost: postMeasures.reduce((sum, row) => sum + row.missing, 0), pairedCount: pairedScores.length, pairedMeanChange,
      pairedBaselineMean, pairedRelativeChangePercent: pairedMeanChange !== null && pairedBaselineMean !== null && pairedBaselineMean > 0 ? pairedMeanChange / pairedBaselineMean * 100 : null };
  });
  const rubric = definition.rubric.criteria.map(criterion => {
    const minimum = definition.rubric.scoring.minimumValidCasesPerDimension;
    const valuesFor = (response: ResearchResponse) => codings.filter(coding => coding.attemptId === response.attemptId).flatMap(coding => typeof coding.scores[criterion.dimensionId] === "number" ? [coding.scores[criterion.dimensionId]] : []);
    const scoreFor = (response: ResearchResponse) => { const values = valuesFor(response); return values.length >= minimum ? average(values) : null; };
    const preValues = pre.flatMap(response => valuesFor(response));
    const postValues = post.flatMap(response => valuesFor(response));
    const preMeans = pre.flatMap(response => { const value = scoreFor(response); return value === null ? [] : [value]; });
    const postMeans = post.flatMap(response => { const value = scoreFor(response); return value === null ? [] : [value]; });
    const pairedScores = pairs.flatMap(pair => { const a = scoreFor(pair.pre), b = scoreFor(pair.post); return a === null || b === null ? [] : [{ pre: a, post: b }]; });
    const pairedMeanChange = average(pairedScores.map(pair => pair.post - pair.pre));
    const pairedBaselineMean = average(pairedScores.map(pair => pair.pre));
    return { id: criterion.dimensionId, name: definition.research.dimensions.find(d => d.id === criterion.dimensionId)?.name ?? criterion.dimensionId,
      minimum, preMean: average(preMeans), postMean: average(postMeans), preCodedCases: preValues.length, postCodedCases: postValues.length,
      preValidParticipants: preMeans.length, postValidParticipants: postMeans.length, pairedCount: pairedScores.length, pairedMeanChange,
      pairedBaselineMean, pairedRelativeChangePercent: pairedMeanChange !== null && pairedBaselineMean !== null && pairedBaselineMean > 0 ? pairedMeanChange / pairedBaselineMean * 100 : null };
  });
  const items = definition.likert.items.map(item => {
    const counts = (list: ResearchResponse[]) => {
      const answers = list.map(response => response.likert[item.id]);
      const valid = answers.filter((value): value is number => typeof value === "number" && value >= 0 && value <= 3);
      return { n0: valid.filter(value => value === 0).length, n1: valid.filter(value => value === 1).length, n2: valid.filter(value => value === 2).length, n3: valid.filter(value => value === 3).length,
        valid: valid.length, notApplicable: answers.filter(value => value === null).length, missing: answers.filter(value => value === undefined).length, mean: average(valid) };
    };
    return { id: item.id, text: item.text, variableId: item.variableId, dimensionId: item.dimensionId, indicatorIds: item.indicatorIds.join("|"), pre: counts(pre), post: counts(post) };
  });
  const indicators = definition.research.indicators.map(indicator => {
    const ids = definition.likert.items.filter(item => item.indicatorIds.includes(indicator.id)).map(item => item.id);
    const values = (list: ResearchResponse[]) => list.flatMap(response => { const measurement = likertMeasurement(response, ids, 1); return measurement.mean === null ? [] : [measurement.mean]; });
    const preValues = values(pre), postValues = values(post);
    return { id: indicator.id, description: indicator.description, variableId: indicator.variableId, dimensionId: indicator.dimensionId, itemCount: ids.length,
      preMean: average(preValues), postMean: average(postValues), preValidParticipants: preValues.length, postValidParticipants: postValues.length };
  });
  const pairedRows = pairs.map(pair => ({ participantCode: pair.pre.participantCode, preAttemptId: pair.pre.attemptId, postAttemptId: pair.post.attemptId,
    ...Object.fromEntries(definition.research.dimensions.flatMap(dimension => {
      const ids = definition.likert.items.filter(item => item.dimensionId === dimension.id).map(item => item.id);
      const minimum = (definition.likert.scoring.minValidItemsByDimension as Record<string, number>)[dimension.id] ?? 1;
      const preScore = likertMeasurement(pair.pre, ids, minimum).mean, postScore = likertMeasurement(pair.post, ids, minimum).mean;
      return [[`${dimension.id}_pre`, preScore], [`${dimension.id}_post`, postScore], [`${dimension.id}_change`, preScore === null || postScore === null ? null : postScore - preScore]];
    })) }));
  return { preCount: pre.length, postCount: post.length, pairedParticipants: pairs.length, preOnly: pre.length - pairs.length, postOnly: post.length - pairs.length, dimensions, rubric, items, indicators, pairedRows };
}

export function researchIntegrationRows(summary: ReturnType<typeof buildResearchSummary>) {
  return summary.dimensions.map(dimension => {
    const rubric = summary.rubric.find(row => row.id === dimension.id);
    return {
      variable_id: dimension.variableId, dimension_id: dimension.id, dimension: dimension.name,
      likert_pre_mean_0_3: dimension.preMean, likert_pre_n: dimension.preValidParticipants,
      likert_post_mean_0_3: dimension.postMean, likert_post_n: dimension.postValidParticipants,
      likert_paired_change: dimension.pairedMeanChange, likert_paired_n: dimension.pairedCount,
      likert_paired_baseline: dimension.pairedBaselineMean, likert_paired_relative_change_percent: dimension.pairedRelativeChangePercent,
      rubric_pre_mean_0_2: rubric?.preMean ?? null, rubric_pre_n: rubric?.preValidParticipants ?? null,
      rubric_post_mean_0_2: rubric?.postMean ?? null, rubric_post_n: rubric?.postValidParticipants ?? null,
      rubric_paired_change: rubric?.pairedMeanChange ?? null, rubric_paired_n: rubric?.pairedCount ?? null,
      rubric_paired_baseline: rubric?.pairedBaselineMean ?? null, rubric_paired_relative_change_percent: rubric?.pairedRelativeChangePercent ?? null,
      anonymized_excerpt_reviewed: "", unit_evidence_reviewed: "", researcher_observation: "",
      relationship_between_sources: "", contextual_interpretation: "", methodological_limitations: ""
    };
  });
}

export function researchDilemmaRows(definition: ResearchInstrument, responses: ResearchResponse[], codings: ResearchCoding[], excludedAttempts: ReadonlySet<string> = new Set<string>()) {
  const codingByCase = new Map(codings.map(coding => [`${coding.attemptId}:${coding.dilemmaId}`, coding]));
  return responses.flatMap(response => definition.forms[response.phase].blocks[1].itemIds.map(dilemmaId => {
    const dilemma = definition.dilemmas.items.find(item => item.id === dilemmaId && item.form === response.phase);
    if (!dilemma) throw new Error(`Dilema ${dilemmaId} ausente de la versión aplicada.`);
    const coding = codingByCase.get(`${response.attemptId}:${dilemmaId}`);
    const expected = dilemma.scoredDimensionIds;
    const coded = expected.every(id => typeof coding?.scores[id] === "number" && [0, 1, 2].includes(coding.scores[id]));
    return {
      participant_code: response.participantCode, attempt_id: response.attemptId, phase: response.phase,
      dilemma_id: dilemmaId, dilemma_title: dilemma.title, response_status: response.status,
      excluded_from_analysis: excludedAttempts.has(response.attemptId), coding_status: coded ? "coded" : "pending",
      ...Object.fromEntries(dilemma.questionIds.flatMap((id, index) => [[`question_${index + 1}_id`, id], [`question_${index + 1}_text`, dilemma.questions[index]], [`answer_${index + 1}`, response.dilemmas[dilemmaId]?.[id] ?? ""]])),
      applicable_criteria: expected.join("|"),
      ...Object.fromEntries(expected.map(id => [`rubric_${id}_0_2`, coding?.scores[id] ?? null])),
      coding_notes: coding?.notes ?? "", coder: coding?.coderEmail ?? "", coding_revision: coding?.revision ?? null, coding_updated_at: coding?.updatedAt ?? ""
    };
  }));
}
