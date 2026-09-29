import { UnitRunner } from "@/components/units/UnitRunner";
export default function UnitPage({ params }: { params: { code: string } }) { return <UnitRunner key={params.code} code={params.code} />; }
