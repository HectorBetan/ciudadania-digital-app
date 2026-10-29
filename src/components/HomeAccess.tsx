"use client";

import React from "react";
import { useRouter } from "next/navigation";
import { Button, Card, H1, H2, Badge } from "@/components/ui";
import { useAuth } from "@/components/auth";
import Link from "next/link";
import { defaultRoleDestination, needsRoleChoice, roleLabel } from "@/lib/roles";

function GoogleSignInCard() {
  const router = useRouter();
  const { user, loading, grant, login, logout } = useAuth();
  const [authError, setAuthError] = React.useState<string | null>(null);

  const signIn = async () => {
    setAuthError(null);
    try {
      await login();
    } catch {
      setAuthError("No se pudo iniciar sesión con Google. Inténtalo de nuevo.");
    }
  };

  const roles = grant?.roles ?? [];

  return (
    <Card className="p-5">
      <div className="flex items-start justify-between gap-3">
        <div>
          <H2 className="text-xl">Docentes, expertos y administración</H2>
          <p className="mt-2 text-sm leading-6 text-slate-700">
            Ingresa con Google para crear sesiones, revisar instrumentos, consultar resultados y generar reportes.
          </p>
        </div>
        <Badge>Google</Badge>
      </div>

      <div className="mt-4 space-y-3">
        {loading ? <p className="text-sm text-slate-600">Verificando acceso...</p> : null}

        {!loading && !user ? (
          <Button className="w-full text-base" onClick={signIn}>Iniciar sesión con Google</Button>
        ) : null}

        {!loading && user && !grant ? (
          <div className="rounded-xl bg-amber-50 p-3 text-sm text-amber-900 ring-1 ring-amber-200">
            <p>Tu correo no tiene permisos asignados. Verifica con el administrador de la institución.</p>
            <div className="mt-3 flex flex-wrap gap-2">
              <Badge>{user.email}</Badge>
              <Button variant="ghost" onClick={logout}>Cerrar sesión</Button>
            </div>
          </div>
        ) : null}

        {!loading && user && grant && needsRoleChoice(grant) ? (
          <div className="rounded-xl bg-slate-50 p-3 ring-1 ring-slate-200">
            <p className="text-sm font-semibold text-slate-900">Elige cómo quieres entrar</p>
            <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
              <Button onClick={() => router.push("/admin")}>Entrar como docente</Button>
              <Button variant="ghost" onClick={() => router.push("/expert")}>Entrar como experto</Button>
            </div>
            <div className="mt-3 flex flex-wrap gap-2">
              {roles.map((role) => <Badge key={role}>{roleLabel(role)}</Badge>)}
            </div>
          </div>
        ) : null}

        {!loading && user && grant && !needsRoleChoice(grant) ? <Button onClick={() => router.push(defaultRoleDestination(grant) ?? "/admin")}>Abrir mi panel</Button> : null}
        {authError ? <p className="text-sm text-rose-700">{authError}</p> : null}
      </div>
    </Card>
  );
}

export function HomeAccess() {
  return <main className="space-y-6">
    <section className="platform-hero rounded-3xl border border-[var(--platform-line)] p-6 sm:p-10">
      <Badge className="bg-white">Comunidad educativa</Badge>
      <H1 className="mt-4 max-w-2xl text-3xl sm:text-4xl">Ciudadanía digital y convivencia escolar</H1>
      <p className="mt-4 max-w-2xl text-lg leading-8 text-slate-700">Un espacio para escuchar, reflexionar y aprender a convivir dentro y fuera de internet.</p>
    </section>
    <section aria-label="Opciones de acceso" className="grid items-start gap-5 lg:grid-cols-2">
      <Card className="space-y-4 border-t-4 border-teal-600 p-6">
        <Badge className="bg-teal-50 text-teal-900">Sin cuenta de usuario</Badge>
        <H2 className="text-xl">Tengo un código de actividad</H2>
        <p className="leading-7 text-slate-600">Usa el código que te entregó tu docente. Te llevaremos a la actividad correspondiente.</p>
        <Link href="/participar" className="platform-link platform-link-primary w-full text-base">Entrar a mi actividad</Link>
        <p className="text-sm leading-6 text-slate-600">Sigue las instrucciones de tu actividad. Solo el OVA configurado «con nombre» solicita tu nombre al comenzar.</p>
      </Card>
      <Card className="space-y-3 border-t-4 border-violet-600 p-6"><Badge>Exploración pública</Badge><H2>Probar Guardianes Digitales</H2><p>Recorre las seis misiones como visitante. Esta demo no guarda resultados en la investigación.</p><Link href="/ova" className="platform-link platform-link-primary">Abrir demo del OVA</Link></Card>
      <GoogleSignInCard />
    </section>
  </main>;
}
