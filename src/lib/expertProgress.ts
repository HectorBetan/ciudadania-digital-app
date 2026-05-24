import { collection, getDocs, query, where } from "firebase/firestore";
import { db } from "@/lib/firebase";
import type { Cycle } from "@/lib/types";
import type { InstrumentItemDoc, InstrumentModule } from "@/lib/instruments";
import { listInstrumentItems } from "@/lib/instruments";
import { RESEARCH_SCOPE } from "@/lib/researchConfig";

export type ExpertReviewDoc = {
  instId: string;
  module: InstrumentModule;
  cycle: Cycle;
  itemId: string;
  itemText?: string;
  clarity?: number;
  relevance?: number;
  representativeness?: number;
  recommendation?: "conservar" | "ajustar" | "revisar" | "reubicar" | "eliminar";
  comment?: string;
  expertEmail?: string;
  createdAt?: any;
  updatedAt?: any;
};

export type ExpertWorkUnit = {
  module: InstrumentModule;
  cycle: Cycle;
  label: string;
  total: number;
  reviewed: number;
  pending: number;
  percent: number;
  lowScores: number;
  withComments: number;
  hrefAll: string;
  hrefPending: string;
  hrefCompleted: string;
};

export type ExpertProgressSummary = {
  instId: string;
  expertEmail: string;
  totalItems: number;
  reviewedItems: number;
  pendingItems: number;
  percent: number;
  lowScores: number;
  withComments: number;
  units: ExpertWorkUnit[];
};

export const EXPERT_REVIEW_MODULES: { module: InstrumentModule; cycle: Cycle; label: string; visibleInThesis: boolean }[] = [
  { module: "cdec", cycle: "45", label: "CDEC-P 4º–5º", visibleInThesis: true },
  { module: "dilemmas", cycle: "45", label: "Dilemas 4º–5º", visibleInThesis: true },
  { module: "cdec", cycle: "23", label: "CDEC-P 2º–3º", visibleInThesis: true },
  { module: "dilemmas", cycle: "23", label: "Dilemas 2º–3º", visibleInThesis: true },
  { module: "pcde", cycle: "45", label: "PCDE 4º–5º reservado", visibleInThesis: false },
  { module: "pcde", cycle: "23", label: "PCDE 2º–3º reservado", visibleInThesis: false },
];

export function expertReviewKey(module: InstrumentModule, cycle: Cycle, itemId: string) {
  return `${module}__${cycle}__${itemId}`;
}

export function hasCompleteExpertReview(review?: ExpertReviewDoc) {
  if (!review) return false;
  return [review.clarity, review.relevance, review.representativeness].every((value) => [1, 2, 3, 4].includes(Number(value))) && !!review.recommendation;
}

export function reviewHasLowScore(review?: ExpertReviewDoc) {
  if (!review) return false;
  return [review.clarity, review.relevance, review.representativeness].some((value) => Number(value) > 0 && Number(value) < 3);
}

export function reviewHasComment(review?: ExpertReviewDoc) {
  return !!review?.comment?.trim();
}

export function itemIsInExpertScope(item: InstrumentItemDoc, includeReserved = false) {
  if (item.active === false) return false;
  if (item.module === "pcde") return includeReserved || RESEARCH_SCOPE.pcdeVisibleInThesis;
  return item.includeInThesis !== false;
}

export async function loadExpertReviewsForInstitution(instId: string, expertEmail: string) {
  if (!expertEmail) return [];
  const ref = collection(db, "institutions", instId, "expert_reviews");
  const q = query(ref, where("expertEmail", "==", expertEmail.toLowerCase()));
  const snap = await getDocs(q);
  return snap.docs.map((d) => d.data() as ExpertReviewDoc);
}

export function buildExpertReviewMap(reviews: ExpertReviewDoc[]) {
  const map = new Map<string, ExpertReviewDoc>();
  for (const review of reviews) {
    if (!review.module || !review.cycle || !review.itemId) continue;
    map.set(expertReviewKey(review.module, review.cycle, review.itemId), review);
  }
  return map;
}

export function buildExpertProgressSummary(params: {
  instId: string;
  expertEmail: string;
  items: InstrumentItemDoc[];
  reviews: ExpertReviewDoc[];
  includeReserved?: boolean;
}): ExpertProgressSummary {
  const { instId, expertEmail, items, reviews, includeReserved = false } = params;
  const reviewMap = buildExpertReviewMap(reviews);
  const activeItems = items.filter((item) => itemIsInExpertScope(item, includeReserved));

  const units = EXPERT_REVIEW_MODULES
    .filter((unit) => includeReserved || unit.visibleInThesis || RESEARCH_SCOPE.pcdeVisibleInThesis)
    .map((unit) => {
      const unitItems = activeItems.filter((item) => item.module === unit.module && item.cycle === unit.cycle);
      const unitReviews = unitItems.map((item) => reviewMap.get(expertReviewKey(unit.module, unit.cycle, item.itemId)));
      const reviewed = unitReviews.filter(hasCompleteExpertReview).length;
      const total = unitItems.length;
      const pending = Math.max(0, total - reviewed);
      const percent = total ? Math.round((reviewed / total) * 100) : 0;
      const base = `/expert/review?inst=${encodeURIComponent(instId)}&module=${unit.module}&cycle=${unit.cycle}`;
      return {
        ...unit,
        total,
        reviewed,
        pending,
        percent,
        lowScores: unitReviews.filter(reviewHasLowScore).length,
        withComments: unitReviews.filter(reviewHasComment).length,
        hrefAll: `${base}&filter=all`,
        hrefPending: `${base}&filter=pending`,
        hrefCompleted: `${base}&filter=completed`,
      } satisfies ExpertWorkUnit;
    });

  const totalItems = units.reduce((sum, unit) => sum + unit.total, 0);
  const reviewedItems = units.reduce((sum, unit) => sum + unit.reviewed, 0);
  const pendingItems = Math.max(0, totalItems - reviewedItems);
  const percent = totalItems ? Math.round((reviewedItems / totalItems) * 100) : 0;

  return {
    instId,
    expertEmail: expertEmail.toLowerCase(),
    totalItems,
    reviewedItems,
    pendingItems,
    percent,
    lowScores: units.reduce((sum, unit) => sum + unit.lowScores, 0),
    withComments: units.reduce((sum, unit) => sum + unit.withComments, 0),
    units,
  };
}

export async function loadExpertProgressSummary(instId: string, expertEmail: string, includeReserved = false) {
  const [items, reviews] = await Promise.all([
    listInstrumentItems(instId),
    loadExpertReviewsForInstitution(instId, expertEmail),
  ]);
  return buildExpertProgressSummary({ instId, expertEmail, items, reviews, includeReserved });
}
