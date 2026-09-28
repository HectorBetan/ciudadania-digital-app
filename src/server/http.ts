import "server-only";
import { AppError, record } from "@/lib/contracts";
export async function jsonBody(request: Request) {
  if (!request.headers.get("content-type")?.includes("application/json")) throw new AppError("validation", "Se requiere JSON.");
  const reader = request.body?.getReader();
  if (!reader) throw new AppError("validation", "Faltan datos.");
  let size = 0; const parts: Uint8Array[] = [];
  while (true) { const { done, value } = await reader.read(); if (done) break; size += value.byteLength; if (size > 150000) { await reader.cancel(); throw new AppError("validation", "El envío es demasiado grande.", 413); } parts.push(value); }
  try { return record(JSON.parse(Buffer.concat(parts).toString("utf8"))); } catch (e) { if (e instanceof AppError) throw e; throw new AppError("validation", "JSON inválido."); }
}
export async function endpoint(work: () => Promise<unknown>) {
  const headers = { "Cache-Control": "no-store", "X-Content-Type-Options": "nosniff" };
  try { return Response.json(await work(), { headers }); }
  catch (e) {
    if (e instanceof AppError) return Response.json({ code: e.code, message: e.message }, { status: e.status, headers });
    // Never log answers, access tokens, credentials, or request bodies.
    console.error("Platform request failed", e instanceof Error ? e.name : "unknown");
    return Response.json({ code: "internal", message: "No pudimos confirmar la operación. Reintenta; si continúa, avisa al docente." }, { status: 500, headers });
  }
}
