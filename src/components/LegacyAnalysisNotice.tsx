import Link from "next/link";
import { Card, H2 } from "./ui";

export function LegacyAnalysisNotice() {
  return <Card className="border border-amber-200 bg-amber-50" role="note">
    <H2>Comprueba la versión antes de interpretar</H2>
    <p className="mt-2 text-sm leading-6">Este panel calcula con el banco base disponible. Si una sesión aplicó preguntas modificadas o una versión anterior, sus puntuaciones y etiquetas requieren revisión. La analítica por versión aplicada sigue pendiente.</p>
    <Link href="/admin/sessions" className="platform-link mt-2 text-amber-950 underline">Consultar sesiones y sus versiones</Link>
  </Card>;
}
