import { doc, getDoc, runTransaction, serverTimestamp } from "firebase/firestore";
import { withoutUndefined } from "@/lib/contracts";
import { db } from "@/lib/firebase";
import type { CdecVersion, Cycle, DilemmaForm, Mode, SessionDoc } from "@/lib/types";
import { sha256Hex } from "@/lib/crypto";
import { BANK_HASHES, BANK_VERSION, INSTRUMENT_VERSION } from "@/lib/bankMeta";
import { getCdecItems, getDilemmasForSession, getPcdeForm } from "@/lib/banks";
import {
  cdecDocToBank,
  dilemmaDocToBank,
  getInstrumentSettings,
  itemIsVisibleForStudents,
  listInstrumentItemsByModule,
} from "@/lib/instruments";

export type InstrumentSnapshotStatus = "frozen";

export type InstrumentSnapshotDoc = {
  id: string;
  instId: string;
  sid: string;
  status: InstrumentSnapshotStatus;
  cycle: Cycle;
  mode: Mode;
  dilemmaForm: DilemmaForm;
  cdecVersion: CdecVersion;
  validationThreshold: number;
  source: {
    cdec?: "dynamic" | "base-fallback" | "disabled";
    dilemmas?: "dynamic" | "base-fallback" | "disabled";
    pcde?: "reserved-static" | "disabled";
  };
  bankVersion: string;
  bankHashes: typeof BANK_HASHES;
  instrumentVersion: typeof INSTRUMENT_VERSION;
  modules: {
    cdec?: { scale: string; items: any[] };
    dilemmas?: any[];
    pcde?: any[];
  };
  itemIds: {
    cdec: string[];
    dilemmas: string[];
    pcde: string[];
  };
  itemCounts: {
    cdec: number;
    dilemmas: number;
    pcde: number;
  };
  pcdeReservedHidden: boolean;
  thesisScope: string;
  hash: string;
  createdAt?: any;
  createdBy?: string | null;
  createdByRole?: string | null;
  notes?: string[];
};

export type SnapshotBuildInput = Pick<
  SessionDoc,
  | "cycle"
  | "mode"
  | "dilemmaForm"
  | "cdecVersion"
  | "enableCdec"
  | "enableDilemmas"
  | "enablePcde"
  | "pcdeIncludeGuardian23"
> & {
  instId: string;
  sid: string;
};

export const APPLIED_SNAPSHOT_ID = "applied";


function stable(value: any): any {
  if (Array.isArray(value)) return value.map(stable);
  if (value && typeof value === "object") {
    return Object.keys(value)
      .sort()
      .reduce((acc: Record<string, any>, key) => {
        const v = value[key];
        if (v !== undefined && typeof v !== "function") acc[key] = stable(v);
        return acc;
      }, {});
  }
  return value;
}

export async function hashSnapshotContent(snapshot: Omit<InstrumentSnapshotDoc, "hash" | "createdAt" | "createdBy" | "createdByRole">) {
  return sha256Hex(JSON.stringify(stable(snapshot)));
}

