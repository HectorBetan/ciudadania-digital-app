"use client";
import React from "react";
import { demoName } from "@/lib/ova/preferences";
import type { OvaRuntime } from "@/lib/ova/runtime";
import { AppError } from "@/lib/contracts";
import { privateStore, type PrivateStore } from "@/lib/ova/localStore";
import { completedSnapshot, grandFinalUnlocked, newGameSave, parseGameSave, reconcileSave, type GameSave } from "@/lib/ova/gameState";
import { validateOvaProgress, type OvaProgress } from "@/lib/ova/progress";
import { challengeById, emptyChallenges, replayChallenge, SCORING_VERSION, type ChallengeBook, type ChallengeDraft, type ChallengeResult } from "@/lib/ova/challenges";

export type PublicOvaSession = { code: string; label: string; mode: "named" | "anonymous"; isOpen: boolean };
type PersonalChallenges = { seasonId: string; confirmed: Record<string, ChallengeResult>; publicAlias?: string | null };
type Admission = { session: PublicOvaSession; run: { participantId: string; name?: string | null; anonymousId?: string | null; progress: OvaProgress; revision: number; challenges?: PersonalChallenges }; token: string; localCode?: string };
const unavailableRequest = <T,>(): Promise<T> => Promise.reject(new Error("La demo no utiliza servicios de aula."));
const randomHex = (length: number) => Array.from(crypto.getRandomValues(new Uint8Array(length)), b => b.toString(16).padStart(2, "0")).join("");
export function useOvaController(runtime: OvaRuntime) {
  const demo = runtime.kind !== "classroom";
  const standalone = runtime.kind === "standalone";
  const code = runtime.kind === "classroom" ? runtime.code : undefined;
  const post = runtime.kind === "classroom" ? runtime.request : unavailableRequest;
  const demoStore = runtime.kind !== "classroom" ? runtime.store : null;
  const [save, setSave] = React.useState<GameSave>(newGameSave);
  const current = React.useRef(save);
  const [session, setSession] = React.useState<PublicOvaSession | null>(null);
  const [admitted, setAdmitted] = React.useState(false);
  const [playerName, setPlayerName] = React.useState("");
  const [anonymousId, setAnonymousId] = React.useState("");
  const [ready, setReady] = React.useState(false);
  const [busy, setBusy] = React.useState(false);
  const [message, setMessage] = React.useState("");
  const [storageStatus, setStorageStatus] = React.useState("guardado en este dispositivo");
  const [syncStatus, setSyncStatus] = React.useState("");
  const [pointsStatus, setPointsStatus] = React.useState("");
  const [issuedAnonymousId, setIssuedAnonymousId] = React.useState<string | null>(null);
  const [conflict, setConflict] = React.useState<GameSave | null>(null);
  const store = React.useRef<PrivateStore | null>(null);
  const token = React.useRef<string | null>(null);
  const recovery = React.useRef("");
  const startRequest = React.useRef<{ requestId: string; recoveryCode: string } | null>(null);
  const syncing = React.useRef(false);
  const pendingWrites = React.useRef(0);
  const writeTail = React.useRef<Promise<void>>(Promise.resolve());
  const storageFailed = React.useRef(false);

  const persist = React.useCallback((next: GameSave) => {
    const stamped = { ...next, updatedAt: new Date().toISOString() };
    current.current = stamped; setSave(stamped); pendingWrites.current++;
    setStorageStatus("guardando en este dispositivo");
    const write = async () => {
      try {
        if (demo) await demoStore!.write(stamped); else if (store.current) await store.current.write(stamped); else throw new Error("El avance local todavía no está desbloqueado.");
        storageFailed.current = false; if (pendingWrites.current === 1) setStorageStatus("guardado en este dispositivo");
      } catch (e) { storageFailed.current = true; setStorageStatus("no se pudo guardar en este dispositivo"); setMessage(e instanceof Error ? e.message : "El almacenamiento no está disponible. Mantén esta ventana abierta."); throw e; }
      finally { pendingWrites.current--; }
    };
    writeTail.current = writeTail.current.catch(() => {}).then(write);
    // Keep rejection available to checkpoint operations while avoiding an unhandled event rejection.
    void writeTail.current.catch(() => {});
    return writeTail.current;
  }, [demo, demoStore]);
  React.useEffect(() => {
    if (demo) {
      let active = true;
      void (async () => {
        try { const value = await demoStore!.read(); const name = await demoStore!.readName(); if (active) { setPlayerName(name); current.current = value; setSave(value); } }
        catch { if (active) setMessage("No pudimos leer la demo anterior. Conservamos su copia. Puedes jugar en esta ventana; exporta tu avance si el guardado no está disponible."); }
        finally { if (active) setReady(true); }
      })();
      return () => { active = false; };
    }
    let alive = true;
    void post<{ session: PublicOvaSession }>({ action: "resolve", code }).then(result => {
      if (!alive) return; setSession(result.session);
      try { localStorage.setItem(`ova-public:${code}`, JSON.stringify(result.session)); } catch { /* Public cache is optional. */ }
    }).catch(e => {
      if (!alive) return;
      if (e instanceof AppError && e.code === "connectivity") {
        try { const cached = JSON.parse(localStorage.getItem(`ova-public:${code}`) ?? "null"); if (cached?.code === code) setSession(cached); } catch { /* No cached classroom. */ }
      }
      setMessage(e instanceof Error ? e.message : "No pudimos abrir el aula.");
    }).finally(() => { if (alive) setReady(true); });
    return () => { alive = false; };
  }, [code, demo, demoStore, post]);
  React.useEffect(() => {
    const unload = (e: BeforeUnloadEvent) => { if (pendingWrites.current || storageFailed.current) { e.preventDefault(); e.returnValue = ""; } };
    window.addEventListener("beforeunload", unload); return () => window.removeEventListener("beforeunload", unload);
  }, []);

  const sync = React.useCallback(async () => {
    if (demo || syncing.current || !recovery.current || conflict || (!current.current.pending.length && !current.current.challenges?.pending.length)) return;
    syncing.current = true;
    const hadMissions = current.current.pending.length > 0;
    try {
      await writeTail.current;
      if (!token.current) {
        const access = await post<Admission>(session?.mode === "named" ? { action: "resume", code, name: playerName } : { action: "resume", code, anonymousId });
        token.current = access.token;
      }
      while (current.current.pending.length) {
        const checkpoint = current.current.pending[0]; setSyncStatus("sincronizando misión");
        const result = await post<{ revision: number; progress: OvaProgress }>({ action: "checkpoint", token: token.current, data: checkpoint });
        const latest = current.current;
        await persist({ ...latest, revision: result.revision, pending: latest.pending.filter(c => c.operationId !== checkpoint.operationId) });
      }
      if (hadMissions) setSyncStatus("misión guardada en la nube");
      while (current.current.challenges?.pending.length) {
        const submission = current.current.challenges.pending[0]; setPointsStatus("Validando puntos…");
        const response = await post<PersonalChallenges>({ action: "challenge", token: token.current, data: submission });
        const latest = current.current; const book = latest.challenges!;
        await persist({ ...latest, challenges: { ...book, confirmed: response.confirmed, publicAlias: response.publicAlias ?? undefined, pending: book.pending.filter(p => p.challengeId !== submission.challengeId || p.seasonId !== submission.seasonId || replayChallenge(p.challengeId, p.events).score > (response.confirmed[p.challengeId]?.score ?? 0)) } });
      }
      setPointsStatus("Puntos confirmados");
      if (!hadMissions) setSyncStatus("puntos guardados en la nube");
      setMessage("");
    } catch (e) {
      setSyncStatus(e instanceof AppError && e.code === "connectivity" ? "sin conexión / sincronización pendiente" : "sincronización pendiente");
      if (e instanceof AppError && e.status === 401) token.current = null;
      if (current.current.challenges?.pending.length) setPointsStatus("Puntos pendientes de sincronizar");
      setMessage(e instanceof AppError && e.code === "conflict" ? "Hay una versión diferente en otro equipo. Vuelve al inicio y recupera la partida para compararlas; tu copia local se conserva." : e instanceof Error ? e.message : "La misión sigue guardada en este dispositivo. Reintenta cuando vuelva la conexión.");
    } finally { syncing.current = false; }
  }, [anonymousId, code, conflict, demo, persist, playerName, session?.mode, post]);
  React.useEffect(() => {
    let alive = true;
    let retry: ReturnType<typeof setTimeout> | undefined;
    const online = async () => {
      clearTimeout(retry);
      await sync();
      // The online event can precede the transport becoming usable. One bounded
      // retry preserves the same idempotent checkpoint; never poll indefinitely.
      if (alive && navigator.onLine) retry = setTimeout(() => { if (navigator.onLine) void sync(); }, 1000);
    };
    window.addEventListener("online", online);
    return () => { alive = false; clearTimeout(retry); window.removeEventListener("online", online); };
  }, [sync]);
  React.useEffect(() => { if (admitted && (save.pending.length || save.challenges?.pending.length) && !conflict) void sync(); }, [admitted, save.pending.length, save.challenges?.pending.length, conflict, sync]);

  async function enter(action: "start" | "resume", name: string, rawAnonymousId: string): Promise<boolean> {
    if (demo) return false;
    setBusy(true); setMessage("");
    try {
      if (action === "start" && !startRequest.current) startRequest.current = { requestId: randomHex(16), recoveryCode: randomHex(12).toUpperCase() };
      const named = session?.mode === "named";
      if (admitted && named && name.trim().replace(/\s+/g, " ") !== playerName) throw new Error("Para abrir otra partida, primero elige Cambiar de jugador.");
      if (admitted && !named && rawAnonymousId.trim().toLowerCase() !== anonymousId) throw new Error("Para abrir otra partida, primero elige Cambiar de jugador.");
      const access = await post<Admission>(action === "start" ? { action: "begin", code, ...startRequest.current, ...(named ? { name } : {}) } : named ? { action: "resume", code, name } : { action: "resume", code, anonymousId: rawAnonymousId });
      const secret = access.localCode ?? "";
      const vault = await privateStore(code!, secret); const local = await vault.read();
      if (admitted && recovery.current && secret !== recovery.current) throw new Error("Para abrir otra partida, primero elige Cambiar de jugador.");
      store.current = vault; recovery.current = secret; token.current = access.token; setSession(access.session);
      setPlayerName(access.session.mode === "named" ? access.run.name ?? "" : "");
      setAnonymousId(access.session.mode === "anonymous" ? access.run.anonymousId ?? "" : "");
      let merged = local ? reconcileSave(local, access.run) : { save: { ...newGameSave(), participantId: access.run.participantId, progress: validateOvaProgress(access.run.progress), revision: access.run.revision }, conflict: false };
      const book = local?.challenges ?? emptyChallenges(); const remoteBook = access.run.challenges;
      if (remoteBook) {
        const sameSeason = book.seasonId === remoteBook.seasonId;
        if (!sameSeason && book.pending.length) setMessage("Tu docente abrió otro ciclo. Las marcas locales siguen como práctica; los puntos pendientes del ciclo anterior no se trasladan al nuevo.");
        const challenges: ChallengeBook = { ...book, seasonId: remoteBook.seasonId, confirmed: remoteBook.confirmed, publicAlias: remoteBook.publicAlias ?? undefined, pending: sameSeason ? book.pending.filter(p => replayChallenge(p.challengeId, p.events).score > (remoteBook.confirmed[p.challengeId]?.score ?? 0)) : [] };
        merged.save = { ...merged.save, challenges };
      }
      // Migrate only the authenticated participant's previous tab draft, never another player's.
      if (!local) {
        try {
          const key = `ova-draft:${code}:${access.run.participantId}`; const raw = sessionStorage.getItem(key);
          if (raw) { const old = JSON.parse(raw); if (old.revision === access.run.revision) merged.save = parseGameSave({ ...merged.save, progress: old.progress }); sessionStorage.removeItem(key); }
        } catch { /* The valid remote checkpoint remains available. */ }
      }
      if (merged.conflict && local) { current.current = local; setSave(local); setConflict(merged.save); setMessage("Este dispositivo y la nube tienen avances distintos. Revisa las dos versiones antes de continuar."); }
      else { setConflict(null); await persist(merged.save); }
      setAdmitted(true); startRequest.current = null;
      if (action === "start" && !named) setIssuedAnonymousId(access.run.anonymousId ?? null);
      return true;
    } catch (e) { setMessage(e instanceof Error ? e.message : "No pudimos recuperar la aventura."); return false; }
    finally { setBusy(false); }
  }
  function update(progress: OvaProgress) { void persist({ ...current.current, progress }); }
  function updateChallenge(id: string, draft: ChallengeDraft) {
    const c = challengeById(id); const state = replayChallenge(id, draft.events); const old = current.current; const book = old.challenges ?? emptyChallenges();
    let next = { ...book, drafts: { ...book.drafts, [id]: draft } };
    if (state.finished && draft.status === "success") {
      const result = { challengeId: id, missionId: c.missionId, score: state.score, badge: c.badge };
      next = { ...next, best: { ...book.best, [id]: (book.best[id]?.score ?? 0) > result.score ? book.best[id] : result } };
      if (!demo && state.score > (book.confirmed[id]?.score ?? 0)) {
        const existing = book.pending.find(p => p.challengeId === id);
        if (!existing || replayChallenge(id, existing.events).score <= state.score) next.pending = [...book.pending.filter(p => p.challengeId !== id), { challengeId: id, events: draft.events, scoringVersion: SCORING_VERSION, seasonId: book.seasonId }];
        setPointsStatus("Puntos pendientes de sincronizar");
      }
    }
    void persist({ ...old, challenges: next });
  }
  async function complete(progress: OvaProgress, missionId: string) {
    const old = current.current;
    const pending = demo ? [] : [...old.pending, { operationId: randomHex(16), revision: old.revision + old.pending.length, missionId, progress: completedSnapshot(progress) }];
    await persist({ ...old, progress, pending, finaleSeen: old.finaleSeen || grandFinalUnlocked(progress) });
    if (!demo) void sync();
  }
  function markFinaleSeen() {
    if (!current.current.finaleSeen && grandFinalUnlocked(current.current.progress)) void persist({ ...current.current, finaleSeen: true });
  }
  async function useRemote() { if (!conflict) return; try { store.current?.backup(); await persist(conflict); setConflict(null); setMessage("Continuamos con la nube. La copia anterior quedó protegida en este dispositivo."); } catch { setMessage("No pudimos conservar la copia local. Las versiones siguen separadas; libera espacio y reintenta."); } }
  async function retryStorage() { try { await persist(current.current); if (!demo) await sync(); } catch { /* persist explains the failure without discarding the current game. */ } }
  async function leave() {
    if (syncing.current) { setMessage("Espera a que termine la sincronización antes de cambiar de jugador."); return false; }
    await writeTail.current.catch(() => {}); await store.current?.clear();
    if (code && current.current.participantId) sessionStorage.removeItem(`ova-draft:${code}:${current.current.participantId}`);
    token.current = null; recovery.current = ""; store.current = null; startRequest.current = null; setIssuedAnonymousId(null); setConflict(null); setAdmitted(false); setPlayerName(""); setAnonymousId(""); current.current = newGameSave(); setSave(current.current); setSyncStatus(""); setPointsStatus(""); setMessage(""); return true;
  }
  async function enterDemo(rawName: string): Promise<boolean> {
    if (!demo || !ready) return false;
    const name = demoName(rawName);
    if (Array.from(name).length < 2) { setMessage("Escribe un nombre de usuario de 2 a 32 caracteres."); return false; }
    setBusy(true); setMessage("");
    try {
      await writeTail.current;
      if (demoStore!.selectName) { const value = await demoStore!.selectName(name); current.current = value; setSave(value); }
      else await demoStore!.writeName(name);
      setPlayerName(name); setAdmitted(true); return true;
    } catch { setMessage("No pudimos abrir la aventura guardada. Tus respaldos se conservan; vuelve a intentarlo."); return false; }
    finally { setBusy(false); }
  }
  async function resetDemo() {
    if (!demo) return;
    // Drain prior writes so a queued checkpoint cannot resurrect the cleared demo.
    setBusy(true);
    await writeTail.current.catch(() => {});
    try { await demoStore!.clear(); await demoStore!.clearName(); const value = newGameSave(); current.current = value; setSave(value); setPlayerName(""); setAdmitted(false); setMessage(""); setSyncStatus(""); setStorageStatus("guardado en este dispositivo"); storageFailed.current = false; }
    catch { setMessage("No pudimos reiniciar la aventura. Tu avance sigue disponible."); }
    finally { setBusy(false); }
  }
  return { refreshIndependent: async () => { if (!standalone || !demoStore) return; await writeTail.current; const value = await demoStore.read(); current.current = value; setSave(value); setPlayerName(await demoStore.readName()); setAdmitted(false); }, flushLocal: async () => { await writeTail.current; if (storageFailed.current) throw new Error("Guarda o exporta la aventura antes de actualizar."); }, demo, standalone, archivesOnReset: Boolean(demoStore?.archivesOnReset), playerName, anonymousId, enterDemo, save, session, admitted, ready, busy, message, setMessage, storageStatus, syncStatus, pointsStatus, issuedAnonymousId, hideAnonymousId: () => setIssuedAnonymousId(null), conflict, enter, update, updateChallenge, complete, markFinaleSeen, sync, retryStorage, useRemote, leave, resetDemo };
}

export type OvaGameController = ReturnType<typeof useOvaController>;
