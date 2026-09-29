"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import type { AppRole } from "@/lib/roles";

export function WorkspaceNavigation({ roles }: { roles: AppRole[] }) {
  const pathname = usePathname();
  const manages = roles.some(role => role === "teacher" || role === "superadmin");
  const links = manages ? [
    { href: "/admin", label: "Mi panel", exact: true },
    { href: "/admin/surveys", label: "Encuesta estudiantil" },
    { href: "/admin/family-surveys", label: "Encuesta de familias" },
    { href: "/admin/units", label: "Unidades didácticas" },
    { href: "/admin/sessions", label: "Sesiones pre/post" },
    { href: "/admin/dashboard", label: "Resultados pre/post" },
    { href: "/admin/tools", label: "Herramientas" },
    { href: "/expert", label: "Revisión experta" },
  ] : [
    { href: "/expert", label: "Mi revisión", exact: true },
    { href: "/expert/review", label: "Revisar instrumento" },
    { href: "/admin/cvi", label: "Validez de contenido" },
  ];
  const primary = links.some(link => pathname === link.href || (!link.exact && pathname.startsWith(`${link.href}/`)));
  return <nav aria-label="Espacio de trabajo" className="platform-chrome rounded-2xl border border-[var(--platform-line)] bg-white p-2">
    <ul className="flex flex-wrap gap-1">{links.map(link => {
      const active = pathname === link.href || (!link.exact && pathname.startsWith(`${link.href}/`)) || (manages && link.href === "/admin/tools" && !primary && pathname.startsWith("/admin/"));
      return <li key={link.href}><Link href={link.href} aria-current={active ? "page" : undefined} className="platform-nav-link">{link.label}</Link></li>;
    })}</ul>
  </nav>;
}
