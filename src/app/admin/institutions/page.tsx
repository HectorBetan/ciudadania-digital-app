"use client";

import React from "react";
import { collection, doc, getDocs, setDoc } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { AuthGate, useAuth } from "@/components/auth";
import { Card, H1, H2, Label, Input, Button, Badge } from "@/components/ui";

type InstitutionRow = { id: string; name?: string };
type GrantRow = { email: string; roles?: string[]; institutionIds?: string[] };

export default function InstitutionsPage() {
  return (
    <AuthGate requireRoles={["superadmin", "teacher"]}>
      <Inner />
    </AuthGate>
  );
}

function Inner() {
  const { grant } = useAuth();
  const isSuper = (grant?.roles ?? []).includes("superadmin");
  const grantedInstIds = grant?.institutionIds ?? [];
  const [instId, setInstId] = React.useState("");
  const [instName, setInstName] = React.useState("");
  const [email, setEmail] = React.useState("");
  const [institutionIds, setInstitutionIds] = React.useState("");
  const [roles, setRoles] = React.useState<{
    superadmin: boolean;
    teacher: boolean;
    expert: boolean;
  }>({
    superadmin: false,
    teacher: true,
    expert: false,
  });
  const [institutions, setInstitutions] = React.useState<InstitutionRow[]>([]);
  const [grants, setGrants] = React.useState<GrantRow[]>([]);
  const [loadingLists, setLoadingLists] = React.useState(false);
  const [note, setNote] = React.useState<string | null>(null);

  const loadAdminLists = async () => {
    setLoadingLists(true);
    try {
      if (isSuper) {
        const [instSnap, grantsSnap] = await Promise.all([
          getDocs(collection(db, "institutions")),
          getDocs(collection(db, "role_grants")),
        ]);
        const instRows = instSnap.docs
          .map((d) => ({ id: d.id, ...(d.data() as any) }))
          .sort((a, b) => a.id.localeCompare(b.id));
        const grantRows = grantsSnap.docs
          .map((d) => ({ email: d.id, ...(d.data() as any) }))
          .sort((a, b) => a.email.localeCompare(b.email));
        setInstitutions(instRows);
        setGrants(grantRows);
      } else {
        setInstitutions(grantedInstIds.map((id) => ({ id })));
        setGrants([]);
        if (!institutionIds && grantedInstIds.length) setInstitutionIds(grantedInstIds.join(", "));
      }
    } catch {
      setNote(
        "No se pudieron cargar instituciones/roles. Revisa las reglas de Firestore publicadas.",
      );
    } finally {
      setLoadingLists(false);
    }
  };

  React.useEffect(() => {
    loadAdminLists();
  }, [isSuper, grantedInstIds.join(",")]);

  const createInstitution = async () => {
    const id = instId.trim();
    if (!id) return setNote("InstId requerido.");
    if (!isSuper) return setNote("Solo superadmin puede crear instituciones raíz.");
    await setDoc(
      doc(db, "institutions", id),
      { name: instName.trim() || id },
      { merge: true },
    );
    setNote("✅ Institución guardada.");
    await loadAdminLists();
  };

  const upsertGrant = async () => {
    const em = email.trim().toLowerCase();
    if (!em) return setNote("Email requerido.");
    const insts = institutionIds
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);
    let rs = Object.entries(roles)
      .filter(([_, v]) => v)
      .map(([k]) => k);
    if (!isSuper) {
      rs = ["expert"];
      const allowed = insts.every((id) => grantedInstIds.includes(id));
      if (!allowed) return setNote("Solo puedes asignar expertos a tus instituciones asociadas.");
    }
    try {
      await setDoc(doc(db, "role_grants", em), { roles: rs, institutionIds: insts }, { merge: true });
      setNote(isSuper ? "Permisos actualizados." : "Experto registrado. Para modificar un acceso existente, contacta al superadmin.");
      await loadAdminLists();
    } catch { setNote("No se pudo guardar. Un docente solo puede crear un experto nuevo en sus instituciones; no puede reemplazar permisos existentes. Revisa también la conexión."); }
  };

  const fillGrant = (g: GrantRow) => {
    setEmail(g.email);
    setInstitutionIds((g.institutionIds ?? []).join(", "));
    setRoles({
      teacher: (g.roles ?? []).includes("teacher"),
      expert: (g.roles ?? []).includes("expert"),
      superadmin: (g.roles ?? []).includes("superadmin"),
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <main className="space-y-4">
      <Card>
        <H1>Instituciones y roles</H1>
        <p className="mt-2 text-sm text-slate-700">
Superadmin puede crear instituciones y asignar cualquier rol. Docente admin puede registrar expertos para sus instituciones en{" "}
          <code className="text-xs">role_grants</code>.
        </p>
        <p className="mt-2 text-xs text-slate-600">
          Puedes registrar varios docentes de la misma institución usando el
          mismo <code>institutionId</code>, por ejemplo <code>GV_PAP</code>.
        </p>
        {!isSuper ? (
          <p className="mt-2 text-xs text-amber-700">Como docente admin, aquí solo puedes crear usuarios expertos asociados a tus instituciones. Los expertos ingresan con Google/Firebase y califican ítems desde el portal de expertos.</p>
        ) : null}
        {note ? <p className="mt-3 text-sm text-emerald-700">{note}</p> : null}
      </Card>

      {isSuper ? (
      <Card>
        <H2>Crear/actualizar institución</H2>
        <div className="mt-3 grid grid-cols-1 md:grid-cols-2 gap-3">
          <div>
            <Label>instId</Label>
            <Input
              value={instId}
              onChange={(e) => setInstId(e.target.value)}
              placeholder="Ej: GV_PAP"
            />
          </div>
          <div>
            <Label>Nombre (opcional)</Label>
            <Input
              value={instName}
              onChange={(e) => setInstName(e.target.value)}
              placeholder="Institución Educativa ..."
            />
          </div>
        </div>
        <div className="mt-3">
          <Button onClick={createInstitution}>Guardar institución</Button>
        </div>
      </Card>
      ) : null}

      <Card>
        <H2>{isSuper ? "Asignar roles" : "Registrar experto"}</H2>
        <div className="mt-3 grid grid-cols-1 md:grid-cols-2 gap-3">
          <div>
            <Label>Email</Label>
            <Input
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="docente@dominio.com"
            />
          </div>
          <div>
            <Label>Instituciones (separadas por coma)</Label>
            <Input
              value={institutionIds}
              onChange={(e) => setInstitutionIds(e.target.value)}
              placeholder="GV_PAP, OTRA_INST"
            />
          </div>
        </div>

        <div className="mt-3 flex flex-wrap gap-3 text-sm">
          <label className="flex items-center gap-2">
            <input
              type="checkbox"
              checked={isSuper && roles.teacher}
              disabled={!isSuper}
              onChange={(e) =>
                setRoles((r) => ({ ...r, teacher: e.target.checked }))
              }
            />{" "}
            Teacher
          </label>
          <label className="flex items-center gap-2">
            <input
              type="checkbox"
              checked={isSuper ? roles.expert : true}
              disabled={!isSuper}
              onChange={(e) =>
                setRoles((r) => ({ ...r, expert: e.target.checked }))
              }
            />{" "}
            Expert
          </label>
          <label className="flex items-center gap-2">
            <input
              type="checkbox"
              checked={isSuper && roles.superadmin}
              disabled={!isSuper}
              onChange={(e) =>
                setRoles((r) => ({ ...r, superadmin: e.target.checked }))
              }
            />{" "}
            Superadmin
          </label>
        </div>

        <div className="mt-3">
          <Button onClick={upsertGrant}>Guardar role_grant</Button>
        </div>
      </Card>

      <Card>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <H2>Registro actual</H2>
          <Button
            variant="ghost"
            onClick={loadAdminLists}
            disabled={loadingLists}
          >
            {loadingLists ? "Cargando…" : "Recargar"}
          </Button>
        </div>

        <div className="mt-4 grid grid-cols-1 lg:grid-cols-2 gap-4">
          <div>
            <h3 className="text-sm font-semibold text-slate-900">
              Instituciones
            </h3>
            <div className="mt-2 space-y-2">
              {institutions.map((i) => (
                <div
                  key={i.id}
                  className="rounded-xl border border-slate-200 p-3 text-sm"
                >
                  <div className="font-semibold">{i.id}</div>
                  <div className="text-slate-600">
                    {i.name ?? "Sin nombre registrado"}
                  </div>
                </div>
              ))}
              {!institutions.length ? (
                <p className="text-sm text-slate-600">
                  No hay instituciones cargadas.
                </p>
              ) : null}
            </div>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-slate-900">
              Roles asignados
            </h3>
            <div className="mt-2 space-y-2">
              {grants.map((g) => (
                <div
                  key={g.email}
                  className="rounded-xl border border-slate-200 p-3 text-sm"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="font-semibold">{g.email}</div>
                    <Button variant="ghost" onClick={() => fillGrant(g)}>
                      Editar
                    </Button>
                  </div>
                  <div className="mt-2 flex flex-wrap gap-2 text-xs">
                    {(g.roles ?? []).map((r) => (
                      <Badge key={r}>{r}</Badge>
                    ))}
                    {(g.institutionIds ?? []).map((id) => (
                      <Badge key={id}>{id}</Badge>
                    ))}
                  </div>
                </div>
              ))}
              {!grants.length ? (
                <p className="text-sm text-slate-600">
                  No hay role_grants cargados.
                </p>
              ) : null}
            </div>
          </div>
        </div>
      </Card>
    </main>
  );
}
