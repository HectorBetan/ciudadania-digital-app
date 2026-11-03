import { ovaMission } from "./catalog";
import { ovaGames } from "./games";
import { careActions, shieldZones, workshops } from "./workshops";
import type { MissionProgress } from "./progress";

/** Private export, created entirely in the browser; no name, credentials or remote writes. */
export function journalSections(id: string, entry: MissionProgress) {
  const m = ovaMission(id);
  const items = workshops[id].cards ?? m.steps.map(s => ({ title: s.label }));
  const w = entry.workshop;
  return [
    { title: "Mi primera decisión", lines: [m.choices.find(c => c.id === entry.initialChoice)?.label ?? "", entry.initialReason] },
    { title: "Lo que exploré", lines: [
      ...(w?.order.length && ["S01", "S05"].includes(id) ? [`Mi orden: ${w.order.map(i => items[Number(i)]?.title).join(" → ")}`] : []),
      ...Object.entries(w?.links ?? {}).map(([i, zone]) => `${items[Number(i)]?.title}: ${(id === "S02" ? careActions : shieldZones)[Number(zone)]}`),
      ...(id === "S03" ? (w?.inspected ?? []).map(i => `Pista explorada: ${items[Number(i)]?.title}`) : []),
      ...Object.entries(w?.allocations ?? {}).map(([i, n]) => `${items[Number(i)]?.title}: ${n} fichas`),
      w?.reason ?? "",
    ] },
    { title: "Mis tarjetas y mi ruta", lines: [
      ...ovaGames[id].cards.map((c, i) => `${c.text}: ${entry.miniGame[i] ?? ""}`),
      ...m.steps.map((s, i) => `${s.label}: ${entry.routeAnswers[i] ?? ""}`),
    ] },
    { title: m.creation, lines: [entry.creation] },
    { title: "Mi decisión después de aprender", lines: [m.choices.find(c => c.id === entry.finalChoice)?.label ?? "", entry.finalReason] },
    { title: "Me llevo esta idea", lines: [entry.exit] },
  ];
}
const escape = (s: string) => s.replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]!));
export function journalHtml(id: string, entry: MissionProgress) {
  const m = ovaMission(id);
  return `<!doctype html><html lang="es"><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>Mi bitácora · ${escape(m.territory)}</title><style>body{font:17px/1.6 system-ui;color:#17334c;max-width:850px;margin:auto;padding:24px}section{break-inside:avoid;border-top:1px solid #999}p{white-space:pre-wrap;overflow-wrap:anywhere}@media print{body{color:#000;padding:0}}</style><main><h1>Mi bitácora · ${escape(m.territory)}</h1><p>Guardianes Digitales · ${escape(m.route)} · Copia privada</p><p>Puedes imprimir este archivo desde el menú de tu navegador. Conserva tus respuestas tal como las escribiste.</p>${journalSections(id, entry).map(s => `<section><h2>${escape(s.title)}</h2>${s.lines.map(line => `<p>${escape(line)}</p>`).join("")}</section>`).join("")}</main></html>`;
}
