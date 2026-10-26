import type { ResearchInstrument, ResearchPhase } from "./researchInstrument";

export type ResearchResponse = { attemptId: string; participantCode: string; phase: ResearchPhase; status: string; likert: Record<string, number | null>; dilemmas: Record<string, Record<string, string>> };
export type ResearchCoding = { attemptId: string; dilemmaId: string; scores: Record<string, number | null>; notes?: string; coderEmail?: string; updatedAt?: string; revision?: number };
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
  const groupDifference = (preMean: number | null, postMean: number | null) => preMean === null || postMean === null ? null : postMean - preMean;
  const dimensions = definition.research.dimensions.map(dimension => {
    const itemIds = definition.likert.items.filter(item => item.dimensionId === dimension.id).map(item => item.id);
    const minimum = (definition.likert.scoring.minValidItemsByDimension as Record<string, number>)[dimension.id] ?? 1;
    const measures = (list: ResearchResponse[]) => list.map(response => likertMeasurement(response, itemIds, minimum));
    const preMeasures = measures(pre), postMeasures = measures(post);
    const mean = (list: Measurement[]) => average(list.flatMap(row => row.mean === null ? [] : [row.mean]));
    const preMean = mean(preMeasures), postMean = mean(postMeasures);
    return { id: dimension.id, name: dimension.name, variableId: dimension.variableId, itemCount: itemIds.length, minimum,
      preMean, postMean, groupMeanDifference: groupDifference(preMean, postMean), preValidParticipants: preMeasures.filter(row => row.mean !== null).length, postValidParticipants: postMeasures.filter(row => row.mean !== null).length,
      notApplicablePre: preMeasures.reduce((sum, row) => sum + row.notApplicable, 0), notApplicablePost: postMeasures.reduce((sum, row) => sum + row.notApplicable, 0),
      missingPre: preMeasures.reduce((sum, row) => sum + row.missing, 0), missingPost: postMeasures.reduce((sum, row) => sum + row.missing, 0) };
  });
  const variables = definition.research.variables.map(variable => {
    const rows = dimensions.filter(dimension => dimension.variableId === variable.id);
    const score = (phase: "pre" | "post") => rows.length && rows.every(row => row[`${phase}Mean`] !== null)
      ? average(rows.map(row => row[`${phase}Mean`] as number)) : null;
    const preMean = score("pre"), postMean = score("post");
    return { id: variable.id, name: variable.name, dimensionCount: rows.length,
      preMean, postMean, groupMeanDifference: groupDifference(preMean, postMean) };
  });
  const rubric = definition.rubric.criteria.map(criterion => {
    const minimum = definition.rubric.scoring.minimumValidCasesPerDimension;
    const valuesFor = (response: ResearchResponse) => codings.filter(coding => coding.attemptId === response.attemptId).flatMap(coding => {
      const score = coding.scores[criterion.dimensionId];
      return typeof score === "number" && [0, 1, 2].includes(score) ? [score] : [];
    });
    const scoreFor = (response: ResearchResponse) => { const values = valuesFor(response); return values.length >= minimum ? average(values) : null; };
    const preValues = pre.flatMap(response => valuesFor(response));
    const postValues = post.flatMap(response => valuesFor(response));
    const preMeans = pre.flatMap(response => { const value = scoreFor(response); return value === null ? [] : [value]; });
    const postMeans = post.flatMap(response => { const value = scoreFor(response); return value === null ? [] : [value]; });
    const preMean = average(preMeans), postMean = average(postMeans);
    return { id: criterion.dimensionId, name: definition.research.dimensions.find(d => d.id === criterion.dimensionId)?.name ?? criterion.dimensionId,
      minimum, preMean, postMean, groupMeanDifference: groupDifference(preMean, postMean), preCodedCases: preValues.length, postCodedCases: postValues.length,
      preValidParticipants: preMeans.length, postValidParticipants: postMeans.length };
  });
  const items = definition.likert.items.map(item => {
    const counts = (list: ResearchResponse[]) => {
      const answers = list.map(response => response.likert[item.id]);
      const valid = answers.filter((value): value is number => typeof value === "number" && value >= 0 && value <= 3);
      return { n0: valid.filter(value => value === 0).length, n1: valid.filter(value => value === 1).length, n2: valid.filter(value => value === 2).length, n3: valid.filter(value => value === 3).length,
        valid: valid.length, notApplicable: answers.filter(value => value === null).length, missing: answers.filter(value => value === undefined).length, mean: average(valid) };
    };
    const preCounts = counts(pre), postCounts = counts(post);
    return { id: item.id, text: item.text, variableId: item.variableId, dimensionId: item.dimensionId, indicatorIds: item.indicatorIds.join("|"), pre: preCounts, post: postCounts, groupMeanDifference: groupDifference(preCounts.mean, postCounts.mean) };
  });
  const indicators = definition.research.indicators.map(indicator => {
    const ids = definition.likert.items.filter(item => item.indicatorIds.includes(indicator.id)).map(item => item.id);
    const values = (list: ResearchResponse[]) => list.flatMap(response => { const measurement = likertMeasurement(response, ids, 1); return measurement.mean === null ? [] : [measurement.mean]; });
    const preValues = values(pre), postValues = values(post);
    const preMean = average(preValues), postMean = average(postValues);
    return { id: indicator.id, description: indicator.description, variableId: indicator.variableId, dimensionId: indicator.dimensionId, itemCount: ids.length,
      preMean, postMean, groupMeanDifference: groupDifference(preMean, postMean), preValidParticipants: preValues.length, postValidParticipants: postValues.length };
  });
  return { preCount: pre.length, postCount: post.length, variables, dimensions, rubric, items, indicators };
}

export function researchIntegrationRows(summary: ReturnType<typeof buildResearchSummary>) {
  return summary.dimensions.map(dimension => {
    const rubric = summary.rubric.find(row => row.id === dimension.id);
    return {
      variable_id: dimension.variableId, dimension_id: dimension.id, dimension: dimension.name,
      likert_pre_mean_0_3: dimension.preMean, likert_pre_n: dimension.preValidParticipants,
      likert_post_mean_0_3: dimension.postMean, likert_post_n: dimension.postValidParticipants,
      likert_group_mean_difference: dimension.groupMeanDifference,
      rubric_pre_mean_0_2: rubric?.preMean ?? null, rubric_pre_n: rubric?.preValidParticipants ?? null,
      rubric_post_mean_0_2: rubric?.postMean ?? null, rubric_post_n: rubric?.postValidParticipants ?? null,
      rubric_group_mean_difference: rubric?.groupMeanDifference ?? null,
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
    const coded = expected.every(id => coding && Object.prototype.hasOwnProperty.call(coding.scores, id) && (coding.scores[id] === null || [0, 1, 2].includes(coding.scores[id] as number)));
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
