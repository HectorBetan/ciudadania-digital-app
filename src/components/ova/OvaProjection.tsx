"use client";
import React from "react";
import { useAuth } from "@/components/auth";
import { leaderboardApi } from "./OvaLeaderboard";
type Projection = { mode: string; summary: { challenges: number; total: number }; rows: { alias: string; total: number; badges: string[] }[]; notice: string };
export function OvaProjection({ instId, sid }: { instId: string; sid: string }) {
  const { user, loading } = useAuth(); const [data, setData] = React.useState<Projection | null>(null); const [note, setNote] = React.useState("");
  React.useEffect(() => {
    if (!user) { setData(null); return; }
    let active = true;
    const refresh = async () => { try { const result = await leaderboardApi<Projection>({ action: "project", instId, sid }); if (active) { setData(result); setNote(""); } } catch { if (active) { setData(null); setNote("La proyección está desactivada o necesita autorización docente."); } } };
    void refresh(); const timer = setInterval(() => void refresh(), 15000); return () => { active = false; clearInterval(timer); };
  }, [instId, sid, user]);
  // Never mount AuthGate's email/role header or fetch the private leaderboard here.
  return <main className="mx-auto max-w-4xl space-y-6 rounded-3xl bg-slate-900 p-6 text-white"><h1 className="text-3xl font-black">Ciudad Conecta · Logros de Guardianes</h1>{loading ? <p>Preparando la pantalla…</p> : !user ? <p>Esta pantalla requiere una sesión docente autorizada. No muestra datos de estudiantes sin ella.</p> : note ? <p role="status">{note}</p> : data ? <><p className="text-2xl">{data.summary.challenges} retos explorados · {data.summary.total} Puntos Guardián compartidos</p><p>{data.notice}</p>{data.rows.length ? <ul className="space-y-4">{data.rows.map(row => <li className="rounded-xl border border-slate-500 p-4" key={row.alias}><strong className="text-xl">{row.alias}</strong><span className="float-right">✦ {row.total}</span><p>{row.badges.join(" · ")}</p></li>)}</ul> : <p>Cada descubrimiento aporta a la ciudad. Participar en los extras es voluntario.</p>}<p>Se muestran solo alias generados. Puedes seguir aprendiendo y completar toda la aventura sin competir.</p></> : <p>Esperando los logros confirmados…</p>}</main>;
}
