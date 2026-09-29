import { endpoint, jsonBody } from "@/server/http";
import { admitUnit, resolveUnit, saveUnitProgress } from "@/server/units";
import { limitAdmission } from "@/server/rateLimit";
import { AppError, keys } from "@/lib/contracts";
import { verifyAdmission } from "@/server/tokens";
export const runtime = "nodejs";
export async function POST(request: Request) {
  return endpoint(async () => {
    const body = await jsonBody(request); keys(body, ["action", "code", "participantId", "resumeSecret", "token", "data"]);
    const admission = body.action === "save" ? verifyAdmission(body.token, "unit") : undefined;
    limitAdmission("unit", admission ? `${admission.instId}:${admission.sid}:${admission.participantId}` : `${body.code ?? ""}:${body.participantId ?? ""}`, body.action === "save" ? 600 : 120);
    if (body.action === "resolve") return resolveUnit(body.code);
    if (body.action === "start" || body.action === "resume") return admitUnit({ code: body.code, participantId: body.participantId, resumeSecret: body.resumeSecret }, body.action === "start");
    if (body.action === "save") return saveUnitProgress(body.token, body.data);
    throw new AppError("validation", "Operación inválida.");
  });
}
