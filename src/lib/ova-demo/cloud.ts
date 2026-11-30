import { initializeApp, getApps } from "firebase/app";
import { initializeAuth, indexedDBLocalPersistence, connectAuthEmulator, signInAnonymously } from "firebase/auth";
import { getFirestore, connectFirestoreEmulator, doc, runTransaction, getDocFromServer } from "firebase/firestore";
import type { FrozenOperation } from "./database";
import { sha256 } from "./database";

export interface DemoCloud {
  identity(): Promise<string>;
  send(operation: FrozenOperation, uid: string): Promise<{ id: string; hash: string; revision: number }>;
  read?(sessionId: string, uid: string): Promise<{ payload: string; revision: number } | null>;
}
export interface DemoCloudConfig { projectId: string; apiKey: string; appId: string; authDomain?: string; emulator?: boolean }
let cached: DemoCloud | undefined;
export function configuredCloud(): DemoCloud | null {
  const projectId = process.env.NEXT_PUBLIC_OVA_DEMO_PROJECT_ID;
  const apiKey = process.env.NEXT_PUBLIC_OVA_DEMO_API_KEY;
  const appId = process.env.NEXT_PUBLIC_OVA_DEMO_APP_ID;
  if (!projectId || !apiKey || !appId) return null;
  return cached ??= createDemoCloud({ projectId, apiKey, appId, authDomain: process.env.NEXT_PUBLIC_OVA_DEMO_AUTH_DOMAIN, emulator: process.env.NEXT_PUBLIC_OVA_DEMO_EMULATORS === "true" });
}
export function createDemoCloud(config: DemoCloudConfig, name = "guardianes-demo") : DemoCloud {
  if (config.emulator && !config.projectId.startsWith("demo-")) throw new Error("Las pruebas requieren un proyecto demo.");
  if (getApps().some(app => app.name === name)) throw new Error("La instancia de demostración ya está inicializada.");
  const app = initializeApp({ projectId: config.projectId, apiKey: config.apiKey, appId: config.appId, ...(config.authDomain ? { authDomain: config.authDomain } : {}) }, name);
  const auth = initializeAuth(app, { persistence: indexedDBLocalPersistence });
  const db = getFirestore(app);
  if (config.emulator) { connectAuthEmulator(auth, "http://127.0.0.1:9099", { disableWarnings: true }); connectFirestoreEmulator(db, "127.0.0.1", 8080); }
  return {
    async identity() {
      await auth.authStateReady();
      const user = auth.currentUser ?? (await signInAnonymously(auth)).user;
      if (!user.isAnonymous) throw Object.assign(new Error("Identidad demo no válida."), { code: "auth/invalid-user" });
      return user.uid;
    },
    async read(sessionId, uid) {
      if (auth.currentUser?.uid !== uid || !auth.currentUser.isAnonymous) throw Object.assign(new Error("No está disponible la identidad de esta aventura."), { code: "auth/invalid-user" });
      const session = await getDocFromServer(doc(db, "ova_demo_sessions", sessionId));
      if (!session.exists()) return null;
      if (session.data().ownerUid !== uid) throw Object.assign(new Error("La aventura pertenece a otra identidad."), { code: "demo/conflict" });
      const record = await getDocFromServer(doc(db, "ova_demo_sessions", sessionId, "records", session.data().lastOperation));
      const data = record.data();
      if (!data || data.revision !== session.data().revision || await sha256(data.payload) !== data.hash) throw new Error("La copia no pasó la verificación de integridad.");
      return { payload: data.payload, revision: data.revision };
    },
    async send(operation, uid) {
      if (auth.currentUser?.uid !== uid || !auth.currentUser.isAnonymous) throw Object.assign(new Error("Cambió la identidad demo."), { code: "auth/invalid-user" });
      const parent = doc(db, "ova_demo_sessions", operation.sessionId);
      const record = doc(parent, "records", operation.id);
      return runTransaction(db, async tx => {
        const [saved, session] = await Promise.all([tx.get(record), tx.get(parent)]);
        if (saved.exists()) {
          const receipt = saved.data();
          if (receipt.hash !== operation.hash || receipt.payload !== operation.payload || receipt.revision !== operation.expectedRevision + 1 || session.data()?.ownerUid !== uid) throw Object.assign(new Error("La copia remota tiene otro contenido."), { code: "demo/conflict" });
          return { id: operation.id, hash: receipt.hash as string, revision: receipt.revision as number };
        }
        if ((session.exists() && session.data().ownerUid !== uid) || (session.data()?.revision ?? 0) !== operation.expectedRevision) throw Object.assign(new Error("Hay otra revisión remota. Se conserva tu copia local."), { code: "demo/conflict" });
        const revision = operation.expectedRevision + 1;
        tx.set(parent, { ownerUid: uid, kind: "demo", schemaVersion: 1, revision, lastOperation: operation.id, updatedAt: new Date().toISOString() });
        tx.set(record, { ownerUid: uid, kind: "demo", schemaVersion: 1, revision, sequence: operation.sequence, hash: operation.hash, payload: operation.payload });
        return { id: operation.id, hash: operation.hash, revision };
      });
    },
  };
}
