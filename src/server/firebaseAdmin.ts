import "server-only";
import { createPrivateKey } from "node:crypto";
import { cert, getApps, initializeApp } from "firebase-admin/app";
import { getFirestore } from "firebase-admin/firestore";
import { getAuth } from "firebase-admin/auth";
import { AppError } from "@/lib/contracts";

function adminApp() {
  const projectId = process.env.FIREBASE_ADMIN_PROJECT_ID;
  if (!projectId) throw new AppError("configuration", "El servidor de recepción no está configurado.", 503);
  const emulator = process.env.FIRESTORE_EMULATOR_HOST;
  const authEmulator = process.env.FIREBASE_AUTH_EMULATOR_HOST;
  if (!!emulator !== !!authEmulator || (authEmulator && !/^(127\.0\.0\.1|localhost):\d+$/.test(authEmulator))) throw new AppError("configuration", "Auth y Firestore deben usar juntos emuladores locales.", 503);
  if (!emulator && projectId.startsWith("demo-")) throw new AppError("configuration", "El proyecto demo requiere emuladores.", 503);
  if (emulator && (!projectId.startsWith("demo-") || !/^(127\.0\.0\.1|localhost):\d+$/.test(emulator))) {
    throw new AppError("configuration", "El emulador requiere un proyecto demo y una dirección local.", 503);
  }
  const existing = getApps().find(app => app.name === "platform-server");
  if (existing) return existing;
  if (emulator) return initializeApp({ projectId }, "platform-server");
  const clientEmail = process.env.FIREBASE_ADMIN_CLIENT_EMAIL;
  const privateKey = process.env.FIREBASE_ADMIN_PRIVATE_KEY?.replace(/\\n/g, "\n");
  if (!clientEmail || !privateKey) throw new AppError("configuration", "Faltan credenciales privadas del servidor.", 503);
  try { createPrivateKey(privateKey); }
  catch { throw new AppError("configuration", "La clave privada de Firebase Admin no tiene un formato válido.", 503); }
  return initializeApp({ credential: cert({ projectId, clientEmail, privateKey }), projectId }, "platform-server");
}
export const adminDb = () => getFirestore(adminApp());
export const adminAuth = () => getAuth(adminApp());
