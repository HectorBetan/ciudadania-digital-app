import { endpoint, jsonBody } from "@/server/http";
import { adminDb } from "@/server/firebaseAdmin";
import { resolveSurvey } from "@/server/surveys";
import { resolveUnit } from "@/server/units";
import { resolveResearch } from "@/server/research";
import { resolveOva } from "@/server/ova";
import { limitAdmission } from "@/server/rateLimit";
import { AppError, keys, textValue } from "@/lib/contracts";
import { surveyCatalog, type SurveyId } from "@/lib/surveys/catalog";
export const runtime = "nodejs";
export async function POST(request: Request) {
  return endpoint(async () => {
    const body = await jsonBody(request); keys(body, ["code"]); const code = textValue(body.code, 14, 6).toUpperCase();
    if (!/^[A-Z2-9]{6}$/.test(code) && !/^[A-F0-9]{14}$/.test(code)) throw new AppError("session", "No encontramos esa actividad.", 404);
    limitAdmission("resolve", code, 120);
    const target = (await adminDb().doc(`access_codes/${code}`).get()).data();
    if (target?.type === "research") { await resolveResearch(code); return { path: `/investigacion/${code}` }; }
    if (target?.type === "didactic_unit") { await resolveUnit(code); return { path: `/unidad/${code}` }; }
    if (target?.type === "ova") { await resolveOva(code); return { path: `/ova/${code}` }; }
    const access = await resolveSurvey(code); const id = access.definition.id as SurveyId;
    if (!surveyCatalog[id]) throw new AppError("session", "Esta actividad no está disponible.", 404);
    return { path: `${surveyCatalog[id].participantPath}/${code}` };
  });
}
