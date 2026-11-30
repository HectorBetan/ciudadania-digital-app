"use client";
import React from "react";
import Link from "next/link";
import { Printer } from "lucide-react";
import { downloadStudentNotebook } from "@/lib/ova/studentNotebooks";
import type { VisitMemory } from "@/lib/ova/mauricioVisit";

const Standalone = React.createContext(false);
export const OvaVisitPersistence = React.createContext<{ read(): Promise<VisitMemory | null>; write(value: VisitMemory): Promise<void> } | null>(null);
export const useStandaloneOva = () => React.useContext(Standalone);
export function OvaNavigation({ standalone = false, children }: { standalone?: boolean; children: React.ReactNode }) {
  return <Standalone.Provider value={standalone}>{children}</Standalone.Provider>;
}
export function OvaPortalLink({ children, className }: { children: React.ReactNode; className?: string }) {
  const standalone = React.useContext(Standalone);
  return standalone ? null : <Link className={className} href="/">{children}</Link>;
}
export function OvaNotebookLink({ missionId, territory }: { missionId: string; territory: string }) {
  const standalone = React.useContext(Standalone);
  const [busy, setBusy] = React.useState(false);
  const [message, setMessage] = React.useState("");
  async function download() {
    setBusy(true); setMessage("");
    try { if (!(await downloadStudentNotebook(missionId))) setMessage("Descarga cancelada."); }
    catch { setMessage("No se pudo guardar el cuaderno. Vuelve a intentarlo."); }
    finally { setBusy(false); }
  }
  return standalone
    ? <><button type="button" className="mission-print-link" disabled={busy} onClick={() => void download()}><Printer size={18} aria-hidden="true" /> Descargar cuaderno <span className="sr-only">de {territory}, HTML imprimible</span></button>{message ? <span role="status">{message}</span> : null}</>
    : <a className="mission-print-link" href={`/ova/imprimir/${missionId}?tipo=cuaderno_estudiante`} target="_blank" rel="noopener noreferrer"><Printer size={18} aria-hidden="true" /> Imprimir <span className="sr-only">de {territory}, nueva pestaña</span></a>;
}
