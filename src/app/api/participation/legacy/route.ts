import { endpoint, jsonBody } from "@/server/http";
import { admitLegacy, describeLegacy, receiveLegacy, resetLegacy } from "@/server/legacy";
import { AppError, keys } from "@/lib/contracts";
import { limitAdmission } from "@/server/rateLimit";
import { verifyAdmission } from "@/server/tokens";
export const runtime = "nodejs";
export async function POST(request: Request) {
  return endpoint(async () => {
    const b = await jsonBody(request); keys(b,["action","instId","sid","code","password","token","submission","resetToken"]);
    if (b.action !== "submit") limitAdmission(`legacy-${b.action}`, `${b.instId}:${b.code ?? b.sid}`);
    if (b.action === "describe") return describeLegacy(b.instId,b.sid);
    if (b.action === "admit") return admitLegacy(b);
    if (b.action === "submit") { const a = verifyAdmission(b.token, "legacy"); limitAdmission("legacy-submit", `${a.instId}:${a.sid}`, 600); return receiveLegacy(b.token,b.submission); }
    if (b.action === "reset") return resetLegacy(b.instId,b.sid,b.resetToken);
    throw new AppError("validation","Operación inválida.");
  });
}
