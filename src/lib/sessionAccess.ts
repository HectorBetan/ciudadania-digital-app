import { collection, getDocs, limit, query, where } from "firebase/firestore";
import { db } from "@/lib/firebase";

export { normalizeInstitutionCode, normalizeSessionAccessCode, studentAccessProofKey } from "./accessCodes";

export function legacyStudentPasswordKey(instId: string, sid: string) {
  return `cdec_access_password:${instId}:${sid}`;
}

export function generateSessionCode() {
  const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  const bytes = new Uint8Array(6);
  crypto.getRandomValues(bytes);
  let out = "";
  for (let i = 0; i < bytes.length; i++) out += alphabet[bytes[i] % alphabet.length];
  return out;
}

export async function generateUniqueSessionCode(instId: string) {
  for (let attempt = 0; attempt < 12; attempt++) {
    const code = generateSessionCode();
    const snap = await getDocs(query(
      collection(db, "institutions", instId, "sessions"),
      where("sessionCode", "==", code),
      limit(1),
    ));
    if (snap.empty) return code;
  }
  return `${Date.now()}`.slice(-6);
}
