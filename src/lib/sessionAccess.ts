import { collection, doc, getDoc, getDocs, limit, query, where } from "firebase/firestore";
import { db } from "@/lib/firebase";
import type { SessionDoc } from "@/lib/types";

export function normalizeInstitutionCode(value: string) {
  return value.trim().replace(/\s+/g, "").toUpperCase();
}

export function normalizeSessionAccessCode(value: string) {
  return value.trim().replace(/\s+/g, "");
}

function unique(values: string[]) {
  return Array.from(new Set(values.filter(Boolean)));
}

function sessionCodeCandidates(value: string) {
  const compact = normalizeSessionAccessCode(value);
  return unique([compact, compact.toUpperCase()]);
}

export function studentAccessProofKey(instId: string, sid: string) {
  return `cdec_access_proof:${instId}:${sid}`;
}

export function legacyStudentPasswordKey(instId: string, sid: string) {
  return `cdec_access_password:${instId}:${sid}`;
}

export async function resolveStudentSession(instInput: string, sessionInput: string) {
  const compactInst = instInput.trim().replace(/\s+/g, "");
  const instCandidates = unique([normalizeInstitutionCode(instInput), compactInst]);
  const codeCandidates = sessionCodeCandidates(sessionInput);

  for (const instId of instCandidates) {
    for (const code of codeCandidates) {
      const directSnap = await getDoc(doc(db, "institutions", instId, "sessions", code));
      if (directSnap.exists()) {
        const data = directSnap.data() as SessionDoc;
        return { instId, sid: directSnap.id, session: { ...data, instId, sid: directSnap.id } as SessionDoc };
      }
    }

    for (const code of codeCandidates) {
      const q = query(
        collection(db, "institutions", instId, "sessions"),
        where("sessionCode", "==", code.toUpperCase()),
        limit(1),
      );
      const snap = await getDocs(q);
      const found = snap.docs[0];
      if (found) {
        const data = found.data() as SessionDoc;
        return { instId, sid: found.id, session: { ...data, instId, sid: found.id } as SessionDoc };
      }
    }
  }

  return null;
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
