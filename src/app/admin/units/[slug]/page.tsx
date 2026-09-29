import { notFound } from "next/navigation";
import { unitCatalog } from "@/lib/units/catalog";
import { UnitPreview } from "@/components/units/UnitPreview";
export default function UnitPreviewPage({ params }: { params: { slug: string } }) { const unit = unitCatalog.find(unit => unit.definition.slug === params.slug); if (!unit) notFound(); return <UnitPreview unitId={unit.definition.id} versionId={unit.definition.versionId} />; }
