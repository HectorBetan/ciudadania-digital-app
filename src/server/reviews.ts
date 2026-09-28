import "server-only";
import { FieldValue } from "firebase-admin/firestore";
import { authorize, type Actor } from "./authorization";
import { adminDb } from "./firebaseAdmin";
import { AppError, documentId, keys, record, textValue } from "@/lib/contracts";
import { calculateValidationSummary, clampThreshold } from "@/lib/instrumentDomain";
import { getCdecItems, getDilemmasForSession, getPcdeForm } from "@/lib/banks";
import type { InstrumentItemDoc, ReviewScoreDoc } from "@/lib/instruments";

export async function saveOrRecalculateReview(actor: Actor, input: unknown) {
  const b = record(input); keys(b, ["action","instId","module","cycle","itemId","clarity","relevance","representativeness","recommendation","comment"]);
  const writing = b.action === "save";
  if (!writing && b.action !== "recalculate") throw new AppError("validation", "Operación inválida.");
  const instId = authorize(actor,b.instId, writing ? ["teacher","expert"] : ["teacher"]);
  const module = textValue(b.module); const cycle = textValue(b.cycle); const itemId = documentId(b.itemId);
  if (!["cdec","dilemmas","pcde"].includes(module) || (cycle !== "23" && cycle !== "45")) throw new AppError("validation", "Ítem inválido.");
  for (const key of ["clarity","relevance","representativeness"]) if (writing && ![1,2,3,4].includes(b[key] as number)) throw new AppError("validation", "Los tres criterios requieren un valor entre 1 y 4.");
  if (writing && !["conservar","ajustar","revisar","reubicar","eliminar"].includes(String(b.recommendation))) throw new AppError("validation", "Recomendación inválida.");
  const db = adminDb(); const itemRef = db.doc(`institutions/${instId}/instrument_items/${module}_${cycle}_${itemId}`);
  const reviewRef = db.doc(`institutions/${instId}/expert_reviews/${module}_${cycle}_${itemId}__${actor.email}`);
  return db.runTransaction(async tx => {
    const [itemSnap, setting, all, previous] = await Promise.all([
      tx.get(itemRef), tx.get(db.doc(`institutions/${instId}/settings/instrument`)),
      tx.get(db.collection(`institutions/${instId}/expert_reviews`).where("module","==",module).where("cycle","==",cycle).where("itemId","==",itemId)), tx.get(reviewRef)
    ]);
    const item = itemSnap.data() as InstrumentItemDoc | undefined;
    let itemText = item?.text;
    if (item && module === "dilemmas") itemText = `${item.title ?? item.itemId}\n\nSituación: ${cycle === "23" ? (item.situation23 ?? item.text) : (item.situation45 ?? item.text)}\n\nPreguntas: ${(item.questions ?? []).join(" | ")}`;
    if (!item) {
      if (module === "cdec") itemText = getCdecItems(cycle,"full").items.find((i: { id: string }) => i.id === itemId)?.text;
      else if (module === "dilemmas") {
        const d = [...getDilemmasForSession(cycle,"A"),...getDilemmasForSession(cycle,"B")].find(i => i.id === itemId);
        if (d) itemText = `${d.title}\n\nSituación: ${cycle === "23" ? d.situation23 : d.situation45}\n\nPreguntas: ${d.questions.join(" | ")}`;
      } else itemText = [...getPcdeForm(cycle === "23" ? "student23" : "student45"),...(cycle === "23" ? getPcdeForm("guardian23") : [])].find((i: { id: string }) => i.id === itemId)?.text;
    }
    if (!itemText) throw new AppError("validation", "El ítem no existe.");
    const reviews = all.docs.filter(d => (!writing || d.id !== reviewRef.id) && d.data().authorVerified === true && d.data().itemText === itemText).map(d => d.data() as ReviewScoreDoc);
    if (writing) {
      const review = { instId, module, cycle, itemId, itemText, clarity: b.clarity as number, relevance: b.relevance as number, representativeness: b.representativeness as number, recommendation: b.recommendation, comment: textValue(b.comment ?? ""), expertEmail: actor.email,
        authorVerified: true, createdAt: previous.data()?.createdAt ?? FieldValue.serverTimestamp(), updatedAt: FieldValue.serverTimestamp() };
      reviews.push(review as ReviewScoreDoc); tx.set(reviewRef, review);
    }
    const summary = calculateValidationSummary(reviews, clampThreshold(setting.data()?.validationThreshold ?? 50));
    if (itemSnap.exists) tx.update(itemRef, { validation: { ...summary, updatedAt: FieldValue.serverTimestamp() }, updatedAt: FieldValue.serverTimestamp() });
    return summary;
  });
}
