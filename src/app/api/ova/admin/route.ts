import { authenticate } from "@/server/authorization";
import { endpoint, jsonBody } from "@/server/http";
import { adminOva, createOvaSession } from "@/server/ova";
import { leaderboardAdmin } from "@/server/ovaChallenges";
import { AppError, keys } from "@/lib/contracts";
export const runtime = "nodejs";
export async function POST(request: Request) {
  return endpoint(async () => {
    const actor = await authenticate(request); const body = await jsonBody(request); keys(body, ["action", "data"]);
    if (body.action === "create") return createOvaSession(actor, body.data);
    if (body.action === "manage") return adminOva(actor, body.data);
    if (body.action === "leaderboard") return leaderboardAdmin(actor, body.data);
    throw new AppError("validation", "Operación inválida.");
  });
}
