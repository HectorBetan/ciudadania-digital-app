"use client";
import React from "react";
import Link from "next/link";
import { AuthGate } from "@/components/auth";
import { Card, H1 } from "@/components/ui";
import { getUnit } from "@/lib/units/catalog";
import { getUnitExperience } from "./renderers";
export function UnitPreview({ unitId, versionId }: { unitId: string; versionId: string }) {
  const [key, setKey] = React.useState(0);
  const ignoreProgress = React.useCallback((_progress: unknown) => {}, []);
  const Experience = getUnitExperience(versionId);
  if (!Experience) return <Card>Esta unidad no está disponible.</Card>;
  return <AuthGate requireRoles={["teacher", "superadmin"]}><div className="space-y-4"><Card className="space-y-3 print:hidden"><Link href="/admin/units" className="platform-link">← Volver al banco</Link><H1>Explorar la unidad</H1><p>Vista de preparación docente. Puedes revisar la historia, los audios y los recursos imprimibles. Este recorrido de exploración no se registra como participación del grupo.</p></Card><Experience key={key} initial={getUnit(unitId, versionId).initialProgress} onProgressChange={ignoreProgress} onComplete={async () => "Exploración docente finalizada. Para registrar recorridos, crea una sesión de unidad."} onReset={() => setKey(value => value + 1)} teacherTools /></div></AuthGate>;
}
