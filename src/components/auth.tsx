"use client";

import React from "react";
import { GoogleAuthProvider, signInWithPopup, signOut, onAuthStateChanged, User } from "firebase/auth";
import { doc, getDoc } from "firebase/firestore";
import { auth, db } from "@/lib/firebase";
import type { RoleGrant } from "@/lib/types";
import { Button, Card, H2, Badge } from "@/components/ui";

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
        const grant = snap.exists() ? (snap.data() as RoleGrant) : null;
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

  const logout = async () => { await signOut(auth); };

  return { ...state, login, logout };
}

export function AuthGate({ children, requireRoles }: { children: React.ReactNode; requireRoles: ("superadmin"|"teacher"|"expert")[] }) {
  const { user, loading, grant, login, logout } = useAuth();

  if (loading) return <Card>Verificando acceso…</Card>;

  if (!user) {
    return (
      <Card>
        <H2>Acceso</H2>
        <p className="mt-2 text-sm text-slate-700">Inicia sesión con tu cuenta autorizada para continuar.</p>
        <div className="mt-3"><Button onClick={login}>Iniciar sesión con Google</Button></div>
      </Card>
    );
  }

  const roles = grant?.roles ?? [];
  const ok = roles.some(r => requireRoles.includes(r));
  if (!ok) {
    return (
      <Card>
        <H2>Sin permisos</H2>
        <p className="mt-2 text-sm text-slate-700">
          Tu cuenta no tiene permisos asignados en <code className="text-xs">role_grants/{user.email?.toLowerCase()}</code>.
        </p>
        <div className="mt-3 flex gap-2 items-center">
          <Button variant="ghost" onClick={logout}>Cerrar sesión</Button>
          <Badge>{user.email}</Badge>
        </div>
      </Card>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div className="text-sm text-slate-600">
          <span className="font-medium text-slate-900">{user.email}</span>{" "}
          <span className="ml-2">({roles.join(", ")})</span>
        </div>
        <Button variant="ghost" onClick={logout}>Cerrar sesión</Button>
      </div>
      {children}
    </div>
  );
}
