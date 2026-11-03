import { endpoint, jsonBody } from "@/server/http";
import { authenticate } from "@/server/authorization";
import { createResearchSession, deleteResearchSession, generateResearchCodes, listResearchCodes, listResearchSessions, researchResults, setResearchSessionState, researchDefinition, researchCodings, saveResearchCoding, researchAudit, researchExclusions, setResearchExclusion } from "@/server/research";
import { AppError, keys } from "@/lib/contracts";
export const runtime = "nodejs";
export async function POST(request: Request) {
  return endpoint(async () => {
    const actor = await authenticate(request); const body = await jsonBody(request); keys(body, ["action", "data"]);
    if (body.action === "create") return createResearchSession(actor, body.data);
    if (body.action === "codes") return generateResearchCodes(actor, body.data);
    if (body.action === "listCodes") return listResearchCodes(actor, body.data);
    if (body.action === "list") return listResearchSessions(actor, body.data);
    if (body.action === "state") return setResearchSessionState(actor, body.data);
    if (body.action === "delete") return deleteResearchSession(actor, body.data);
    if (body.action === "results") return researchResults(actor, body.data);
    if (body.action === "definition") return researchDefinition(actor, body.data);
    if (body.action === "codings") return researchCodings(actor, body.data);
    if (body.action === "audit") return researchAudit(actor, body.data);
    if (body.action === "exclusions") return researchExclusions(actor, body.data);
    if (body.action === "exclude") return setResearchExclusion(actor, body.data);
    if (body.action === "code") return saveResearchCoding(actor, body.data);
    throw new AppError("validation", "Operación inválida.");
  });
}
