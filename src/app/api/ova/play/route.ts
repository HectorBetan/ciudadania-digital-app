import { endpoint, jsonBody } from "@/server/http";
import { beginOva, checkpointOva, resolveOva, resumeOva, saveOva, startOva } from "@/server/ova";
import { limitOvaRecovery } from "@/server/ovaRateLimit";
import { submitChallenge } from "@/server/ovaChallenges";
import { limitAdmission } from "@/server/rateLimit";
import { AppError, keys } from "@/lib/contracts";
export const runtime = "nodejs";
export async function POST(request: Request) {
  return endpoint(async () => {
    const body = await jsonBody(request); keys(body, ["action", "code", "name", "anonymousId", "participantId", "requestId", "recoveryCode", "token", "data"]);
    const key = body.action === "save" ? String(body.token).slice(-48) : `${body.code ?? ""}:${request.headers.get("x-forwarded-for")?.split(",")[0] ?? "unknown"}`;
    limitAdmission("ova", key, body.action === "save" ? 600 : 80);
    if (body.action === "resolve") return resolveOva(body.code);
    if (body.action === "start") return startOva({ code: body.code, participantId: body.participantId, recoveryCode: body.recoveryCode, ...(body.name === undefined ? {} : { name: body.name }) });
    if (body.action === "begin") return beginOva({ code: body.code, requestId: body.requestId, recoveryCode: body.recoveryCode, ...(body.name === undefined ? {} : { name: body.name }) });
    if (body.action === "resume") {
      await limitOvaRecovery(String(body.code ?? "").slice(0, 14), request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "unknown", String(body.name ?? body.anonymousId ?? body.recoveryCode ?? "").slice(0, 80));
      return resumeOva({ code: body.code, ...(body.name !== undefined ? { name: body.name } : body.anonymousId !== undefined ? { anonymousId: body.anonymousId } : { recoveryCode: body.recoveryCode }) });
    }
    if (body.action === "checkpoint") return checkpointOva(body.token, body.data);
    if (body.action === "challenge") return submitChallenge(body.token, body.data);
    if (body.action === "save") return saveOva(body.token, body.data);
    throw new AppError("validation", "Operación inválida.");
  });
}
