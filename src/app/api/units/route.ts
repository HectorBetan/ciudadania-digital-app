import { authenticate } from "@/server/authorization";
import { endpoint, jsonBody } from "@/server/http";
import { createUnitSession, manageUnitSessions, unitResults } from "@/server/units";
import { AppError, keys } from "@/lib/contracts";
export const runtime = "nodejs";
export async function POST(request: Request) {
  return endpoint(async () => {
    const actor = await authenticate(request); const body = await jsonBody(request); keys(body, ["action", "data"]);
    if (body.action === "create") return createUnitSession(actor, body.data);
    if (body.action === "manage") return manageUnitSessions(actor, body.data);
    if (body.action === "results") return unitResults(actor, body.data);
    throw new AppError("validation", "Operación inválida.");
  });
}
