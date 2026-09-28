import { SurveyRunner } from "@/components/surveys/SurveyRunner";
export default function FamilySurveyPage({ params }: { params: { code: string } }) {
  return <SurveyRunner key={params.code} code={params.code} surveyId="family-characterization" />;
}
