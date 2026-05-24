"use client";

import React from "react";
import Link from "next/link";
import { collection, doc, getDocs, serverTimestamp, setDoc } from "firebase/firestore";
import { AuthGate, useAuth } from "@/components/auth";
import { Badge, Button, Card, Divider, H1, H2, Input, Label } from "@/components/ui";
import { db } from "@/lib/firebase";
import { downloadText } from "@/lib/csv";
import {
  getInstrumentSettings,
  InstrumentItemDoc,
  listInstrumentItems,
  recalculateAllItemValidation,
} from "@/lib/instruments";
import {
  buildInstrumentTemplateCsv,
  instrumentItemsToCsv,
  instrumentItemsToJson,
  parseInstrumentCsv,
  parseInstrumentJson,
  previewInstrumentImport,
  InstrumentImportPreview,
} from "@/lib/instrumentImportExport";

function selectClass() {
  return "mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm";
}

export default function ImportInstrumentPage() {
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
  const [items, setItems] = React.useState<InstrumentItemDoc[]>([]);
  const [threshold, setThreshold] = React.useState(50);
  const [preview, setPreview] = React.useState<InstrumentImportPreview[]>([]);
  const [fileName, setFileName] = React.useState("");
  const [overwriteDuplicates, setOverwriteDuplicates] = React.useState(false);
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
      setPreview([]);
    } catch {
      setNote("No se pudo cargar el banco. Revisa permisos y reglas de Firestore.");
    } finally {
      setLoading(false);
    }
  }, [instId]);

  React.useEffect(() => { load(); }, [load]);

  const thesisItems = items.filter((it) => it.module !== "pcde" && it.includeInThesis !== false);
  const reservedItems = items.filter((it) => it.module === "pcde" || it.reserved);

  const exportAllCsv = () => downloadText(`instrument_bank_${instId}_all.csv`, instrumentItemsToCsv(items), "text/csv;charset=utf-8");
  const exportAllJson = () => downloadText(`instrument_bank_${instId}_all.json`, instrumentItemsToJson(items), "application/json;charset=utf-8");
  const exportThesisCsv = () => downloadText(`instrument_bank_${instId}_tesis.csv`, instrumentItemsToCsv(thesisItems), "text/csv;charset=utf-8");
  const exportTemplate = () => downloadText("plantilla_importacion_banco_instrumento.csv", buildInstrumentTemplateCsv(), "text/csv;charset=utf-8");

  const onFile = async (file: File | null) => {
    if (!file) return;
    setFileName(file.name);
    setNote(null);
    try {
      const text = await file.text();
      const lower = file.name.toLowerCase();
      const rows = lower.endsWith(".json") ? parseInstrumentJson(text) : parseInstrumentCsv(text);
      const result = previewInstrumentImport(rows, instId, items, threshold);
      setPreview(result);
      setNote(`Archivo leído: ${result.length} fila(s). Revisa la previsualización antes de importar.`);
    } catch (err: any) {
      setPreview([]);
      setNote(`No se pudo leer el archivo: ${err?.message ?? "formato inválido"}`);
    }
  };

  const importValid = async () => {
    if (!instId) return;
    const candidates = preview.filter((row) => row.valid && row.item && (overwriteDuplicates || !row.duplicate));
    if (!candidates.length) {
      setNote("No hay filas válidas para importar con la configuración actual.");
      return;
    }
    setLoading(true);
    try {
      for (const row of candidates) {
        const item = row.item!;
        await setDoc(doc(db, "institutions", instId, "instrument_items", item.id), {
          ...item,
          instId,
          validation: item.validation,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
          createdByRole: user?.email ? "authenticated" : null,
          updatedByRole: user?.email ? "authenticated" : null,
        }, { merge: true });
      }
      await recalculateAllItemValidation(instId);
      setNote(`✅ Importación completada: ${candidates.length} ítem(s). Los ítems nuevos quedan pendientes de validación experta.`);
      await load();
    } catch {
      setNote("No se pudo importar. Revisa permisos, conexión y reglas de Firestore.");
    } finally {
      setLoading(false);
    }
  };

  const validCount = preview.filter((r) => r.valid).length;
  const duplicateCount = preview.filter((r) => r.duplicate).length;
  const importableCount = preview.filter((r) => r.valid && (overwriteDuplicates || !r.duplicate)).length;
  const errorCount = preview.filter((r) => !r.valid).length;
  const pcdeCount = preview.filter((r) => r.module === "pcde").length;

  return (
    <main className="space-y-4">
      <Card>
        <H1>Importar y exportar banco de ítems</H1>
        <p className="mt-2 text-sm text-slate-700">
          Usa esta herramienta para ampliar el instrumento cuando algunos ítems no superen la validación experta. Los ítems nuevos se guardan activos, pero quedan pendientes de revisión y no aparecen a estudiantes hasta superar el umbral de validación de la institución.
        </p>
        <p className="mt-2 text-xs text-slate-600">
          PCDE se conserva como módulo reservado: puede exportarse/importarse para futuro, pero no hace parte visible del flujo de tesis.
        </p>
        <div className="mt-3 flex flex-wrap gap-2">
          <Link className="underline text-sm font-medium" href="/admin/instruments">Volver al banco dinámico</Link>
          <Link className="underline text-sm font-medium" href="/expert">Portal de expertos</Link>
          <Link className="underline text-sm font-medium" href="/admin/cvi">CVI</Link>
        </div>
        {note ? <p className="mt-3 text-sm text-emerald-700">{note}</p> : null}
      </Card>

      <Card>
        <H2>Institución y exportaciones</H2>
        <div className="mt-3 grid grid-cols-1 md:grid-cols-3 gap-3">
          <div>
            <Label>Institución</Label>
            <select className={selectClass()} value={instId} onChange={(e) => setInstId(e.target.value)}>
              <option value="">— Selecciona —</option>
              {instOptions.map((id) => <option key={id} value={id}>{id}</option>)}
            </select>
          </div>
          <div>
            <Label>Umbral actual</Label>
            <Input value={`${threshold}%`} readOnly />
            <p className="mt-1 text-xs text-slate-600">El umbral se configura en el banco dinámico.</p>
          </div>
          <div className="flex flex-wrap gap-2 items-end">
            <Button variant="ghost" onClick={load} disabled={!instId || loading}>{loading ? "Cargando…" : "Recargar"}</Button>
            <Button variant="ghost" onClick={exportTemplate}>Descargar plantilla CSV</Button>
          </div>
        </div>
        <Divider />
        <div className="flex flex-wrap gap-2 text-xs">
          <Badge>Ítems totales: {items.length}</Badge>
          <Badge>Tesis CDEC+dilemas: {thesisItems.length}</Badge>
          <Badge>Reservados PCDE/futuro: {reservedItems.length}</Badge>
        </div>
        <div className="mt-3 flex flex-wrap gap-2">
          <Button onClick={exportThesisCsv} disabled={!items.length}>Exportar tesis CSV</Button>
          <Button variant="ghost" onClick={exportAllCsv} disabled={!items.length}>Exportar todo CSV</Button>
          <Button variant="ghost" onClick={exportAllJson} disabled={!items.length}>Exportar todo JSON</Button>
        </div>
      </Card>

      <Card>
        <H2>Importar CSV o JSON</H2>
        <p className="mt-2 text-sm text-slate-700">
          Columnas mínimas: <b>module</b>, <b>cycle</b>, <b>itemId</b> y <b>text</b>. Para dilemas puedes usar además <b>title</b>, <b>situation45</b>, <b>questions</b>, <b>codes</b> y <b>dilemmaForms</b>. En listas usa separador <b>|</b>, por ejemplo: <span className="font-mono">A | B</span>.
        </p>
        <div className="mt-3 grid grid-cols-1 md:grid-cols-2 gap-3">
          <div>
            <Label>Archivo</Label>
            <Input type="file" accept=".csv,.json,text/csv,application/json" onChange={(e) => onFile(e.target.files?.[0] ?? null)} />
            {fileName ? <p className="mt-1 text-xs text-slate-600">Archivo: {fileName}</p> : null}
          </div>
          <div className="flex flex-col justify-end gap-2">
            <label className="flex items-center gap-2 text-sm">
              <input type="checkbox" checked={overwriteDuplicates} onChange={(e) => setOverwriteDuplicates(e.target.checked)} />
              Sobrescribir duplicados y dejarlos nuevamente pendientes de validación
            </label>
            <Button onClick={importValid} disabled={!instId || !preview.length || loading}>Importar filas válidas</Button>
          </div>
        </div>
      </Card>

      <Card>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <H2>Previsualización</H2>
          <div className="flex flex-wrap gap-2 text-xs">
            <Badge>Filas: {preview.length}</Badge>
            <Badge>Válidas: {validCount}</Badge>
            <Badge>Importables: {importableCount}</Badge>
            <Badge>Duplicadas: {duplicateCount}</Badge>
            <Badge>Errores: {errorCount}</Badge>
            <Badge>PCDE reservado: {pcdeCount}</Badge>
          </div>
        </div>
        <div className="mt-4 space-y-3">
          {preview.map((row) => (
            <div key={`${row.rowNumber}-${row.id ?? row.itemId ?? "x"}`} className={`rounded-2xl border p-4 text-sm ${row.valid ? "border-slate-200 bg-white" : "border-rose-200 bg-rose-50"}`}>
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <div className="font-bold">Fila {row.rowNumber}: {row.itemId ?? "sin itemId"}</div>
                  <p className="mt-1 text-slate-700">{row.module ?? "módulo inválido"} · ciclo {row.cycle ?? "inválido"}</p>
                </div>
                <div className="flex flex-wrap gap-2 text-xs">
                  <Badge>{row.valid ? "válida" : "con errores"}</Badge>
                  {row.duplicate ? <Badge>duplicada</Badge> : <Badge>nueva</Badge>}
                </div>
              </div>
              {row.item?.text ? <p className="mt-2 whitespace-pre-wrap text-slate-700">{row.item.text}</p> : null}
              {row.errors.length ? <p className="mt-2 text-rose-700">Errores: {row.errors.join(" · ")}</p> : null}
              {row.warnings.length ? <p className="mt-2 text-amber-700">Avisos: {row.warnings.join(" · ")}</p> : null}
            </div>
          ))}
          {!preview.length ? <p className="text-sm text-slate-600">Carga un CSV o JSON para revisar las filas antes de importarlas.</p> : null}
        </div>
      </Card>
    </main>
  );
}
