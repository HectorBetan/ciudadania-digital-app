"use client";

import React from "react";
import Link from "next/link";
import {
  collection,
  doc,
  getDocs,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  where,
} from "firebase/firestore";
import { db } from "@/lib/firebase";
import { AuthGate, useAuth } from "@/components/auth";
import { Badge, Button, Card, Divider, H1, H2, Label, Textarea } from "@/components/ui";
import { downloadText, toCsv } from "@/lib/csv";
import type { DilemmaCodeDoc, DilemmaForm, SessionDoc, SubmissionDoc } from "@/lib/types";
import { buildDilemmaCases, type DilemmaCaseRow } from "@/lib/analytics";
import {
  DILEMMA_GLOBAL_LEVELS,
  DILEMMA_RUBRIC_DIMENSIONS,
  DILEMMA_SCORE_LABELS,
  dilemmaScoreSum,
  emptyDilemmaScores,
  type DilemmaGlobalLevel,
  type DilemmaRubricDimensionKey,
  type DilemmaRubricScore,
} from "@/lib/dilemmaRubric";

function safeDocPart(value: string) {
  return value.toLowerCase().replace(/[^a-z0-9_-]+/g, "_").slice(0, 120);
}

function caseKey(row: DilemmaCaseRow) {
  return `${row.attemptId || row.anonId}__${row.dilemmaId}`;
}

function codeDocId(row: DilemmaCaseRow, coderEmail: string) {
  return `${safeDocPart(row.attemptId || row.anonId)}__${safeDocPart(row.dilemmaId)}__${safeDocPart(coderEmail || "coder")}`;
}

function shortAnon(id: string) {
  if (!id) return "anónimo";
  return `…${id.slice(-6)}`;
}

function fmt(n: number | null | undefined, digits = 2) {
  if (typeof n !== "number" || !Number.isFinite(n)) return "—";
  return n.toFixed(digits);
}

export default function DilemmaCodingPage() {
  return (
    <AuthGate requireRoles={["teacher", "superadmin"]}>
      <Inner />
    </AuthGate>
  );
}

