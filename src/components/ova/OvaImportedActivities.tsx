"use client";
import React from "react";
import { importedActivities, interland, approvedExternalUrl } from "@/lib/ova/importedActivities";
import { isNative } from "@/lib/ova-demo/platform";
import "./imported-activities.css";

function ExternalLink({ url, children }: { url: string; children: React.ReactNode }) {
  const [online, setOnline] = React.useState(true); const [error, setError] = React.useState("");
  React.useEffect(() => { const update = () => setOnline(navigator.onLine); update(); window.addEventListener("online", update); window.addEventListener("offline", update); return () => { window.removeEventListener("online", update); window.removeEventListener("offline", update); }; }, []);
  return <><a href={approvedExternalUrl(url)} target="_blank" rel="noopener noreferrer" aria-disabled={!online} onClick={event => {
    if (!navigator.onLine) { event.preventDefault(); setError("Esta actividad externa requiere conexión."); return; }
    if (isNative()) { event.preventDefault(); void import("@/lib/ova-demo/native").then(({ openExternal }) => openExternal(url)).catch(() => setError("No se pudo abrir el navegador. Tu aventura se conserva.")); }
  }}>{children}<span className="sr-only"> (se abre en el navegador externo)</span></a>{!online ? <small>Requiere conexión</small> : null}{error ? <p role="status">{error}</p> : null}</>;
}
export function OvaImportedActivities({ missionId }: { missionId?: string }) {
  const activities = missionId ? importedActivities.filter(a => a.missionId === missionId) : importedActivities;
  return <section className="ova-imported" aria-label={missionId ? "Actividad importada de esta misión" : "Actividades importadas"}><h2>{missionId ? "¿Quieres seguir explorando?" : "Actividades importadas"}</h2><p>Actividades opcionales en otras plataformas. Requieren internet y no suman puntos ni cambian tu avance.</p><ul>{activities.map(activity => <li key={activity.missionId}><span>{activity.missionId} · {activity.platform}</span><ExternalLink url={activity.url}>{activity.name}</ExternalLink></li>)}</ul></section>;
}
export function InterlandInvitation() {
  return <section className="ova-imported" aria-label={interland.name}><h2>¡Tu aventura como Guardián Digital continúa!</h2><p>Descubre nuevos desafíos sobre respeto, privacidad y seguridad en internet. Explora los mundos de Interland y sigue poniendo en práctica lo aprendido.</p><ExternalLink url={interland.url}>Explorar Interland</ExternalLink><p>Exploración opcional · Google Interland · Requiere conexión.</p></section>;
}
