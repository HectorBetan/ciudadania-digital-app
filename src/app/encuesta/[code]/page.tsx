import { SurveyRunner } from "@/components/surveys/SurveyRunner";
export default function SurveyPage({ params }: { params: { code: string } }) { return <SurveyRunner key={params.code} code={params.code} />; }
