"use client";

import React from "react";
import Link from "next/link";
import { collection, doc, getDocs, setDoc, updateDoc, serverTimestamp } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { AuthGate, useAuth } from "@/components/auth";
import { Badge, Button, Card, Divider, H1, H2, Input, Label, Textarea } from "@/components/ui";
import {
  DEFAULT_VALIDATION_THRESHOLD,
  InstrumentItemDoc,
  InstrumentModule,
  clampThreshold,
  getInstrumentSettings,
  instrumentItemDocId,
  itemIsVisibleForStudents,
  listInstrumentItems,
  recalculateAllItemValidation,
  saveInstrumentThreshold,
  seedBaseInstrumentItems,
} from "@/lib/instruments";
import { PCDE_RESERVED_NOTE, RESEARCH_SCOPE } from "@/lib/researchConfig";
import type { Cycle, DilemmaForm } from "@/lib/types";

const modules: InstrumentModule[] = ["cdec", "dilemmas", "pcde"];
const cycles: Cycle[] = ["45", "23"];

function emptyDraft(instId: string): Partial<InstrumentItemDoc> {
  return {
    instId,
    module: "cdec",
    cycle: "45",
    itemId: "",
    text: "",
    active: true,
    includeInThesis: true,
    source: "custom",
    order: 999,
    cdecVersionEligibility: ["full"],
    dilemmaForms: ["A"],
    questions: [
      "¿Qué harías tú en ese momento?",
      "¿Por qué harías eso?",
      "¿Cómo ayudarías a resolver la situación?",
    ],
    codes: [],
  };
}

function splitCsv(value: string) {
  return value.split(",").map((x) => x.trim()).filter(Boolean);
}

function selectClass() {
  return "mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm";
}

export default function InstrumentsPage() {
  return (
    <AuthGate requireRoles={["teacher", "superadmin"]}>
      <Inner />
    </AuthGate>
  );
}

