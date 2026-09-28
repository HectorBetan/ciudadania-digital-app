"use client";

import React from "react";
import { api } from "@/lib/apiClient";
import { useSearchParams } from "next/navigation";
import { collection, doc, getDocs, query, setDoc, where, serverTimestamp } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { useAuth, AuthGate } from "@/components/auth";
import { Card, H1, H2, Label, Button, Badge, Divider, Textarea } from "@/components/ui";
import { downloadText, csvCell } from "@/lib/csv";
import { loadReviewItemsForExpert, recalculateItemValidation, type InstrumentModule } from "@/lib/instruments";
import type { Cycle } from "@/lib/types";
import {
  buildExpertReviewMap,
  expertReviewKey,
  hasCompleteExpertReview,
  loadExpertReviewsForInstitution,
  reviewHasLowScore,
  type ExpertReviewDoc,
} from "@/lib/expertProgress";

type ReviewDoc = ExpertReviewDoc & {
  instId: string;
  module: InstrumentModule;
  cycle: Cycle;
  itemId: string;
  itemText: string;
  clarity: number;
  relevance: number;
  representativeness: number;
  recommendation: "conservar" | "ajustar" | "revisar" | "reubicar" | "eliminar";
  expertEmail: string;
  createdAt: any;
};

type ReviewFilter = "pending" | "completed" | "all" | "low";

type ReviewItem = {
  itemId: string;
  text: string;
  validation?: {
    percent?: number;
    reviewCount?: number;
    studentVisible?: boolean;
  };
};

const recOptions: ReviewDoc["recommendation"][] = ["conservar", "ajustar", "revisar", "reubicar", "eliminar"];

export default function ExpertReviewPage() {
  return (
    <AuthGate requireRoles={["expert", "superadmin", "teacher"]}>
      <Inner />
    </AuthGate>
  );
}

function parseFilter(value: string | null): ReviewFilter {
  return value === "completed" || value === "all" || value === "low" ? value : "pending";
}

function scoreLabel(value?: number) {
  if (!value) return "—";
  if (value === 1) return "1 - Muy bajo";
  if (value === 2) return "2 - Bajo";
  if (value === 3) return "3 - Adecuado";
  return "4 - Alto";
}

