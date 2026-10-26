import { endpoint, jsonBody } from "@/server/http";
import { AppError, keys } from "@/lib/contracts";
import { beginResearch, checkResearchCode, receiveResearch, resolveResearch } from "@/server/research";
import { limitAdmission } from "@/server/rateLimit";
export const runtime = "nodejs";
export async function POST(request: Request) {
  return endpoint(async () => {
    const body = await jsonBody(request); keys(body, ["action", "code", "token", "submission", "participantCode", "pendingAttemptId"]);
    if (body.action === "resolve") { limitAdmission("research-resolve", String(body.code), 120); return resolveResearch(body.code); }
    if (body.action === "begin") { limitAdmission("research-begin", String(body.token).slice(0, 80), 120); return beginResearch(body.token); }
    if (body.action === "check") { limitAdmission("research-check", String(body.token).slice(0, 80), 300); return checkResearchCode(body.token, { participantCode: body.participantCode, ...(body.pendingAttemptId === undefined ? {} : { pendingAttemptId: body.pendingAttemptId }) }); }
    if (body.action === "submit") { limitAdmission("research-submit", String(body.token).slice(0, 80), 120); return receiveResearch(body.token, body.submission); }
    throw new AppError("validation", "Operación inválida.");
  });
}
