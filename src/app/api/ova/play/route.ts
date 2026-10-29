import { endpoint, jsonBody } from "@/server/http";
import { resolveOva, resumeOva, saveOva, startOva } from "@/server/ova";
import { limitAdmission } from "@/server/rateLimit";
import { AppError, keys } from "@/lib/contracts";
export const runtime = "nodejs";
export async function POST(request: Request) {
  return endpoint(async () => {
    const body = await jsonBody(request); keys(body, ["action", "code", "name", "participantId", "recoveryCode", "token", "data"]);
    const key = body.action === "save" ? String(body.token).slice(-48) : `${body.code ?? ""}:${request.headers.get("x-forwarded-for")?.split(",")[0] ?? "unknown"}`;
    limitAdmission("ova", key, body.action === "save" ? 600 : 80);
    if (body.action === "resolve") return resolveOva(body.code);
    if (body.action === "start") return startOva({ code: body.code, participantId: body.participantId, recoveryCode: body.recoveryCode, ...(body.name === undefined ? {} : { name: body.name }) });
    if (body.action === "resume") return resumeOva({ code: body.code, recoveryCode: body.recoveryCode });
    if (body.action === "save") return saveOva(body.token, body.data);
    throw new AppError("validation", "Operación inválida.");
  });
}
