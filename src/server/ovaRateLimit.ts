import "server-only";
import { createHmac } from "node:crypto";
import { Timestamp } from "firebase-admin/firestore";
import { adminDb } from "./firebaseAdmin";
import { AppError } from "@/lib/contracts";

/** Shared across server instances. No raw IP, name, or recovery code is stored. */
export async function limitOvaRecovery(code: string, address: string, recovery: string, now = Date.now()) {
  const secret = process.env.PARTICIPATION_SECRET;
  if (!secret || secret.length < 32) throw new AppError("configuration", "Falta la configuración de acceso seguro.", 503);
  const hash = (v: string) => createHmac("sha256", secret).update(v).digest("hex");
  const ids = [hash(`ova-ip|${code}|${address}`), hash(`ova-secret|${code}|${address}|${recovery}`)];
  const refs = ids.map(id => adminDb().collection("ova_recovery_limits").doc(id));
  await adminDb().runTransaction(async tx => {
    const docs = await Promise.all(refs.map(ref => tx.get(ref)));
    const values = docs.map(doc => { const d = doc.data(); return d && d.until > now ? { count: Number(d.count), until: Number(d.until) } : { count: 0, until: now + 60000 }; });
    if (values[0].count >= 60 || values[1].count >= 8) throw new AppError("rate_limit", "Espera un minuto antes de volver a intentar recuperar la aventura.", 429);
    refs.forEach((ref, i) => tx.set(ref, { count: values[i].count + 1, until: values[i].until, expiresAt: Timestamp.fromMillis(values[i].until + 86400000) }));
  });
}
