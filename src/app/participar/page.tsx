import Link from "next/link";
import { Card, H1 } from "@/components/ui";
import { ParticipationAccess } from "@/components/ParticipationAccess";

export default function ParticipationPage() {
  return <main className="mx-auto max-w-xl space-y-4"><Link href="/" className="platform-link text-blue-800">← Volver al inicio</Link><Card className="space-y-5 border-t-4 border-teal-600"><H1>Entrar a mi actividad</H1><p className="leading-7 text-slate-600">Escribe el código que te entregó tu docente. La actividad indicará si requiere nombre o un código de recuperación.</p><ParticipationAccess /></Card><p className="px-2 text-sm leading-6 text-slate-600">Si el código no funciona, compruébalo con tu docente. Si recibiste un enlace, también puedes abrirlo directamente.</p></main>;
}
