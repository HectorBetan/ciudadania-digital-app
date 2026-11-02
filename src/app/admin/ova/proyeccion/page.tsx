import { OvaProjection } from "@/components/ova/OvaProjection";
export default function Page({ searchParams }: { searchParams: { inst?: string; sid?: string } }) { return <OvaProjection instId={searchParams.inst ?? ""} sid={searchParams.sid ?? ""} />; }