function Inner() {
  const { user, grant } = useAuth();
  const coderEmail = user?.email?.toLowerCase() ?? "";
  const isSuper = (grant?.roles ?? []).includes("superadmin");
  const grantedInstOptions = grant?.institutionIds ?? [];

  const [instOptions, setInstOptions] = React.useState<string[]>(grantedInstOptions);
  const [instId, setInstId] = React.useState(grantedInstOptions[0] ?? "");
  const [sid, setSid] = React.useState("all");
  const [cycle, setCycle] = React.useState<"all" | "23" | "45">("45");
  const [form, setForm] = React.useState<"all" | DilemmaForm>("all");
  const [sessions, setSessions] = React.useState<SessionDoc[]>([]);
  const [subs, setSubs] = React.useState<SubmissionDoc[]>([]);
  const [codes, setCodes] = React.useState<DilemmaCodeDoc[]>([]);
  const [selectedKey, setSelectedKey] = React.useState<string>("");
  const [scores, setScores] = React.useState<Record<DilemmaRubricDimensionKey, DilemmaRubricScore>>(emptyDilemmaScores());
  const [globalLevel, setGlobalLevel] = React.useState<DilemmaGlobalLevel | "">("");
  const [notes, setNotes] = React.useState("");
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

  const load = async () => {
    if (!instId) return;
    setLoading(true);
    setNote("Cargando respuestas y codificaciones…");
    const sessionsSnap = await getDocs(query(collection(db, "institutions", instId, "sessions"), orderBy("createdAt", "desc")));
    const sessionList = sessionsSnap.docs.map((d) => d.data() as SessionDoc);
    setSessions(sessionList);

    const ref = collection(db, "institutions", instId, "submissions");
    const constraints = [] as any[];
    if (sid !== "all") constraints.push(where("sid", "==", sid));
    if (cycle !== "all") constraints.push(where("cycle", "==", cycle));
    if (form !== "all") constraints.push(where("dilemmaForm", "==", form));
    const subSnap = await getDocs(constraints.length ? query(ref, ...constraints) : query(ref));
    const subList = subSnap.docs.map((d) => d.data() as SubmissionDoc);
    setSubs(subList);

    const codeSnap = await getDocs(collection(db, "institutions", instId, "dilemma_codes"));
    setCodes(codeSnap.docs.map((d) => d.data() as DilemmaCodeDoc));
    setLoading(false);
    setNote(null);
  };

  React.useEffect(() => {
    if (instId) load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [instId]);

  const cases = React.useMemo(() => buildDilemmaCases(subs, cycle, form).filter((r) => r.wordCount > 0), [subs, cycle, form]);
  const currentCodes = React.useMemo(() => codes.filter((c) => !coderEmail || c.coderEmail === coderEmail), [codes, coderEmail]);
  const codesByCase = React.useMemo(() => {
    const map = new Map<string, DilemmaCodeDoc>();
    for (const c of currentCodes) map.set(`${c.attemptId || c.anonId}__${c.dilemmaId}`, c);
    return map;
  }, [currentCodes]);

  const codedCount = cases.filter((r) => codesByCase.has(caseKey(r))).length;
  const pendingCount = Math.max(0, cases.length - codedCount);
  const avgGlobal = React.useMemo(() => {
    const xs = currentCodes.map((c) => Number(c.globalLevel)).filter((n) => Number.isFinite(n));
    return xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : null;
  }, [currentCodes]);

  const selected = cases.find((r) => caseKey(r) === selectedKey) ?? cases[0] ?? null;

  React.useEffect(() => {
    if (!selected) return;
    if (!selectedKey) setSelectedKey(caseKey(selected));
    const existing = codesByCase.get(caseKey(selected));
    setScores({ ...emptyDilemmaScores(), ...((existing?.scores ?? {}) as any) });
    setGlobalLevel((existing?.globalLevel as DilemmaGlobalLevel | undefined) ?? "");
    setNotes(existing?.notes ?? "");
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedKey, cases.length, codes.length]);

  const save = async () => {
    if (!instId || !selected || !coderEmail) {
      setNote("No se puede guardar: falta institución, caso o cuenta de codificador.");
      return;
    }
    const existing = codesByCase.get(caseKey(selected));
    const id = codeDocId(selected, coderEmail);
    const payload: DilemmaCodeDoc = {
      id,
      instId,
      sid: selected.sid,
      attemptId: selected.attemptId,
      anonId: selected.anonId,
      cycle: selected.cycle,
      mode: selected.mode,
      dilemmaForm: selected.dilemmaForm,
      dilemmaId: selected.dilemmaId,
      coderEmail,
      scores,
      globalLevel: globalLevel === "" ? null : Number(globalLevel),
      notes: notes.trim() || "",
      createdAt: existing?.createdAt ?? serverTimestamp(),
      updatedAt: serverTimestamp(),
    };
    await setDoc(doc(db, "institutions", instId, "dilemma_codes", id), payload, { merge: true });
    setNote("✅ Codificación guardada.");
    await load();
  };

  const goToNextPending = () => {
    const next = cases.find((r) => !codesByCase.has(caseKey(r)) && caseKey(r) !== selectedKey) ?? cases.find((r) => caseKey(r) !== selectedKey);
    if (next) setSelectedKey(caseKey(next));
  };

  const exportCodes = () => {
    const rows = codes.map((c) => ({
      instId: c.instId,
      sid: c.sid,
      attemptId: c.attemptId,
      anonId: c.anonId,
      cycle: c.cycle,
      mode: c.mode,
      dilemmaForm: c.dilemmaForm,
      dilemmaId: c.dilemmaId,
      coderEmail: c.coderEmail,
      globalLevel: c.globalLevel ?? "",
      totalScore: dilemmaScoreSum(c.scores),
      ...DILEMMA_RUBRIC_DIMENSIONS.reduce((acc, dim) => {
        (acc as any)[dim.key] = c.scores?.[dim.key] ?? 0;
        return acc;
      }, {} as Record<string, number>),
      notes: c.notes ?? "",
    }));
    downloadText(`dilemas_codificacion_${instId}_${sid}_${cycle}_${form}.csv`, toCsv(rows), "text/csv");
  };

  const exportCases = () => {
    downloadText(`dilemas_casos_anonimos_${instId}_${sid}_${cycle}_${form}.csv`, toCsv(cases), "text/csv");
  };

  return (
    <main className="space-y-4">
      <Card>
        <H1>Codificación manual de dilemas</H1>
        <p className="mt-2 text-sm text-slate-700">
          Rúbrica docente para convertir respuestas abiertas anónimas en categorías analizables. No solicita ni muestra nombres de estudiantes.
        </p>
        <p className="mt-2 text-xs text-amber-800">
          Uso sugerido para tesis: codificar por dilema y participante anónimo, revisar acuerdos entre codificadores si más de una persona codifica y exportar la matriz CSV.
        </p>
        <div className="mt-3 flex flex-wrap gap-2">
          <Link className="underline text-sm font-medium" href="/admin/analysis/dilemmas">Volver al análisis de dilemas</Link>
          <Link className="underline text-sm font-medium" href="/admin/analysis/dilemmas/agreement">Acuerdo entre codificadores</Link>
          <Link className="underline text-sm font-medium" href="/admin/analysis">Centro de análisis</Link>
          <Link className="underline text-sm font-medium" href="/admin">Panel docente</Link>
        </div>
      </Card>

      <Card>
        <H2>Filtros</H2>
        <div className="mt-3 grid grid-cols-1 md:grid-cols-4 gap-3">
          <div>
            <Label>Institución</Label>
            <select className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm" value={instId} onChange={(e) => setInstId(e.target.value)}>
              {instOptions.map((id) => <option key={id} value={id}>{id}</option>)}
            </select>
          </div>
          <div>
            <Label>Sesión</Label>
            <select className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm" value={sid} onChange={(e) => setSid(e.target.value)}>
              <option value="all">Todas</option>
              {sessions.map((s) => <option key={s.sid} value={s.sid}>{s.sid}{s.label ? ` — ${s.label}` : ""}</option>)}
            </select>
          </div>
          <div>
            <Label>Ciclo</Label>
            <select className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm" value={cycle} onChange={(e) => setCycle(e.target.value as any)}>
              <option value="all">Todos</option>
              <option value="23">2º–3º</option>
              <option value="45">4º–5º</option>
            </select>
          </div>
          <div>
            <Label>Forma</Label>
            <select className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm" value={form} onChange={(e) => setForm(e.target.value as any)}>
              <option value="all">Todas</option>
              <option value="A">A</option>
              <option value="B">B</option>
            </select>
          </div>
        </div>
        <div className="mt-3 flex flex-wrap gap-2">
          <Button onClick={load} disabled={loading || !instId}>{loading ? "Cargando…" : "Cargar"}</Button>
          <Button variant="ghost" onClick={exportCases} disabled={!cases.length}>Exportar casos anónimos CSV</Button>
          <Button variant="ghost" onClick={exportCodes} disabled={!codes.length}>Exportar codificaciones CSV</Button>
        </div>
        {note ? <p className="mt-2 text-sm text-slate-700">{note}</p> : null}
      </Card>

      <Card>
        <H2>Avance de codificación</H2>
        <div className="mt-3 flex flex-wrap gap-2 text-sm">
          <Badge>Casos anónimos: {cases.length}</Badge>
          <Badge>Codificados por mi cuenta: {codedCount}</Badge>
          <Badge>Pendientes: {pendingCount}</Badge>
          <Badge>Nivel global promedio: {fmt(avgGlobal)}</Badge>
          <Badge>Codificador: {coderEmail || "—"}</Badge>
        </div>
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <Card>
          <H2>Casos</H2>
          <p className="mt-2 text-xs text-slate-600">Selecciona una respuesta agrupada por participante anónimo y dilema.</p>
          <Divider />
          <div className="max-h-[680px] overflow-auto space-y-2 pr-1">
            {cases.map((r) => {
              const key = caseKey(r);
              const coded = codesByCase.has(key);
              return (
                <button
                  key={key}
                  onClick={() => setSelectedKey(key)}
                  className={`w-full text-left rounded-xl border p-3 text-sm ${selectedKey === key ? "border-slate-900 bg-slate-50" : coded ? "border-emerald-200 bg-emerald-50" : "border-slate-200 bg-white"}`}
                >
                  <div className="font-semibold">{r.dilemmaId} · {r.dilemmaTitle}</div>
                  <div className="mt-1 flex flex-wrap gap-1 text-xs">
                    <Badge>{r.sid}</Badge><Badge>{r.mode}</Badge><Badge>{shortAnon(r.anonId)}</Badge>{coded ? <Badge>codificado</Badge> : <Badge>pendiente</Badge>}
                  </div>
                </button>
              );
            })}
            {!cases.length ? <p className="text-sm text-slate-600">No hay casos para codificar con estos filtros.</p> : null}
          </div>
        </Card>

        <Card>
          <H2>Respuesta anónima</H2>
          {selected ? (
            <div className="mt-3 space-y-3 text-sm">
              <div className="flex flex-wrap gap-2 text-xs">
                <Badge>{selected.sid}</Badge>
                <Badge>{selected.mode}</Badge>
                <Badge>ciclo {selected.cycle}</Badge>
                <Badge>forma {selected.dilemmaForm}</Badge>
                <Badge>{shortAnon(selected.anonId)}</Badge>
              </div>
              <div>
                <div className="font-bold">{selected.dilemmaId} — {selected.dilemmaTitle}</div>
                <p className="mt-1 text-xs text-slate-600">{selected.block}</p>
              </div>
              <div className="rounded-xl bg-slate-50 p-3 text-slate-700">
                <b>Situación:</b> {selected.situation || "—"}
              </div>
              <div className="space-y-3">
                <div><b>1. ¿Qué haría?</b><p className="mt-1 whitespace-pre-wrap">{selected.q1 || "—"}</p></div>
                <div><b>2. ¿Por qué?</b><p className="mt-1 whitespace-pre-wrap">{selected.q2 || "—"}</p></div>
                <div><b>3. Ayuda / reparación</b><p className="mt-1 whitespace-pre-wrap">{selected.q3 || "—"}</p></div>
              </div>
              <div className="text-xs text-slate-600"><b>Señales automáticas:</b> {selected.detectedSignalLabels || "—"}</div>
            </div>
          ) : (
            <p className="mt-3 text-sm text-slate-600">Selecciona un caso.</p>
          )}
        </Card>

        <Card>
          <H2>Rúbrica</H2>
          <p className="mt-2 text-xs text-slate-600">0 = no aparece, 1 = aparece de forma básica, 2 = aparece claramente.</p>
          <Divider />
          <div className="space-y-3">
            {DILEMMA_RUBRIC_DIMENSIONS.map((dim) => (
              <div key={dim.key} className="rounded-xl border border-slate-200 p-3">
                <Label>{dim.label}</Label>
                <p className="mt-1 text-xs text-slate-600">{dim.description}</p>
                <select
                  className="mt-2 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm"
                  value={scores[dim.key] ?? 0}
                  onChange={(e) => setScores((prev) => ({ ...prev, [dim.key]: Number(e.target.value) as DilemmaRubricScore }))}
                >
                  {([0, 1, 2] as DilemmaRubricScore[]).map((v) => <option key={v} value={v}>{DILEMMA_SCORE_LABELS[v]}</option>)}
                </select>
              </div>
            ))}

            <div className="rounded-xl border border-slate-200 p-3">
              <Label>Nivel global de razonamiento</Label>
              <select
                className="mt-2 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm"
                value={globalLevel}
                onChange={(e) => setGlobalLevel(e.target.value ? Number(e.target.value) as DilemmaGlobalLevel : "")}
              >
                <option value="">— Sin definir —</option>
                {([1, 2, 3, 4] as DilemmaGlobalLevel[]).map((v) => <option key={v} value={v}>{DILEMMA_GLOBAL_LEVELS[v]}</option>)}
              </select>
            </div>

            <div>
              <Label>Notas de codificación</Label>
              <Textarea rows={4} value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Comentario metodológico breve, sin nombres propios." />
            </div>

            <div className="flex flex-wrap gap-2">
              <Button onClick={save} disabled={!selected}>Guardar codificación</Button>
              <Button variant="ghost" onClick={goToNextPending} disabled={!cases.length}>Siguiente pendiente</Button>
            </div>
            <div className="text-xs text-slate-600">Puntaje dimensional total: <b>{dilemmaScoreSum(scores)}</b> / {DILEMMA_RUBRIC_DIMENSIONS.length * 2}</div>
          </div>
        </Card>
      </div>
    </main>
  );
}
