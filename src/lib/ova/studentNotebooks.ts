import { ovaMissions } from "./catalog";
import { zipFiles } from "./zip";
const escape = (text: string) => text.replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);
/** Public student content only. No consequences, teacher records or progress data. */
export function studentNotebookFiles() {
  return ovaMissions.map(m => ({ name: `${m.id}-cuaderno-estudiante.html`, data: new TextEncoder().encode(`<!doctype html><html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${escape(m.territory)} · Cuaderno</title><style>@page{size:letter;margin:18mm}body{font:16px/1.6 system-ui;color:#111;max-width:800px;margin:2rem auto;padding:1rem}section{break-inside:avoid;margin:2rem 0}.lines{height:8rem;background:repeating-linear-gradient(white 0,white 31px,#888 32px)}button{padding:1rem;font:inherit}@media print{button{display:none}body{margin:0;padding:0;font-size:11pt}}</style></head><body><button onclick="window.print()">Imprimir / guardar como PDF</button><header><p>Guardianes Digitales · ${m.id} · Cuaderno del estudiante</p><h1>${escape(m.title)}</h1><p>${escape(m.territory)} · ${escape(m.route)}</p></header><section><h2>El dilema</h2><p>${escape(m.dilemma)}</p></section>${m.moments.map((moment, i) => `<section><h2>${i + 1}. ${escape(moment.title)}</h2><p>${escape(moment.paper || moment.activity)}</p>${[1, 2, 5].includes(i) ? `<p>Opciones: ${m.choices.map(c => escape(c.label)).join(" · ")}. Elige una y explica por qué.</p>` : ""}<div class="lines" aria-label="Espacio para responder"></div></section>`).join("")}<footer>Material pedagógico · Sin datos personales precargados</footer></body></html>`) }));
}
export async function downloadStudentNotebooks() {
  const { saveExport } = await import("../ova-demo/files");
  return saveExport({ bytes: new Uint8Array(zipFiles(studentNotebookFiles())), filename: "Guardianes-seis-cuadernos-estudiante.zip", mimeType: "application/zip" });
}

/** Standalone entry has no teacher/Next print routes; reuse the existing public HTML. */
export async function downloadStudentNotebook(missionId: string) {
  const file = studentNotebookFiles().find(item => item.name === `${missionId}-cuaderno-estudiante.html`);
  if (!file) throw new Error("Cuaderno inexistente.");
  const { saveExport } = await import("../ova-demo/files");
  return saveExport({ bytes: new Uint8Array(file.data), filename: file.name, mimeType: "text/html;charset=utf-8" });
}
