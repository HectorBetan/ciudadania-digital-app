import { endpoint, jsonBody } from "@/server/http";
import { receiveSurvey, resolveSurvey } from "@/server/surveys";
import { AppError, keys } from "@/lib/contracts";
import { limitAdmission } from "@/server/rateLimit";
import { verifyAdmission } from "@/server/tokens";
export const runtime = "nodejs";
export async function POST(request: Request) {
  return endpoint(async () => {
    const b = await jsonBody(request); keys(b, ["action", "code", "token", "submission"]);
    // Administrative cookies and Authorization are deliberately never used here.
    if (b.action === "resolve") { limitAdmission("survey-resolve", b.code, 300); return resolveSurvey(b.code); }
    if (b.action === "submit") { const a = verifyAdmission(b.token, "survey"); limitAdmission("survey-submit", `${a.instId}:${a.sid}`, 600); return receiveSurvey(b.token, b.submission); }
    throw new AppError("validation", "Operación inválida.");
  });
}