function Inner() {
  const { grant, user } = useAuth();
  const isSuper = (grant?.roles ?? []).includes("superadmin");
  const grantedInstOptions = grant?.institutionIds ?? [];
  const [instOptions, setInstOptions] = React.useState<string[]>(grantedInstOptions);
  const [instId, setInstId] = React.useState(grantedInstOptions[0] ?? "");
  const [threshold, setThreshold] = React.useState(DEFAULT_VALIDATION_THRESHOLD);
  const [items, setItems] = React.useState<InstrumentItemDoc[]>([]);
  const [filterModule, setFilterModule] = React.useState<InstrumentModule>("cdec");
  const [filterCycle, setFilterCycle] = React.useState<Cycle>("45");
  const [showReservedPcde, setShowReservedPcde] = React.useState(false);
  const [draft, setDraft] = React.useState<Partial<InstrumentItemDoc>>(() => emptyDraft(instId));
  const [formsText, setFormsText] = React.useState("A");
  const [questionsText, setQuestionsText] = React.useState((emptyDraft(instId).questions ?? []).join("\n"));
  const [codesText, setCodesText] = React.useState("");
  const [versionsText, setVersionsText] = React.useState("full");
  const [note, setNote] = React.useState<string | null>(null);
  const [loading, setLoading] = React.useState(false);

  React.useEffect(() => {
    (async () => {
      if (isSuper) {
        const snap = await getDocs(collection(db, "institutions"));
        const ids = snap.docs.map((d) => d.id).sort((a, b) => a.localeCompare(b));
        setInstOptions(ids);
        if (!instId && ids.length) setInstId(ids[0]!);
      } else {
        setInstOptions(grantedInstOptions);
        if (!instId && grantedInstOptions.length) setInstId(grantedInstOptions[0]!);
      }
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isSuper, grantedInstOptions.join("|")]);

  const load = React.useCallback(async () => {
    if (!instId) return;
    setLoading(true);
    try {
      const [settings, rows] = await Promise.all([getInstrumentSettings(instId), listInstrumentItems(instId)]);
      setThreshold(settings.validationThreshold);
      setItems(rows);
      setDraft((d) => ({ ...emptyDraft(instId), ...d, instId }));
    } catch {
      setNote("No se pudo cargar el banco dinámico. Revisa permisos/reglas de Firestore.");
    } finally {
      setLoading(false);
    }
  }, [instId]);

  React.useEffect(() => { load(); }, [load]);

  const saveThreshold = async () => {
    if (!instId) return;
    await saveInstrumentThreshold(instId, threshold, user?.email);
    await recalculateAllItemValidation(instId);
    setNote(`✅ Umbral guardado en ${clampThreshold(threshold)}%. Se recalculó la visibilidad estudiantil.`);
    await load();
  };

  const seed = async () => {
    if (!instId) return;
    setLoading(true);
    try {
      const count = await seedBaseInstrumentItems(instId, user?.email);
      setNote(`✅ Banco base sembrado/actualizado: ${count} ítems. PCDE quedó reservado.`);
      await load();
    } finally {
      setLoading(false);
    }
  };

  const recalc = async () => {
    if (!instId) return;
    setLoading(true);
    try {
      await recalculateAllItemValidation(instId);
      setNote("✅ Porcentajes de validación recalculados con las revisiones expertas actuales.");
      await load();
    } finally {
      setLoading(false);
    }
  };

  const fill = (item: InstrumentItemDoc) => {
    setDraft(item);
    setFormsText((item.dilemmaForms ?? []).join(", "));
    setQuestionsText((item.questions ?? []).join("\n"));
    setCodesText((item.codes ?? []).join(", "));
    setVersionsText((item.cdecVersionEligibility ?? []).join(", "));
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const newItem = () => {
    const d = emptyDraft(instId);
    d.module = filterModule;
    d.cycle = filterCycle;
    d.includeInThesis = filterModule !== "pcde";
    d.reserved = filterModule === "pcde";
    setDraft(d);
    setFormsText("A");
    setQuestionsText((d.questions ?? []).join("\n"));
    setCodesText("");
    setVersionsText("full");
  };

  const saveItem = async () => {
    if (!instId) return setNote("Selecciona institución.");
    const module = (draft.module ?? "cdec") as InstrumentModule;
    const cycle = (draft.cycle ?? "45") as Cycle;
    const itemId = (draft.itemId ?? "").trim();
    if (!itemId) return setNote("El itemId es obligatorio.");
    if (!(draft.text ?? "").trim() && module !== "dilemmas") return setNote("El texto es obligatorio.");

    const id = instrumentItemDocId(module, cycle, itemId);
    const payload: InstrumentItemDoc = {
      id,
      instId,
      module,
      cycle,
      itemId,
      text: (draft.text ?? draft.title ?? itemId).trim(),
      active: draft.active !== false,
      includeInThesis: module === "pcde" ? false : draft.includeInThesis !== false,
      reserved: module === "pcde" ? true : !!draft.reserved,
      source: draft.source ?? "custom",
      order: Number(draft.order ?? 999),
      domain: draft.domain?.trim() || undefined,
      subscaleId: draft.subscaleId?.trim() || undefined,
      subscaleName: draft.subscaleName?.trim() || undefined,
      cdecVersionEligibility: module === "cdec" ? splitCsv(versionsText).filter((v) => v === "full" || v === "short") as any : undefined,
      title: draft.title?.trim() || undefined,
      block: draft.block?.trim() || undefined,
      situation23: draft.situation23?.trim() || undefined,
      situation45: draft.situation45?.trim() || undefined,
      questions: module === "dilemmas" ? questionsText.split("\n").map((x) => x.trim()).filter(Boolean) : undefined,
      codes: module === "dilemmas" ? splitCsv(codesText) : undefined,
      dilemmaForms: module === "dilemmas" ? splitCsv(formsText).filter((x) => x === "A" || x === "B") as DilemmaForm[] : undefined,
      options: draft.options,
      inputType: draft.inputType,
      section: draft.section,
      sectionTitle: draft.sectionTitle,
      validation: draft.validation,
      createdAt: draft.createdAt ?? serverTimestamp(),
      updatedAt: serverTimestamp(),
      createdByRole: draft.createdByRole ?? "authenticated",
      updatedByRole: "authenticated",
    };
    Object.keys(payload).forEach((k) => (payload as any)[k] === undefined ? delete (payload as any)[k] : null);
    await setDoc(doc(db, "institutions", instId, "instrument_items", id), payload, { merge: true });
    setNote("✅ Ítem guardado. Recuerda que solo será visible para estudiantes si supera el umbral vigente.");
    await recalculateAllItemValidation(instId);
    await load();
  };

  const setActive = async (item: InstrumentItemDoc, active: boolean) => {
    await updateDoc(doc(db, "institutions", instId, "instrument_items", item.id), {
      active,
      updatedAt: serverTimestamp(),
      updatedByRole: user?.email ? "authenticated" : null,
    });
    setNote(active ? "Ítem restaurado." : "Ítem archivado. No se mostrará a estudiantes ni al portal de expertos.");
    await load();
  };

  const visibleItems = items.filter((it) => {
    if (it.module !== filterModule || it.cycle !== filterCycle) return false;
    if (it.module === "pcde" && !showReservedPcde) return false;
    return true;
  });

  const studentVisibleCount = visibleItems.filter((it) => itemIsVisibleForStudents(it, threshold)).length;
  const thesisItems = items.filter((it) => it.module !== "pcde" && it.includeInThesis !== false);
  const activeThesisItems = thesisItems.filter((it) => it.active !== false);
  const readyThesisItems = activeThesisItems.filter((it) => itemIsVisibleForStudents(it, threshold));
  const noReviewItems = activeThesisItems.filter((it) => (it.validation?.reviewCount ?? 0) === 0);
  const underThresholdItems = activeThesisItems.filter((it) => (it.validation?.reviewCount ?? 0) > 0 && !itemIsVisibleForStudents(it, threshold));
  const archivedThesisItems = thesisItems.filter((it) => it.active === false);

  return (
    <main className="space-y-4">
      <Card>
        <H1>Banco dinámico del instrumento</H1>
        <p className="mt-2 text-sm text-slate-700">
          Administra ítems CDEC-P y dilemas desde Firestore. Los expertos revisan todos los ítems activos, pero los estudiantes solo ven los que alcanzan el umbral de validación configurado. Desde v1.8.0, cada sesión nueva congela un snapshot del instrumento aplicado.
        </p>
        <p className="mt-2 text-xs text-slate-600">
          Alcance tesis: {RESEARCH_SCOPE.thesisLabel}. {PCDE_RESERVED_NOTE}
        </p>
        <div className="mt-3 flex flex-wrap gap-2">
          <Link className="underline text-sm font-medium" href="/admin">Panel docente</Link>
          <Link className="underline text-sm font-medium" href="/expert">Portal de expertos</Link>
          <Link className="underline text-sm font-medium" href="/admin/cvi">CVI</Link>
          <Link className="underline text-sm font-medium" href="/admin/instruments/quality">Calidad / alistamiento</Link>
          <Link className="underline text-sm font-medium" href="/admin/instruments/import">Importar/exportar banco</Link>
        </div>
        {note ? <p className="mt-3 text-sm text-emerald-700">{note}</p> : null}
      </Card>

      <Card>
        <H2>Configuración de institución</H2>
        <div className="mt-3 grid grid-cols-1 md:grid-cols-3 gap-3">
          <div>
            <Label>Institución</Label>
            <select className={selectClass()} value={instId} onChange={(e) => setInstId(e.target.value)}>
              <option value="">— Selecciona —</option>
              {instOptions.map((id) => <option key={id} value={id}>{id}</option>)}
            </select>
          </div>
          <div>
            <Label>Umbral validación estudiantes (%)</Label>
            <Input type="number" min={0} max={100} value={threshold} onChange={(e) => setThreshold(Number(e.target.value))} />
            <p className="mt-1 text-xs text-slate-600">0 muestra todo; 100 exige aprobación total. Valor sugerido inicial: 50%.</p>
          </div>
          <div className="flex flex-wrap gap-2 items-end">
            <Button onClick={saveThreshold} disabled={!instId || loading}>Guardar umbral</Button>
            <Button variant="ghost" onClick={seed} disabled={!instId || loading}>Sembrar banco base</Button>
            <Button variant="ghost" onClick={recalc} disabled={!instId || loading}>Recalcular validación</Button>
          </div>
        </div>
      </Card>

      <Card>
        <H2>Estado del banco para tesis</H2>
        <p className="mt-2 text-sm text-slate-700">
          Resumen rápido de preparación del instrumento visible de tesis. No incluye PCDE porque está reservado.
        </p>
        <div className="mt-3 flex flex-wrap gap-2 text-xs">
          <Badge>Total tesis: {thesisItems.length}</Badge>
          <Badge>Activos: {activeThesisItems.length}</Badge>
          <Badge>Listos por umbral: {readyThesisItems.length}</Badge>
          <Badge>Sin revisión experta: {noReviewItems.length}</Badge>
          <Badge>Bajo umbral: {underThresholdItems.length}</Badge>
          <Badge>Archivados: {archivedThesisItems.length}</Badge>
        </div>
        <p className="mt-2 text-xs text-slate-600">
          Cuando crees una sesión, solo los ítems listos por umbral quedarán congelados en el snapshot aplicado.
        </p>
      </Card>

      <Card>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <H2>Crear o editar ítem</H2>
          <Button variant="ghost" onClick={newItem}>Nuevo con filtro actual</Button>
        </div>
        <div className="mt-3 grid grid-cols-1 md:grid-cols-3 gap-3">
          <div>
            <Label>Módulo</Label>
            <select className={selectClass()} value={draft.module ?? "cdec"} onChange={(e) => setDraft((d) => ({ ...d, module: e.target.value as InstrumentModule, includeInThesis: e.target.value !== "pcde", reserved: e.target.value === "pcde" }))}>
              {modules.map((m) => <option key={m} value={m}>{m}</option>)}
            </select>
          </div>
          <div>
            <Label>Ciclo</Label>
            <select className={selectClass()} value={draft.cycle ?? "45"} onChange={(e) => setDraft((d) => ({ ...d, cycle: e.target.value as Cycle }))}>
              <option value="45">4º–5º</option>
              <option value="23">2º–3º</option>
            </select>
          </div>
          <div>
            <Label>itemId</Label>
            <Input value={draft.itemId ?? ""} onChange={(e) => setDraft((d) => ({ ...d, itemId: e.target.value }))} placeholder="Ej: B1_49 o D15" />
          </div>
          <div>
            <Label>Orden</Label>
            <Input type="number" value={draft.order ?? 999} onChange={(e) => setDraft((d) => ({ ...d, order: Number(e.target.value) }))} />
          </div>
          <div>
            <Label>Dominio / bloque</Label>
            <Input value={draft.domain ?? draft.block ?? ""} onChange={(e) => setDraft((d) => ({ ...d, domain: e.target.value, block: e.target.value }))} />
          </div>
          <div className="flex flex-col gap-2 justify-end">
            <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={draft.active !== false} onChange={(e) => setDraft((d) => ({ ...d, active: e.target.checked }))} /> Activo</label>
            <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={draft.includeInThesis !== false && draft.module !== "pcde"} disabled={draft.module === "pcde"} onChange={(e) => setDraft((d) => ({ ...d, includeInThesis: e.target.checked }))} /> Incluir en tesis</label>
          </div>
        </div>

        <Divider />

        {(draft.module ?? "cdec") === "cdec" ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <div>
              <Label>Texto del ítem Likert</Label>
              <Textarea rows={4} value={draft.text ?? ""} onChange={(e) => setDraft((d) => ({ ...d, text: e.target.value }))} />
            </div>
            <div className="space-y-3">
              <div><Label>Subescala ID</Label><Input value={draft.subscaleId ?? ""} onChange={(e) => setDraft((d) => ({ ...d, subscaleId: e.target.value }))} /></div>
              <div><Label>Nombre subescala</Label><Input value={draft.subscaleName ?? ""} onChange={(e) => setDraft((d) => ({ ...d, subscaleName: e.target.value }))} /></div>
              <div><Label>Versiones visibles</Label><Input value={versionsText} onChange={(e) => setVersionsText(e.target.value)} placeholder="full, short" /></div>
            </div>
          </div>
        ) : null}

        {(draft.module ?? "cdec") === "dilemmas" ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <div className="space-y-3">
              <div><Label>Título</Label><Input value={draft.title ?? ""} onChange={(e) => setDraft((d) => ({ ...d, title: e.target.value, text: e.target.value }))} /></div>
              <div><Label>Formas donde aparece</Label><Input value={formsText} onChange={(e) => setFormsText(e.target.value)} placeholder="A, B" /></div>
              <div><Label>Códigos analíticos</Label><Input value={codesText} onChange={(e) => setCodesText(e.target.value)} placeholder="E, H, R" /></div>
              <div><Label>Preguntas, una por línea</Label><Textarea rows={4} value={questionsText} onChange={(e) => setQuestionsText(e.target.value)} /></div>
            </div>
            <div className="space-y-3">
              <div><Label>Situación 2º–3º</Label><Textarea rows={4} value={draft.situation23 ?? ""} onChange={(e) => setDraft((d) => ({ ...d, situation23: e.target.value }))} /></div>
              <div><Label>Situación 4º–5º</Label><Textarea rows={4} value={draft.situation45 ?? ""} onChange={(e) => setDraft((d) => ({ ...d, situation45: e.target.value, text: e.target.value }))} /></div>
            </div>
          </div>
        ) : null}

        {(draft.module ?? "cdec") === "pcde" ? (
          <div className="rounded-xl border border-amber-200 bg-amber-50 p-3 text-sm text-amber-900">
            <b>PCDE reservado:</b> este módulo se conserva para futuro, pero no se muestra en el flujo principal de tesis. Puedes conservarlo en Firestore sin activarlo en sesiones.
            <div className="mt-3"><Label>Texto PCDE</Label><Textarea rows={3} value={draft.text ?? ""} onChange={(e) => setDraft((d) => ({ ...d, text: e.target.value }))} /></div>
          </div>
        ) : null}

        <div className="mt-4 flex flex-wrap gap-2">
          <Button onClick={saveItem}>Guardar ítem</Button>
        </div>
      </Card>

      <Card>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <H2>Ítems del banco</H2>
          <Button variant="ghost" onClick={load} disabled={loading}>{loading ? "Cargando…" : "Recargar"}</Button>
        </div>
        <div className="mt-3 grid grid-cols-1 md:grid-cols-4 gap-3">
          <div><Label>Módulo</Label><select className={selectClass()} value={filterModule} onChange={(e) => setFilterModule(e.target.value as InstrumentModule)}>{modules.map((m) => <option key={m} value={m}>{m}</option>)}</select></div>
          <div><Label>Ciclo</Label><select className={selectClass()} value={filterCycle} onChange={(e) => setFilterCycle(e.target.value as Cycle)}>{cycles.map((c) => <option key={c} value={c}>{c === "45" ? "4º–5º" : "2º–3º"}</option>)}</select></div>
          <div className="flex items-end"><label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={showReservedPcde} onChange={(e) => setShowReservedPcde(e.target.checked)} /> Mostrar PCDE reservado</label></div>
          <div className="flex flex-wrap items-end gap-2"><Badge>Total: {visibleItems.length}</Badge><Badge>Visibles estudiantes: {studentVisibleCount}</Badge></div>
        </div>

        <div className="mt-4 space-y-3">
          {visibleItems.map((it) => {
            const pct = it.validation?.percent ?? 0;
            const isVisible = itemIsVisibleForStudents(it, threshold);
            return (
              <div key={it.id} className="rounded-2xl border border-slate-200 bg-white p-4 text-sm">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <div className="font-bold">{it.itemId} — {it.title ?? it.text.slice(0, 80)}</div>
                    <p className="mt-1 text-slate-700 whitespace-pre-wrap">{it.module === "dilemmas" ? (it.situation45 ?? it.situation23 ?? it.text) : it.text}</p>
                    <div className="mt-2 flex flex-wrap gap-2 text-xs">
                      <Badge>{it.module}</Badge><Badge>{it.cycle}</Badge><Badge>{it.active === false ? "archivado" : "activo"}</Badge>
                      <Badge>validación {pct}%</Badge><Badge>{it.validation?.reviewCount ?? 0} experto(s)</Badge>
                      <Badge>{isVisible ? "visible a estudiantes" : "no visible a estudiantes"}</Badge>
                      {it.reserved ? <Badge>reservado</Badge> : null}
                    </div>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <Button variant="ghost" onClick={() => fill(it)}>Editar</Button>
                    {it.active === false ? <Button variant="ghost" onClick={() => setActive(it, true)}>Restaurar</Button> : <Button variant="danger" onClick={() => setActive(it, false)}>Archivar</Button>}
                  </div>
                </div>
              </div>
            );
          })}
          {!visibleItems.length ? <p className="text-sm text-slate-600">No hay ítems para este filtro. Puedes sembrar el banco base o crear uno nuevo.</p> : null}
        </div>
      </Card>
    </main>
  );
}