function Inner() {
  const sp = useSearchParams();
  const instId = sp.get("inst") ?? "";
  const requestedModule = (sp.get("module") as InstrumentModule | null) ?? "cdec";
  const module: InstrumentModule = requestedModule === "dilemmas" ? "dilemmas" : "cdec";
  const cycle = ((sp.get("cycle") as Cycle | null) ?? "45");
  const initialFilter = parseFilter(sp.get("filter"));
  const { user } = useAuth();

  const [items, setItems] = React.useState<ReviewItem[]>([]);
  const [reviews, setReviews] = React.useState<Map<string, ExpertReviewDoc>>(new Map());
  const [idx, setIdx] = React.useState(0);
  const [filter, setFilter] = React.useState<ReviewFilter>(initialFilter);
  const [loaded, setLoaded] = React.useState(false);
  const [saving, setSaving] = React.useState(false);
  const [note, setNote] = React.useState<string | null>(null);

  const [clarity, setClarity] = React.useState(0);
  const [relevance, setRelevance] = React.useState(0);
  const [represent, setRepresent] = React.useState(0);
  const [recommendation, setRecommendation] = React.useState<ReviewDoc["recommendation"]>("conservar");
  const [comment, setComment] = React.useState("");

  const loadAll = React.useCallback(async () => {
    if (!instId || !user?.email) return;
    setLoaded(false);
    setNote(null);
    try {
      const [list, mine] = await Promise.all([
        loadReviewItemsForExpert(instId, module, cycle) as Promise<ReviewItem[]>,
        loadExpertReviewsForInstitution(instId, user.email),
      ]);
      setItems(list);
      setReviews(buildExpertReviewMap(mine));
      setIdx(0);
    } catch (err) {
      console.error(err);
      setNote("No se pudo cargar la revisión. Verifica institución, banco dinámico y reglas Firestore.");
    } finally {
      setLoaded(true);
    }
  }, [instId, module, cycle, user?.email]);

  React.useEffect(() => {
    loadAll();
  }, [loadAll]);

  const itemWithReview = React.useCallback((item: ReviewItem) => {
    const review = reviews.get(expertReviewKey(module, cycle, item.itemId));
    return { item, review };
  }, [reviews, module, cycle]);

  const filteredItems = React.useMemo(() => {
    const rows = items.map(itemWithReview);
    if (filter === "completed") return rows.filter((row) => hasCompleteExpertReview(row.review)).map((row) => row.item);
    if (filter === "low") return rows.filter((row) => reviewHasLowScore(row.review)).map((row) => row.item);
    if (filter === "all") return rows.map((row) => row.item);
    return rows.filter((row) => !hasCompleteExpertReview(row.review)).map((row) => row.item);
  }, [items, itemWithReview, filter]);

  React.useEffect(() => {
    setIdx((current) => Math.min(Math.max(0, current), Math.max(0, filteredItems.length - 1)));
  }, [filteredItems.length]);

  const currentItem = filteredItems[idx];
  const currentReview = currentItem ? reviews.get(expertReviewKey(module, cycle, currentItem.itemId)) : undefined;

  React.useEffect(() => {
    if (!loaded || !currentItem) return;
    if (currentReview) {
      setClarity(Number(currentReview.clarity ?? 0));
      setRelevance(Number(currentReview.relevance ?? 0));
      setRepresent(Number(currentReview.representativeness ?? 0));
      setRecommendation((currentReview.recommendation as ReviewDoc["recommendation"]) ?? "conservar");
      setComment(currentReview.comment ?? "");
    } else {
      setClarity(0);
      setRelevance(0);
      setRepresent(0);
      setRecommendation("conservar");
      setComment("");
    }
  }, [loaded, currentItem?.itemId, currentReview]);

  const reviewedCount = React.useMemo(() => {
    return items.filter((item) => hasCompleteExpertReview(reviews.get(expertReviewKey(module, cycle, item.itemId)))).length;
  }, [items, reviews, module, cycle]);
  const pendingCount = Math.max(0, items.length - reviewedCount);
  const progressPercent = items.length ? Math.round((reviewedCount / items.length) * 100) : 0;

  const writeReview = async () => {
    if (!user?.email || !currentItem) return false;
    if (![1, 2, 3, 4].includes(clarity) || ![1, 2, 3, 4].includes(relevance) || ![1, 2, 3, 4].includes(represent)) {
      setNote("Selecciona 1–4 en los tres criterios antes de guardar.");
      return false;
    }

    setSaving(true);
    try {
      const reviewId = `${module}_${cycle}_${currentItem.itemId}__${user.email.toLowerCase()}`;
      const trimmedComment = comment.trim();
      const payload: ReviewDoc = {
        instId,
        module,
        cycle,
        itemId: currentItem.itemId,
        itemText: currentItem.text,
        clarity,
        relevance,
        representativeness: represent,
        recommendation,
        expertEmail: user.email.toLowerCase(),
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
        comment: trimmedComment,
      };
      await api("/api/admin/reviews", { action: "save", instId, module, cycle, itemId: currentItem.itemId, clarity, relevance, representativeness: represent, recommendation, comment: trimmedComment }, await user.getIdToken());
      setReviews((prev) => {
        const next = new Map(prev);
        next.set(expertReviewKey(module, cycle, currentItem.itemId), payload);
        return next;
      });
      setNote("✅ Guardado. Se actualizó el porcentaje de validación del ítem.");
      setTimeout(() => setNote(null), 2200);
      return true;
    } catch (err) {
      console.error(err);
      setNote("No se pudo guardar. Revisa permisos y conexión.");
      return false;
    } finally {
      setSaving(false);
    }
  };

  const saveAndNext = async () => {
    const ok = await writeReview();
    if (!ok) return;
    setIdx((current) => Math.min(filteredItems.length - 1, current + 1));
  };

  const quickFill = (score: 3 | 4) => {
    setClarity(score);
    setRelevance(score);
    setRepresent(score);
    setRecommendation("conservar");
  };

  const exportMine = async (format: "json" | "csv") => {
    if (!user?.email) return;
    const ref = collection(db, "institutions", instId, "expert_reviews");
    const q = query(ref, where("expertEmail", "==", user.email.toLowerCase()));
    const snap = await getDocs(q);
    const list = snap.docs
      .map((d) => d.data() as ExpertReviewDoc)
      .filter((row) => row.module === module && row.cycle === cycle);
    if (format === "json") {
      downloadText(`mis_reviews_${instId}_${module}_${cycle}.json`, JSON.stringify(list, null, 2), "application/json");
      return;
    }
    const header = ["module", "cycle", "itemId", "clarity", "relevance", "representativeness", "recommendation", "comment"];
    const csv = [header.join(",")].concat(list.map((row) => header.map((key) => csvCell((row as any)[key])).join(","))).join("\n");
    downloadText(`mis_reviews_${instId}_${module}_${cycle}.csv`, csv, "text/csv;charset=utf-8");
  };

  const jumpToItem = (itemId: string) => {
    const next = filteredItems.findIndex((item) => item.itemId === itemId);
    if (next >= 0) setIdx(next);
  };

  return (
    <main className="space-y-4">
      <Card>
        <H1>Juicio de expertos</H1>
        <div className="mt-2 flex flex-wrap gap-2 text-sm">
          <Badge>Inst: {instId || "—"}</Badge>
          <Badge>Módulo: {module}</Badge>
          <Badge>Ciclo: {cycle}</Badge>
          <Badge>Avance: {reviewedCount}/{items.length} ({progressPercent}%)</Badge>
          <Badge>Pendientes: {pendingCount}</Badge>
        </div>
        <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-slate-100">
          <div className="h-full bg-slate-700" style={{ width: `${Math.min(100, progressPercent)}%` }} />
        </div>
        <div className="mt-3 grid grid-cols-1 md:grid-cols-3 gap-3">
          <div>
            <Label>Filtro de trabajo</Label>
            <select className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm" value={filter} onChange={(e) => { setFilter(e.target.value as ReviewFilter); setIdx(0); }}>
              <option value="pending">Pendientes</option>
              <option value="completed">Revisados</option>
              <option value="low">Con puntajes bajos</option>
              <option value="all">Todos</option>
            </select>
          </div>
          <div>
            <Label>Ítem en lista filtrada</Label>
            <select className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm" value={currentItem?.itemId ?? ""} onChange={(e) => jumpToItem(e.target.value)}>
              {filteredItems.map((item, index) => <option key={item.itemId} value={item.itemId}>{index + 1}. {item.itemId}</option>)}
            </select>
          </div>
          <div>
            <Label>Visibilidad para estudiantes</Label>
            <div className="mt-2 flex flex-wrap gap-2 text-xs">
              <Badge>Validación: {currentItem?.validation?.percent ?? 0}%</Badge>
              <Badge>Expertos: {currentItem?.validation?.reviewCount ?? 0}</Badge>
              <Badge>{currentItem?.validation?.studentVisible ? "Visible" : "No visible"}</Badge>
            </div>
          </div>
        </div>
        <div className="mt-3 flex flex-wrap gap-2">
          <Button onClick={writeReview} disabled={!currentItem || saving}>{saving ? "Guardando…" : "Guardar"}</Button>
          <Button onClick={saveAndNext} disabled={!currentItem || saving}>Guardar y continuar</Button>
          <Button variant="ghost" onClick={() => setIdx((i) => Math.max(0, i - 1))} disabled={idx <= 0}>Anterior</Button>
          <Button variant="ghost" onClick={() => setIdx((i) => Math.min(filteredItems.length - 1, i + 1))} disabled={idx >= filteredItems.length - 1}>Siguiente</Button>
          <Button variant="ghost" onClick={loadAll}>Recargar</Button>
          <Button variant="ghost" onClick={() => exportMine("json")}>Exportar JSON</Button>
          <Button variant="ghost" onClick={() => exportMine("csv")}>Exportar CSV</Button>
        </div>
        {note ? <p className="mt-2 text-sm text-emerald-700">{note}</p> : null}
        {!filteredItems.length && loaded ? <p className="mt-3 text-sm text-slate-600">No hay ítems en este filtro. Cambia a “Todos” o selecciona otro módulo.</p> : null}
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="lg:col-span-2 space-y-4">
          <Card>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <H2>{currentItem ? currentItem.itemId : "—"}</H2>
              {currentReview ? <Badge>{hasCompleteExpertReview(currentReview) ? "Ya revisado" : "Borrador/incompleto"}</Badge> : <Badge>Pendiente</Badge>}
            </div>
            <Divider />
            <pre className="whitespace-pre-wrap text-sm leading-6 text-slate-800">{currentItem ? currentItem.text : ""}</pre>
          </Card>

          <Card>
            <H2>Calificación</H2>
            <p className="mt-2 text-xs text-slate-600">1 = muy bajo, 2 = bajo, 3 = adecuado, 4 = alto. Para que un criterio cuente como favorable en el CVI se interpreta 3 o 4 como aprobación.</p>
            <div className="mt-3 flex flex-wrap gap-2">
              <Button variant="ghost" onClick={() => quickFill(4)}>Marcar 4/4/4 conservar</Button>
              <Button variant="ghost" onClick={() => quickFill(3)}>Marcar 3/3/3 conservar</Button>
            </div>
            <Divider />

            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              <div>
                <Label>Claridad</Label>
                <select className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm" value={clarity} onChange={(e) => setClarity(Number(e.target.value))}>
                  <option value={0}>—</option>
                  {[1, 2, 3, 4].map((n) => <option key={n} value={n}>{scoreLabel(n)}</option>)}
                </select>
              </div>
              <div>
                <Label>Pertinencia</Label>
                <select className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm" value={relevance} onChange={(e) => setRelevance(Number(e.target.value))}>
                  <option value={0}>—</option>
                  {[1, 2, 3, 4].map((n) => <option key={n} value={n}>{scoreLabel(n)}</option>)}
                </select>
              </div>
              <div>
                <Label>Representatividad</Label>
                <select className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm" value={represent} onChange={(e) => setRepresent(Number(e.target.value))}>
                  <option value={0}>—</option>
                  {[1, 2, 3, 4].map((n) => <option key={n} value={n}>{scoreLabel(n)}</option>)}
                </select>
              </div>
            </div>

            <div className="mt-3">
              <Label>Recomendación</Label>
              <select className="mt-1 w-full max-w-sm rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm" value={recommendation} onChange={(e) => setRecommendation(e.target.value as any)}>
                {recOptions.map((o) => <option key={o} value={o}>{o}</option>)}
              </select>
            </div>

            <div className="mt-3">
              <Label>Comentario cualitativo (opcional)</Label>
              <Textarea rows={4} value={comment} onChange={(e) => setComment(e.target.value)} placeholder="Sugerencias de mejora, redacción, ajuste de lenguaje, pertinencia para quinto..." />
            </div>
          </Card>
        </div>

        <Card>
          <H2>Lista del filtro</H2>
          <p className="mt-2 text-xs text-slate-600">Usa esta lista para saltar entre ítems. Los expertos pueden revisar todos los ítems activos, incluso si todavía no son visibles para estudiantes.</p>
          <Divider />
          <div className="max-h-[680px] space-y-2 overflow-auto pr-1">
            {filteredItems.map((item, index) => {
              const rowReview = reviews.get(expertReviewKey(module, cycle, item.itemId));
              const done = hasCompleteExpertReview(rowReview);
              const low = reviewHasLowScore(rowReview);
              const active = item.itemId === currentItem?.itemId;
              return (
                <button
                  type="button"
                  key={item.itemId}
                  onClick={() => setIdx(index)}
                  className={`w-full rounded-xl border p-2 text-left text-xs transition ${active ? "border-slate-900 bg-slate-50" : "border-slate-200 hover:bg-slate-50"}`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-semibold text-slate-900">{index + 1}. {item.itemId}</span>
                    <span className={done ? "text-emerald-700" : "text-amber-700"}>{done ? "Revisado" : "Pendiente"}</span>
                  </div>
                  <div className="mt-1 flex flex-wrap gap-1">
                    {low ? <span className="rounded-full bg-amber-100 px-2 py-0.5 text-amber-800">puntaje bajo</span> : null}
                    {item.validation?.studentVisible ? <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-emerald-800">visible</span> : <span className="rounded-full bg-slate-100 px-2 py-0.5 text-slate-600">no visible</span>}
                  </div>
                </button>
              );
            })}
          </div>
        </Card>
      </div>
    </main>
  );
}
