"use client";
import Link from "next/link";
import { AuthGate, useAuth } from "@/components/auth";
import { Card, H1, H2 } from "@/components/ui";

const groups = [
  { title: "Preparar la aplicación", links: [
    ["Pretest y postest", "/admin/research", "Crea sesiones con la versión consolidada del instrumento."],
  ] },
  { title: "Seguimiento", links: [
    ["Seguimiento operativo", "/admin/operations", "Consulta participación y estado de las sesiones."],
  ] },
  { title: "Análisis e informes", links: [
    ["Análisis de investigación", "/admin/research", "Consulta respuestas, codificaciones y comparación pre/post."],
    ["Sesiones históricas", "/admin/sessions", "Conserva y consulta aplicaciones anteriores sin modificarlas."],
  ] },
] as const;

export default function ToolsPage() { return <AuthGate requireRoles={["teacher", "superadmin"]}><Tools /></AuthGate>; }
function Tools() {
  const { grant } = useAuth();
  return <main className="space-y-5"><H1>Herramientas de trabajo</H1><p className="text-slate-600">Preparación, seguimiento e investigación. Cada herramienta conserva los permisos de tu cuenta.</p>
    <div className="grid gap-4 lg:grid-cols-3">{groups.map(group => <Card key={group.title} className="space-y-3"><H2>{group.title}</H2><ul className="space-y-2">{group.links.map(([label, href, detail]) => <li key={href}><Link href={href} className="block rounded-xl p-3 hover:bg-blue-50"><span className="font-semibold text-blue-800">{label}</span><span className="mt-1 block text-sm leading-6 text-slate-600">{detail}</span></Link></li>)}</ul></Card>)}</div>
    {grant?.roles.includes("superadmin") ? <Card><H2>Administración</H2><Link href="/admin/institutions" className="platform-link bg-slate-100">Instituciones y permisos</Link></Card> : null}
  </main>;
}
