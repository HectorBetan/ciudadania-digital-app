"use client";

import React from "react";
import { collection, doc, getDocs, setDoc } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { AuthGate, useAuth } from "@/components/auth";
import { Card, H1, H2, Label, Input, Button, Badge } from "@/components/ui";
import { roleLabel, validRoleGrant, type AppRole } from "@/lib/roles";
import { platformFeatures } from "@/lib/platformFeatures";

type InstitutionRow = { id: string; name?: string };
type GrantRow = { email: string; roles: AppRole[]; institutionIds: string[]; invalid: boolean };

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
  const [loadingLists, setLoadingLists] = React.useState(true);
  const [loadError, setLoadError] = React.useState("");
  const [saving, setSaving] = React.useState<"institution" | "grant">();
  const writeInProgress = React.useRef(false);
  const [note, setNote] = React.useState<string | null>(null);

  const loadAdminLists = async () => {
    setLoadingLists(true); setLoadError("");
    try {
      if (isSuper) {
        const [instSnap, grantsSnap] = await Promise.all([
          getDocs(collection(db, "institutions")),
          getDocs(collection(db, "role_grants")),
        ]);
        const instRows = instSnap.docs
          .map((d) => ({ id: d.id, name: typeof d.data().name === "string" ? d.data().name as string : undefined }))
          .sort((a, b) => a.id.localeCompare(b.id));
        const grantRows = grantsSnap.docs
          .map((d): GrantRow => {
            const data: unknown = d.data();
            return validRoleGrant(data)
              ? { email: d.id, roles: data.roles, institutionIds: data.institutionIds, invalid: false }
              : { email: d.id, roles: [], institutionIds: [], invalid: true };
          })
          .sort((a, b) => a.email.localeCompare(b.email));
        setInstitutions(instRows);
        setGrants(grantRows);
      } else {
        setInstitutions(grantedInstIds.map((id) => ({ id })));
        setGrants([]);
        if (!institutionIds && grantedInstIds.length) setInstitutionIds(grantedInstIds.join(", "));
      }
    } catch {
      setInstitutions([]); setGrants([]);
      setLoadError("No se pudo consultar el registro. Comprueba la conexión y vuelve a cargarlo.");
    } finally {
      setLoadingLists(false);
    }
  };

  React.useEffect(() => {
    loadAdminLists();
  }, [isSuper, grantedInstIds.join(",")]);

  const createInstitution = async () => {
    if (writeInProgress.current) return;
    const id = instId.trim();
    if (!/^[A-Za-z0-9_-]{1,120}$/.test(id)) return setNote("Escribe un código de institución con letras, números, guion o guion bajo.");
    if (!isSuper) return setNote("Solo la administración puede crear instituciones.");
    writeInProgress.current = true; setSaving("institution");
    try {
      await setDoc(doc(db, "institutions", id), { name: instName.trim() || id }, { merge: true });
      setNote("Institución guardada."); await loadAdminLists();
    } catch { setNote("No se pudo guardar la institución. Comprueba la conexión y vuelve a intentarlo."); }
    finally { writeInProgress.current = false; setSaving(undefined); }
  };

  const upsertGrant = async () => {
    if (writeInProgress.current) return;
    if (!platformFeatures.expertReview && (!isSuper || roles.expert)) return setNote("La asignación de expertos está reservada para una fase futura.");
    const em = email.trim().toLowerCase();
    if (!/^[^\s/@]+@[^\s/]+\.[^\s/]+$/.test(em)) return setNote("Escribe un correo válido para la cuenta autorizada.");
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
    if (!rs.length) return setNote("Selecciona al menos un perfil de acceso.");
    if ((!insts.length && !rs.includes("superadmin")) || insts.some(id => !/^[A-Za-z0-9_-]{1,120}$/.test(id))) return setNote("Asigna al menos una institución con un código válido.");
    writeInProgress.current = true; setSaving("grant");
    try {
      await setDoc(doc(db, "role_grants", em), { roles: rs, institutionIds: insts }, { merge: true });
      setNote(isSuper ? "Permisos actualizados." : "Experto registrado. Para modificar un acceso existente, contacta al superadmin.");
      await loadAdminLists();
    } catch { setNote(isSuper ? "No se pudieron guardar los permisos. Comprueba la conexión y vuelve a intentarlo." : "No se pudo guardar. Un docente solo puede crear un experto nuevo en sus instituciones; no puede reemplazar permisos existentes. Revisa también la conexión."); }
    finally { writeInProgress.current = false; setSaving(undefined); }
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

  if (!isSuper && !platformFeatures.expertReview) return <main><Card className="space-y-3"><H1>Funcionalidad histórica no disponible</H1><p>La revisión experta está fuera del flujo actual. Usa el pretest y postest de investigación o consulta a la administración para permisos docentes.</p></Card></main>;

  return (
    <main className="space-y-4">
      <Card>
        <H1>{isSuper ? "Instituciones y permisos" : "Invitar expertos"}</H1>
        <p className="mt-2 text-sm text-slate-700">
          La administración crea instituciones y asigna los perfiles de acceso. Los docentes pueden registrar expertos nuevos para sus instituciones.
        </p>
        <p className="mt-2 text-xs text-slate-600">
          Puedes registrar varios docentes de la misma institución usando el
          mismo código de institución, por ejemplo <code>GV_PAP</code>.
        </p>
        {!isSuper ? (
          <p className="mt-2 text-sm text-slate-600">Registra el correo Google del experto y sus instituciones. Para cambiar permisos ya existentes, contacta a la administración.</p>
        ) : null}
        {note ? <p role="status" className="mt-3 text-sm text-slate-700">{note}</p> : null}
      </Card>

      {isSuper ? (
      <Card>
        <H2>Crear/actualizar institución</H2>
        <form noValidate aria-busy={saving === "institution"} onSubmit={event => { event.preventDefault(); void createInstitution(); }}>
        <div className="mt-3 grid grid-cols-1 md:grid-cols-2 gap-3">
          <div>
            <Label htmlFor="institution-code">Código de institución</Label>
            <Input
              id="institution-code"
              maxLength={120}
              value={instId}
              onChange={(e) => setInstId(e.target.value)}
              placeholder="Ej: GV_PAP"
            />
          </div>
          <div>
            <Label htmlFor="institution-name">Nombre (opcional)</Label>
            <Input
              id="institution-name"
              value={instName}
              onChange={(e) => setInstName(e.target.value)}
              placeholder="Institución Educativa ..."
            />
          </div>
        </div>
        <div className="mt-3">
          <Button type="submit" disabled={!!saving}>{saving === "institution" ? "Guardando…" : "Guardar institución"}</Button>
        </div>
        </form>
      </Card>
      ) : null}

      <Card>
        <H2>{isSuper ? "Asignar permisos" : "Registrar experto"}</H2>
        <form noValidate aria-busy={saving === "grant"} onSubmit={event => { event.preventDefault(); void upsertGrant(); }}>
        <div className="mt-3 grid grid-cols-1 md:grid-cols-2 gap-3">
          <div>
            <Label htmlFor="grant-email">Correo de la cuenta Google</Label>
            <Input
              id="grant-email"
              type="email"
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="docente@dominio.com"
            />
          </div>
          <div>
            <Label htmlFor="grant-institutions">Códigos de institución (separados por coma)</Label>
            <Input
              id="grant-institutions"
              value={institutionIds}
              onChange={(e) => setInstitutionIds(e.target.value)}
              placeholder="GV_PAP, OTRA_INST"
            />
          </div>
        </div>

        {isSuper ? <div className="mt-3 flex flex-wrap gap-3 text-sm">
          <label className="flex items-center gap-2">
            <input
              type="checkbox"
              checked={isSuper && roles.teacher}
              disabled={!isSuper}
              onChange={(e) =>
                setRoles((r) => ({ ...r, teacher: e.target.checked }))
              }
            />{" "}
            Docente
          </label>
          {platformFeatures.expertReview ? <label className="flex items-center gap-2">
            <input
              type="checkbox"
              checked={isSuper ? roles.expert : true}
              disabled={!isSuper}
              onChange={(e) =>
                setRoles((r) => ({ ...r, expert: e.target.checked }))
              }
            />{" "}
            Experto
          </label> : null}
          <label className="flex items-center gap-2">
            <input
              type="checkbox"
              checked={isSuper && roles.superadmin}
              disabled={!isSuper}
              onChange={(e) =>
                setRoles((r) => ({ ...r, superadmin: e.target.checked }))
              }
            />{" "}
            Administración
          </label>
        </div> : <p className="mt-3 text-sm text-slate-600">Perfil de acceso: experto.</p>}

        <div className="mt-3">
          <Button type="submit" disabled={!!saving}>{saving === "grant" ? "Guardando…" : isSuper ? "Guardar permisos" : "Registrar experto"}</Button>
        </div>
        </form>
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

        {loadError ? <p role="alert" className="mt-4 text-rose-800">{loadError}</p> : loadingLists ? <p role="status" className="mt-4">Cargando registro…</p> : <div className={`mt-4 grid grid-cols-1 ${isSuper ? "lg:grid-cols-2" : ""} gap-4`}>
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
                  <div className="font-semibold break-words">{i.id}</div>
                  {isSuper ? <div className="text-slate-600 break-words">{i.name ?? "Sin nombre registrado"}</div> : null}
                </div>
              ))}
              {!institutions.length ? (
                <p className="text-sm text-slate-600">
                  No hay instituciones cargadas.
                </p>
              ) : null}
            </div>
          </div>

          {isSuper ? <div className="min-w-0">
            <h3 className="text-sm font-semibold text-slate-900">
              Permisos asignados
            </h3>
            <div className="mt-2 space-y-2">
              {grants.map((g) => (
                <div
                  key={g.email}
                  className="rounded-xl border border-slate-200 p-3 text-sm"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="min-w-0 font-semibold break-all">{g.email}</div>
                    <Button variant="ghost" onClick={() => fillGrant(g)}>
                      Editar
                    </Button>
                  </div>
                  {g.invalid ? <p className="mt-2 text-sm text-amber-800">Permisos incompletos. Revisa los perfiles y las instituciones antes de guardar.</p> : null}
                  <div className="mt-2 flex flex-wrap gap-2 text-xs">
                    {g.roles.map((r) => (
                      <Badge key={r}>{roleLabel(r)}</Badge>
                    ))}
                    {(g.institutionIds ?? []).map((id) => (
                      <Badge key={id}>{id}</Badge>
                    ))}
                  </div>
                </div>
              ))}
              {!grants.length ? (
                <p className="text-sm text-slate-600">
                  Aún no hay permisos asignados.
                </p>
              ) : null}
            </div>
          </div> : null}
        </div>}
      </Card>
    </main>
  );
}
