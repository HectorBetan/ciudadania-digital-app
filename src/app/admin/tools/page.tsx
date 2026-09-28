"use client";
import Link from "next/link";
import { AuthGate, useAuth } from "@/components/auth";
import { Card, H1, H2 } from "@/components/ui";

const groups = [
  { title: "Preparar la aplicación", links: [
    ["Control ético", "/admin/ethics", "Revisa las condiciones de participación de cada sesión."],
    ["Banco de instrumento", "/admin/instruments", "Consulta y edita los ítems de escala y dilemas."],
    ["Calidad del instrumento", "/admin/instruments/quality", "Comprueba la preparación antes de aplicar."],
  ] },
  { title: "Validación y seguimiento", links: [
    ["Revisión experta", "/expert", "Continúa la valoración de instrumentos."],
    ["Validez de contenido (CVI)", "/admin/cvi", "Consulta los índices de validez de contenido."],
    ["Progreso de expertos", "/admin/expert-progress", "Revisa pendientes y cobertura de las valoraciones."],
    ["Seguimiento operativo", "/admin/operations", "Consulta participación y estado de las sesiones."],
  ] },
  { title: "Análisis e informes pre/post", links: [
    ["Análisis", "/admin/analysis", "Explora los instrumentos y las respuestas."],
    ["Informe metodológico", "/admin/methodology-report", "Prepara la documentación del proceso."],
    ["Reporte de tesis", "/admin/thesis-report", "Consulta la síntesis metodológica y de resultados."],
    ["Reportes PDF", "/admin/reports", "Prepara informes para guardar o imprimir."],
  ] },
] as const;

export default function ToolsPage() { return <AuthGate requireRoles={["teacher", "superadmin"]}><Tools /></AuthGate>; }
function Tools() {
  const { grant } = useAuth();
  return <main className="space-y-5"><H1>Herramientas de trabajo</H1><p className="text-slate-600">Preparación, seguimiento e investigación. Cada herramienta conserva los permisos de tu cuenta.</p>
    <div className="grid gap-4 lg:grid-cols-3">{groups.map(group => <Card key={group.title} className="space-y-3"><H2>{group.title}</H2><ul className="space-y-2">{group.links.map(([label, href, detail]) => <li key={href}><Link href={href} className="block rounded-xl p-3 hover:bg-blue-50"><span className="font-semibold text-blue-800">{label}</span><span className="mt-1 block text-sm leading-6 text-slate-600">{detail}</span></Link></li>)}</ul></Card>)}</div>
    <Card><H2>{grant?.roles.includes("superadmin") ? "Administración" : "Colaboración y configuración"}</H2><div className="mt-3 flex flex-wrap gap-3"><Link href="/admin/institutions" className="platform-link bg-slate-100">{grant?.roles.includes("superadmin") ? "Instituciones y permisos" : "Invitar expertos"}</Link><Link href="/admin/instruments/import" className="platform-link bg-slate-100">Importar o exportar el banco</Link></div></Card>
  </main>;
}
