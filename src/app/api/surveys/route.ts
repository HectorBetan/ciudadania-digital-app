import { endpoint, jsonBody } from "@/server/http";
import { authenticate } from "@/server/authorization";
import { createSurveySession, manageSurveySessions, surveyResults } from "@/server/surveys";
import { AppError, keys } from "@/lib/contracts";
export const runtime = "nodejs";
export async function POST(request: Request) {
  return endpoint(async () => {
    const actor = await authenticate(request); const body = await jsonBody(request); keys(body, ["action", "data"]);
    if (body.action === "create") return createSurveySession(actor, body.data);
    if (body.action === "manage") return manageSurveySessions(actor, body.data);
    if (body.action === "results") return surveyResults(actor, body.data);
    throw new AppError("validation", "Operación inválida.");
  });
}
