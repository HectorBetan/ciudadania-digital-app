"use client";

import React from "react";
import Link from "next/link";
import { GoogleAuthProvider, User, onAuthStateChanged, signInWithPopup, signOut } from "firebase/auth";
import { doc, getDoc } from "firebase/firestore";
import { Button, Card, H2, Badge } from "@/components/ui";
import { auth, db } from "@/lib/firebase";
import { roleLabel, validRoleGrant } from "@/lib/roles";
import type { RoleGrant } from "@/lib/types";
import { WorkspaceNavigation } from "@/components/WorkspaceNavigation";
import { platformFeatures } from "@/lib/platformFeatures";

export type AuthState = {
  user: User | null;
  loading: boolean;
  grant: RoleGrant | null;
};

export function useAuth() {
  const [state, setState] = React.useState<AuthState>({ user: null, loading: true, grant: null });

  React.useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (user) => {
      if (!user?.email) {
        setState({ user: user ?? null, loading: false, grant: null });
        return;
      }
      try {
        const ref = doc(db, "role_grants", user.email.toLowerCase());
        const snap = await getDoc(ref);
        const data = snap.data();
        const grant = validRoleGrant(data) ? data : null;
        setState({ user, loading: false, grant });
      } catch {
        setState({ user, loading: false, grant: null });
      }
    });
    return () => unsub();
  }, []);

  const login = async () => {
    const provider = new GoogleAuthProvider();
    await signInWithPopup(auth, provider);
  };

  const logout = async () => {
    await signOut(auth);
  };

  return { ...state, login, logout };
}

export function AuthGate({
  children,
  requireRoles,
}: {
  children: React.ReactNode;
  requireRoles: ("superadmin" | "teacher" | "expert")[];
}) {
  const { user, loading, grant, login, logout } = useAuth();
  const [authError, setAuthError] = React.useState("");
  async function runAuth(action: () => Promise<void>) {
    setAuthError("");
    try { await action(); } catch { setAuthError("No se pudo completar el acceso. Inténtalo de nuevo."); }
  }

  if (loading) return <Card role="status">Verificando acceso…</Card>;

  if (!user) {
    return (
      <Card>
        <H2>Acceso de cuentas autorizadas</H2>
        <p className="mt-2 text-sm text-slate-700">Inicia sesión con la cuenta Google autorizada para continuar.</p>
        <div className="mt-3 flex flex-wrap gap-3">
          <Button onClick={() => runAuth(login)}>Iniciar sesión con Google</Button>
          <Link href="/participar" className="platform-link bg-slate-100">Participar con un código</Link>
        </div>
        {authError ? <p role="alert" className="mt-3 text-rose-700">{authError}</p> : null}
      </Card>
    );
  }

  const roles = grant?.roles ?? [];
  const ok = roles.some((role) => requireRoles.includes(role));
  if (!ok) {
    return (
      <Card>
        <H2>Sin permisos</H2>
        <p className="mt-2 text-sm text-slate-700">
          Tu cuenta no tiene acceso a este espacio. Verifica tus permisos con la administración de la institución.
        </p>
        <div className="mt-3 flex flex-wrap items-center gap-2">
          <Button variant="ghost" onClick={() => runAuth(logout)}>Cerrar sesión</Button>
          <Badge>{user.email}</Badge>
          {(grant?.roles ?? []).some(role => role === "teacher" || role === "superadmin") ? <Link href="/admin" className="platform-link bg-slate-100">Volver a mi panel</Link> : grant?.roles.includes("expert") && platformFeatures.expertReview ? <Link href="/expert" className="platform-link bg-slate-100">Volver a mi revisión</Link> : null}
          <Link href="/participar" className="platform-link bg-slate-100">Participar con un código</Link>
        </div>
        {authError ? <p role="alert" className="mt-3 text-rose-700">{authError}</p> : null}
      </Card>
    );
  }

  return (
    <div className="space-y-4">
      <div className="platform-chrome flex flex-wrap items-center justify-between gap-3">
        <div className="min-w-0 break-words text-sm text-slate-600">
          <span className="font-medium text-slate-900">{user.email}</span>{" "}
          <span className="ml-2">({roles.map(roleLabel).join(", ")})</span>
        </div>
        <Button variant="ghost" onClick={() => runAuth(logout)}>Cerrar sesión</Button>
      </div>
      {authError ? <p role="alert" className="text-rose-700">{authError}</p> : null}
      <WorkspaceNavigation roles={roles} />
      {children}
    </div>
  );
}