export async function buildInstrumentSnapshot(input: SnapshotBuildInput): Promise<InstrumentSnapshotDoc> {
  const { validationThreshold } = await getInstrumentSettings(input.instId);
  const source: InstrumentSnapshotDoc["source"] = {};
  const notes: string[] = [];

  let cdec: { scale: string; items: any[] } | undefined;
  if (input.enableCdec) {
    const dynamicCdec = await listInstrumentItemsByModule(input.instId, "cdec", input.cycle);
    if (dynamicCdec.length) {
      const visible = dynamicCdec.filter((it) => itemIsVisibleForStudents(it, validationThreshold));
      cdec = cdecDocToBank(visible, input.cdecVersion);
      source.cdec = "dynamic";
      if (!visible.length) notes.push("CDEC quedó sin ítems visibles por el umbral de validación vigente.");
    } else {
      cdec = getCdecItems(input.cycle, input.cdecVersion) as any;
      source.cdec = "base-fallback";
      notes.push("CDEC usa banco base local porque aún no existe banco dinámico sembrado en Firestore.");
    }
  } else {
    source.cdec = "disabled";
  }

  let dilemmas: any[] | undefined;
  if (input.enableDilemmas) {
    const dynamicDilemmas = await listInstrumentItemsByModule(input.instId, "dilemmas", input.cycle);
    if (dynamicDilemmas.length) {
      const visible = dynamicDilemmas.filter((it) => itemIsVisibleForStudents(it, validationThreshold));
      dilemmas = dilemmaDocToBank(visible, input.cycle, input.dilemmaForm);
      source.dilemmas = "dynamic";
      if (!visible.length) notes.push("Dilemas quedaron sin ítems visibles por el umbral de validación vigente.");
    } else {
      dilemmas = getDilemmasForSession(input.cycle, input.dilemmaForm) as any[];
      source.dilemmas = "base-fallback";
      notes.push("Dilemas usan banco base local porque aún no existe banco dinámico sembrado en Firestore.");
    }
  } else {
    source.dilemmas = "disabled";
  }

  let pcde: any[] | undefined;
  if (input.enablePcde) {
    pcde = input.cycle === "23"
      ? [...getPcdeForm("student23"), ...(input.pcdeIncludeGuardian23 ? getPcdeForm("guardian23") : [])]
      : [...getPcdeForm("student45")];
    source.pcde = "reserved-static";
    notes.push("PCDE está reservado y oculto en el alcance de tesis; solo se incluye si el docente lo activa explícitamente.");
  } else {
    source.pcde = "disabled";
  }

  const withoutHash: Omit<InstrumentSnapshotDoc, "hash" | "createdAt" | "createdBy" | "createdByRole"> = {
    id: APPLIED_SNAPSHOT_ID,
    instId: input.instId,
    sid: input.sid,
    status: "frozen",
    cycle: input.cycle,
    mode: input.mode,
    dilemmaForm: input.dilemmaForm,
    cdecVersion: input.cdecVersion,
    validationThreshold,
    source,
    bankVersion: BANK_VERSION,
    bankHashes: BANK_HASHES,
    instrumentVersion: INSTRUMENT_VERSION,
    modules: {
      cdec,
      dilemmas,
      pcde,
    },
    itemIds: {
      cdec: cdec?.items?.map((it: any) => it.id) ?? [],
      dilemmas: dilemmas?.map((d: any) => d.id) ?? [],
      pcde: pcde?.map((q: any) => q.id) ?? [],
    },
    itemCounts: {
      cdec: cdec?.items?.length ?? 0,
      dilemmas: dilemmas?.length ?? 0,
      pcde: pcde?.length ?? 0,
    },
    pcdeReservedHidden: !input.enablePcde,
    thesisScope: "CDEC-P + dilemas ético-convivenciales; PCDE reservado/oculto por defecto.",
    notes,
  };

  const hash = await hashSnapshotContent(withoutHash);
  return { ...withoutHash, hash };
}

export async function saveInstrumentSnapshot(snapshot: InstrumentSnapshotDoc, userEmail?: string | null, newSession?: SessionDoc) {
  const parent = doc(db, "institutions", snapshot.instId, "sessions", snapshot.sid);
  const ref = doc(parent, "instrument_snapshots", snapshot.id);
  await runTransaction(db, async tx => {
    const [existing, session] = await Promise.all([tx.get(ref), tx.get(parent)]);
    if (existing.exists() || (newSession && session.exists())) throw new Error("La sesión o su versión ya existe. Usa un identificador nuevo.");
    if (!newSession && (!session.exists() || session.data().instrumentSnapshotId)) throw new Error("No se puede sustituir una versión aplicada.");
    tx.set(ref, { ...withoutUndefined(snapshot), createdByRole: userEmail ? "authenticated" : null, createdAt: serverTimestamp() });
    if (newSession) tx.set(parent, withoutUndefined(newSession));
    else tx.update(parent, { instrumentSnapshotId: snapshot.id, instrumentSnapshotHash: snapshot.hash, instrumentSnapshotItemCounts: snapshot.itemCounts, validationThresholdSnapshot: snapshot.validationThreshold });
  });
}

export async function getInstrumentSnapshot(instId: string, sid: string, snapshotId = APPLIED_SNAPSHOT_ID) {
  const snap = await getDoc(doc(db, "institutions", instId, "sessions", sid, "instrument_snapshots", snapshotId));
  if (!snap.exists()) return null;
  return { id: snap.id, ...(snap.data() as any) } as InstrumentSnapshotDoc;
}

export async function buildAndSaveInstrumentSnapshot(input: SnapshotBuildInput, userEmail?: string | null) {
  const snapshot = await buildInstrumentSnapshot(input);
  snapshot.notes = [...(snapshot.notes ?? []), "Reconstrucción desde el banco vigente para una sesión legacy sin snapshot. No prueba qué contenido se aplicó a respuestas históricas anteriores a su creación."];
  const { hash: previousHash, createdAt, createdBy, createdByRole, ...content } = snapshot;
  snapshot.hash = await hashSnapshotContent(content);
  await saveInstrumentSnapshot(snapshot, userEmail);
  return snapshot;
}
