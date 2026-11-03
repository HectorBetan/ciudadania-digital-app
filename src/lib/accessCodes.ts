// Pure helpers: public access must not initialize Firebase Auth or Firestore.
export function normalizeInstitutionCode(value: string) {
  return value.trim().replace(/\s+/g, "").toUpperCase();
}
export function normalizeSessionAccessCode(value: string) {
  return value.trim().replace(/\s+/g, "");
}
export function studentAccessProofKey(instId: string, sid: string) {
  return `cdec_access_proof:${instId}:${sid}`;
}
export function isSurveyAccessCode(value: string) {
  return /^(?:[A-HJ-NP-Z2-9]{6}|[A-F0-9]{14})$/i.test(value);
}
