"use client";

import React from "react";
import { useRouter } from "next/navigation";
import { Button, Card, H1, H2, Input, Label, Badge } from "@/components/ui";
import { useAuth } from "@/components/auth";
import { hashPassword } from "@/lib/crypto";
import { defaultRoleDestination, needsRoleChoice, roleLabel } from "@/lib/roles";
import {
  normalizeInstitutionCode,
  normalizeSessionAccessCode,
  resolveStudentSession,
  studentAccessProofKey,
} from "@/lib/sessionAccess";

type FieldErrors = {
  inst?: string;
  session?: string;
  password?: string;
  form?: string;
};

function StudentAccessCard() {
  const router = useRouter();
  const [inst, setInst] = React.useState("");
  const [sessionCode, setSessionCode] = React.useState("");
  const [password, setPassword] = React.useState("");
  const [errors, setErrors] = React.useState<FieldErrors>({});
  const [loading, setLoading] = React.useState(false);

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    const nextErrors: FieldErrors = {};
    const normalizedInst = normalizeInstitutionCode(inst);
    const normalizedSession = normalizeSessionAccessCode(sessionCode);
    const cleanPassword = password.trim();

    if (!normalizedInst) nextErrors.inst = "Escribe el código de institución.";
    if (!normalizedSession) nextErrors.session = "Escribe el código de sesión.";
    if (!cleanPassword) nextErrors.password = "Escribe la contraseña de sesión.";

    if (Object.keys(nextErrors).length) {
      setErrors(nextErrors);
      return;
    }

    setLoading(true);
    setErrors({});
    try {
      const resolved = await resolveStudentSession(normalizedInst, normalizedSession);
      if (!resolved) {
        setErrors({ form: "No encontramos esa actividad. Revisa los códigos con tu profesor." });
        return;
      }

      const computed = await hashPassword(cleanPassword, resolved.session.passwordSalt);
      if (computed !== resolved.session.passwordHash) {
        setErrors({ password: "La contraseña no coincide. Revisa con tu profesor." });
        return;
      }

      sessionStorage.setItem(studentAccessProofKey(resolved.instId, resolved.sid), computed);
      router.push(`/s/${encodeURIComponent(resolved.instId)}/${encodeURIComponent(resolved.sid)}`);
    } catch {
      setErrors({ form: "No pudimos entrar en este momento. Revisa la conexión e inténtalo de nuevo." });
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card className="border-2 border-emerald-100 bg-emerald-50/60 p-5">
      <div className="flex items-start justify-between gap-3">
        <div>
          <H2 className="text-xl">Estudiantes</H2>
          <p className="mt-2 text-sm leading-6 text-slate-700">
            Ingresa los datos que te dio tu profesor. No escribas tu nombre ni datos personales.
          </p>
        </div>
        <Badge className="bg-white text-emerald-800 ring-emerald-200">Sin Google</Badge>
      </div>

      <form className="mt-4 space-y-3" onSubmit={submit} noValidate>
        <div>
          <Label htmlFor="student-inst">Código de institución</Label>
          <Input
            id="student-inst"
            autoComplete="off"
            value={inst}
            onChange={(event) => setInst(normalizeInstitutionCode(event.target.value))}
            placeholder="GV_PAP"
            aria-invalid={!!errors.inst}
          />
          {errors.inst ? <p className="mt-1 text-sm text-rose-700">{errors.inst}</p> : null}
        </div>

        <div>
          <Label htmlFor="student-session">Código de sesión</Label>
          <Input
            id="student-session"
            autoComplete="off"
            value={sessionCode}
            onChange={(event) => setSessionCode(normalizeSessionAccessCode(event.target.value))}
            placeholder="483921 o S_ABC123"
            aria-invalid={!!errors.session}
          />
          {errors.session ? <p className="mt-1 text-sm text-rose-700">{errors.session}</p> : null}
        </div>

        <div>
          <Label htmlFor="student-password">Contraseña de sesión</Label>
          <Input
            id="student-password"
            type="password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            aria-invalid={!!errors.password}
          />
          {errors.password ? <p className="mt-1 text-sm text-rose-700">{errors.password}</p> : null}
        </div>

        {errors.form ? <p className="rounded-xl bg-white p-3 text-sm text-rose-700 ring-1 ring-rose-200">{errors.form}</p> : null}

        <Button className="w-full text-base" disabled={loading}>
          {loading ? "Entrando..." : "Entrar a mi actividad"}
        </Button>
      </form>

      <p className="mt-3 text-xs leading-5 text-slate-600">
        Tu profesor te entregará el código de institución, el código de sesión y la contraseña.
      </p>
    </Card>
  );
}

function GoogleSignInCard() {
  const router = useRouter();
  const { user, loading, grant, login, logout } = useAuth();
  const [authError, setAuthError] = React.useState<string | null>(null);

  React.useEffect(() => {
    if (loading || !user || !grant || needsRoleChoice(grant)) return;
    const destination = defaultRoleDestination(grant);
    if (destination) router.replace(destination);
  }, [grant, loading, router, user]);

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

        {authError ? <p className="text-sm text-rose-700">{authError}</p> : null}
      </div>
    </Card>
  );
}

export function HomeAccess() {
  return (
    <main className="space-y-6">
      <section className="overflow-hidden rounded-3xl bg-white ring-1 ring-slate-200">
        <div className="grid grid-cols-1 lg:grid-cols-[1.1fr_0.9fr]">
          <div className="p-6 sm:p-8">
            <Badge className="bg-sky-50 text-sky-800 ring-sky-200">Institución Educativa Guillermo Valencia</Badge>
            <H1 className="mt-4 max-w-3xl text-3xl sm:text-4xl">
              Ciudadanía digital y convivencia escolar
            </H1>
            <p className="mt-4 max-w-2xl text-base leading-7 text-slate-700">
              Esta app aplica instrumentos anónimos para actividades escolares e investigación educativa.
              Los estudiantes no deben escribir nombres, correos, teléfonos, fotos ni documentos.
            </p>
            <div className="mt-5 flex flex-wrap gap-2">
              <Badge>Actividad anónima</Badge>
              <Badge>Sin datos personales</Badge>
              <Badge>Resultados agrupados</Badge>
            </div>
          </div>
          <div className="bg-sky-50 p-6 sm:p-8">
            <div className="rounded-2xl bg-white/80 p-5 ring-1 ring-sky-100">
              <p className="text-sm font-semibold text-slate-900">Antes de empezar</p>
              <ul className="mt-3 space-y-2 text-sm leading-6 text-slate-700">
                <li>No escribas nombres reales de compañeros.</li>
                <li>Responde con sinceridad; esta actividad no es una nota.</li>
                <li>Si algo no carga, avisa a tu profesor.</li>
              </ul>
            </div>
          </div>
        </div>
      </section>

      <section className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <StudentAccessCard />
        <GoogleSignInCard />
      </section>
    </main>
  );
}
