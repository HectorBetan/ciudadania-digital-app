"use client";
import Link from "next/link";
import { AuthGate, useAuth } from "@/components/auth";
import { Badge, Card, H1, H2 } from "@/components/ui";

export default function AdminPage() {
  return <AuthGate requireRoles={["teacher", "superadmin"]}><WorkspaceHome /></AuthGate>;
}

function WorkspaceHome() {
  const { grant } = useAuth();
  const isAdmin = grant?.roles.includes("superadmin");
  return <main className="space-y-6">
    <Card className="platform-hero space-y-3 p-6 sm:p-8">
      <Badge>{isAdmin ? "Administración de la plataforma" : "Espacio docente"}</Badge>
      <H1>{isAdmin ? "Panel de administración" : "Panel docente"}</H1>
      <p className="max-w-2xl leading-7">Elige una actividad para preparar la sesión, compartir el acceso con el grupo y consultar sus respuestas.</p>
      <ol aria-label="Pasos para aplicar una actividad" className="grid gap-2 pt-3 text-sm sm:grid-cols-4">
        {["Elige la actividad", "Crea una sesión", "Comparte el código o QR", "Cierra y consulta resultados"].map((step, i) => <li key={step} className="flex items-center gap-2"><span aria-hidden="true" className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-white font-bold text-blue-800">{i + 1}</span>{step}</li>)}
      </ol>
    </Card>
    <section aria-label="Actividades disponibles" className="grid gap-4 md:grid-cols-2">
      <Link href="/admin/ova" className="platform-card rounded-2xl border border-teal-200 bg-white p-6 transition hover:border-teal-600"><H2>Guardianes Digitales · OVA</H2><p className="mt-3 leading-6 text-slate-600">Seis misiones, aplicación por aula, progreso recuperable y seguimiento pedagógico.</p><span className="mt-5 inline-block font-semibold text-teal-800">Gestionar OVA →</span></Link>
      <Link href="/admin/units" className="platform-card rounded-2xl border border-violet-200 bg-white p-6 transition hover:border-violet-600"><H2>Unidades didácticas</H2><p className="mt-3 leading-6 text-slate-600">Intervención educativa: prepara sesiones, comparte el código o QR y consulta el progreso del grupo.</p><span aria-hidden="true" className="mt-5 inline-block font-semibold text-violet-800">Abrir banco de unidades →</span></Link>
      <Link href="/admin/surveys" className="platform-card rounded-2xl border border-blue-200 bg-white p-6 transition hover:border-blue-600">
        <H2>Encuesta de estudiantes</H2><p className="mt-3 leading-6 text-slate-600">Caracterización: sesiones, respuestas y exportación.</p>
        <span aria-hidden="true" className="mt-5 inline-block font-semibold text-blue-800">Abrir encuesta →</span>
      </Link>
      <Link href="/admin/research" className="platform-card rounded-2xl border bg-white p-6 transition hover:border-blue-600">
        <H2>Instrumentos pre/post</H2><p className="mt-3 leading-6 text-slate-600">Prepara y aplica la escala de ciudadanía digital y los dilemas. Consulta las sesiones existentes.</p>
        <span aria-hidden="true" className="mt-5 inline-block font-semibold text-blue-800">Gestionar sesiones →</span>
      </Link>
      <Link href="/admin/family-surveys" className="platform-card rounded-2xl border border-teal-200 bg-white p-6 transition hover:border-teal-600">
        <H2>Encuesta de familias</H2><p className="mt-3 leading-6 text-slate-600">Acompañamiento y convivencia digital: sesiones, respuestas y exportación independientes.</p>
        <span aria-hidden="true" className="mt-5 inline-block font-semibold text-teal-800">Abrir encuesta →</span>
      </Link>
    </section>
    <div className="grid gap-4 md:grid-cols-2">
      <Card className="space-y-3"><H2>Consultar el trabajo del grupo</H2><p className="text-sm leading-6 text-slate-600">Consulta las respuestas y el progreso dentro de cada actividad. Pretest y postest tienen un panel propio.</p><div className="flex flex-wrap gap-2"><Link href="/admin/surveys" className="platform-link bg-blue-50 text-blue-800">Respuestas de estudiantes</Link><Link href="/admin/family-surveys" className="platform-link bg-teal-50 text-teal-900">Respuestas de familias</Link><Link href="/admin/units" className="platform-link bg-violet-50 text-violet-900">Progreso de unidades</Link><Link href="/admin/research" className="platform-link bg-blue-50 text-blue-800">Resultados pre/post</Link></div></Card>
      <Card className="space-y-3"><H2>{isAdmin ? "Instituciones y acceso" : "Preparación y seguimiento"}</H2><p className="text-sm leading-6 text-slate-600">{isAdmin ? "Administra las instituciones y los permisos de las cuentas autorizadas." : "Revisa los acuerdos éticos, la calidad de los instrumentos y el avance de las valoraciones expertas."}</p><Link href={isAdmin ? "/admin/institutions" : "/admin/tools"} className="platform-link bg-slate-100">{isAdmin ? "Administrar instituciones y permisos" : "Abrir herramientas"}</Link></Card>
    </div>
    <p className="text-sm leading-6 text-slate-600">Antes de aplicar una actividad, verifica el protocolo de participación de tu institución. Usa nombres de grupo o curso para las sesiones, sin nombres de estudiantes.</p>
  </main>;
}
