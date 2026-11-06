"use client";
import React from "react";
import Link from "next/link";
import master from "../../../docs/GUARDIANES_DIGITALES_CODEX_JUEGO_OVA/OVA_MAESTRO_6_SESIONES_DUA_ADDIE_V5.json";
import { AuthGate } from "@/components/auth";
import { ovaMission, ovaMissions, type OvaMission } from "@/lib/ova/catalog";
import { ovaGames } from "@/lib/ova/games";
import { careActions, shieldZones, workshops } from "@/lib/ova/workshops";
import { readingSupports } from "@/lib/ova/reading";
import { creationGuidance, routePrompt, routePlayerInstruction } from "@/lib/ova/missionGuidance";
import { playableText } from "@/lib/ova/canon";
import "./print.css";
import { zipFiles } from "@/lib/ova/zip";
import { printCss } from "@/lib/ova/printStyles.generated";

const types = [
  ["secuencia_docente", "Secuencia didáctica docente"], ["cuaderno_estudiante", "Cuaderno de actividades"],
  ["relato", "Relato del dilema"], ["tarjetas_consecuencias", "Tarjetas de decisiones y consecuencias"],
  ["fichas_laboratorio", "Fichas del laboratorio"], ["registro_docente", "Rúbrica y registro docente"],
  ["paquete_docente", "Paquete completo de la misión"]
] as const;
type PrintType = typeof types[number][0];
const teacherOnly: PrintType[] = ["secuencia_docente", "tarjetas_consecuencias", "registro_docente", "paquete_docente"];
type Bag = Record<string, unknown>;
const obj = (v: unknown): Bag => v && typeof v === "object" && !Array.isArray(v) ? v as Bag : {};
const list = (v: unknown): unknown[] => Array.isArray(v) ? v : [];
const str = (v: unknown): string => typeof v === "string" ? playableText(v) : "";
function PaperLines({ count = 3 }: { count?: number }) { return <div aria-label="Espacio para responder" className="paper-lines">{Array.from({ length: count }, (_, i) => <div key={i} />)}</div>; }

function PrintLibrary() {
  const [busy, setBusy] = React.useState(false); const [status, setStatus] = React.useState("");
  async function download(id?: string) {
    setBusy(true); setStatus("Preparando materiales…");
    try {
      const { renderToStaticMarkup } = await import("react-dom/server");
      const missions = id ? ovaMissions.filter(m => m.id === id) : ovaMissions;
      const files = missions.flatMap(m => types.filter(([type]) => type !== "paquete_docente").map(([type, label]) => {
        const content = renderToStaticMarkup(<PrintDocument mission={m} type={type} standalone />);
        const html = `<!doctype html><html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${m.id} · ${label}</title><style>${printCss}</style></head><body><div class="print-toolbar"><button onclick="window.print()">Imprimir / guardar como PDF</button><span>Papel carta · blanco y negro</span></div>${content}</body></html>`;
        return { name: `${m.id}/${type}.html`, data: new TextEncoder().encode(html) };
      }));
      const bytes = zipFiles(files); const url = URL.createObjectURL(new Blob([new Uint8Array(bytes)], { type: "application/zip" }));
      const a = document.createElement("a"); a.href = url; a.download = `Guardianes-${id ?? "36-materiales"}.zip`; a.click(); setTimeout(() => URL.revokeObjectURL(url), 1000);
      setStatus(`${files.length} piezas listas: abre los HTML del ZIP sin conexión para imprimir o guardar como PDF.`);
    } catch { setStatus("No se pudo preparar el ZIP. Puedes abrir e imprimir cada pieza individualmente."); }
    finally { setBusy(false); }
  }
  return <main className="print-library space-y-5"><Link className="platform-link" href="/admin/ova">← Aplicaciones OVA</Link><h1>Recursos imprimibles · Guardianes Digitales</h1><p>36 piezas en papel carta y blanco y negro. Los ZIP contienen HTML completos para abrir sin conexión, imprimir o guardar como PDF. Entrega las consecuencias después de la decisión inicial.</p><button className="platform-link border bg-white" disabled={busy} onClick={() => void download()}>Descargar ZIP de las 36 piezas</button>{status ? <p role="status">{status}</p> : null}{ovaMissions.map(m => <details key={m.id} className="rounded-xl border bg-white p-4"><summary className="min-h-11 cursor-pointer font-bold">{m.id} · {m.territory}</summary><p className="my-3">{m.title} · Ruta {m.route}</p><div className="grid gap-2 md:grid-cols-2">{types.map(([type, label]) => <Link key={type} className="platform-link border" href={`/ova/imprimir/${m.id}?tipo=${type}`}>{label}</Link>)}</div><button className="platform-link my-3 border bg-slate-100" disabled={busy} onClick={() => void download(m.id)}>Descargar ZIP de {m.id}</button></details>)}</main>;
}

export function OvaPrint({ id, type, moment }: { id?: string; type?: string; moment?: number }) {
  if (!id) return <AuthGate requireRoles={["teacher", "superadmin"]}><PrintLibrary /></AuthGate>;
  let mission: OvaMission;
  try { mission = ovaMission(id); } catch { return <p>Misión inexistente.</p>; }
  const selected = types.find(t => t[0] === type)?.[0];
  if (!selected) return <main className="print-library space-y-4"><Link href="/ova/imprimir" className="platform-link">← Seis misiones</Link><h1>{mission.id} · {mission.title}</h1><p>Abre una pieza para imprimir o guardar como PDF desde el navegador.</p><div className="grid gap-2 md:grid-cols-2">{types.map(([value, label]) => <Link className="platform-link border bg-white" key={value} href={`/ova/imprimir/${id}?tipo=${value}`}>{label}{teacherOnly.includes(value) ? " · docente" : ""}</Link>)}</div><p>Las tarjetas con consecuencias y el registro requieren cuenta docente autorizada.</p></main>;
  const content = selected === "paquete_docente" ? <div className="ova-print-package"><div className="print-toolbar"><Link className="platform-link border bg-white" href={`/ova/imprimir/${mission.id}`}>← Materiales de la misión</Link><button type="button" onClick={() => window.print()}>Imprimir paquete / guardar como PDF</button></div>{types.filter(([value]) => value !== "paquete_docente").map(([value]) => <PrintDocument key={value} mission={mission} type={value} />)}</div> : <PrintDocument mission={mission} type={selected} moment={moment} />;
  return teacherOnly.includes(selected) ? <AuthGate requireRoles={["teacher", "superadmin"]}>{content}</AuthGate> : content;
}

function PrintDocument({ mission, type, moment, standalone = false }: { mission: OvaMission; type: PrintType; moment?: number; standalone?: boolean }) {
  const source = obj((master.sesiones as unknown[]).find(s => obj(s).id === mission.id));
  const print = obj(source.sistema_imprimible_v4); const printMoments = list(print.moments);
  const originalSession = obj(obj(source.fuente_integra_sin_modificacion).sesion);
  const dimensions = obj(originalSession.variables_y_dimensiones);
  const title = types.find(t => t[0] === type)?.[1];
  const shownMoments = mission.moments.filter((_, i) => !moment || i + 1 === moment);
  return <main className="ova-print">{!standalone ? <div className="print-toolbar"><Link className="platform-link border bg-white" href={`/ova/imprimir/${mission.id}`}>← Materiales de la misión</Link><button type="button" onClick={() => window.print()}>Imprimir / guardar como PDF</button><span>En el diálogo del navegador, selecciona papel carta y blanco y negro.</span></div> : null}
    <header><p>Guardianes Digitales · Ciudad Conecta · {mission.id}</p><h1>{title}</h1><h2>{mission.title}</h2><p>{mission.territory} · Ruta {mission.route}{teacherOnly.includes(type) ? " · 60 minutos de planificación" : ""}</p></header>
    {type === "secuencia_docente" ? <><section><h3>Propósito, saberes y preparación</h3><p>{mission.purpose}</p><p><strong>Ciudadanía digital:</strong> {list(dimensions.ciudadania_digital).map(str).join(" · ")}. <strong>Razonamiento:</strong> {list(dimensions.razonamiento_etico_convivencial).map(str).join(" · ")}.</p><p>Preparar relato, tarjetas de decisiones separadas de las consecuencias, fichas de laboratorio y espacios para respuesta escrita, dibujo o explicación oral. Mantener los casos ficticios y activar la ruta institucional si aparece una situación real de riesgo.</p></section><section><h3>Dilema para leer o narrar</h3><p>{mission.dilemma}</p><p><strong>Opciones de decisión:</strong> {mission.choices.map(c => c.label).join(" · ")}. Entregar la consecuencia correspondiente después de la elección.</p></section>{shownMoments.map(m => { const p = obj(printMoments[moment ? moment - 1 : mission.moments.indexOf(m)]); const dua = obj(p.pedagogical_dua_original_and_extension); return <section key={m.id}><h3>{m.id} · {m.title} · {m.minutes} min</h3><p><strong>Actividad:</strong> {m.activity}. <strong>Evidencia:</strong> {m.evidence}.</p><p><strong>Equivalente en papel:</strong> {str(p.paper_equivalent_proposed) || m.paper}</p><p><strong>Mediación:</strong> {str(p.teacher_support)}</p><p><strong>DUA:</strong> {[...list(dua.compromiso), ...list(dua.representacion), ...list(dua.accion_y_expresion)].map(str).join(" ")}</p></section>; })}<section><h3>Ruta y evaluación formativa</h3><ol>{mission.steps.map(step => <li key={step.label}><strong>{step.label}:</strong> {step.question}</li>)}</ol><ul>{mission.criteria.map(c => <li key={c}>{c}</li>)}</ul><p>Observar razonamiento y revisión. No asignar una nota moral automática ni enlazar estos datos con el pretest o postest.</p></section></> : null}
    {type === "cuaderno_estudiante" ? <><section><h3>El dilema</h3><p>{mission.dilemma}</p></section>{shownMoments.map(m => <section key={m.id}><h3>{m.id} · {m.title}</h3><p>{m.paper || m.activity}</p>{m.id.endsWith("M02") || m.id.endsWith("M03") || m.id.endsWith("M06") ? <p>Opciones: {mission.choices.map(c => c.label).join(" · ")}. Elige una y explica por qué.</p> : null}<PaperLines count={m.id.endsWith("M04") || m.id.endsWith("M05") ? 5 : 3} /></section>)}</> : null}
    {type === "relato" ? <><section><h3>{str(obj(source.dilema_original).titulo) || "Dilema ficticio"}</h3><p>{mission.dilemma}</p></section><section><h3>Antes de decidir</h3><p>¿Qué personas aparecen? ¿Qué información falta? ¿Qué opciones tendrían? Las consecuencias se consultan después de la primera elección.</p><PaperLines count={5} /></section></> : null}
    {type === "tarjetas_consecuencias" ? <><p>Uso docente: entregar la tarjeta de consecuencia correspondiente solo después de la primera decisión. Las consecuencias son posibles, no respuestas correctas.</p>{mission.choices.map(c => <section className="paper-card" key={c.id}><h3>{c.id} · {c.label}</h3><p><strong>Posible consecuencia:</strong> {c.consequence}</p><p><strong>Pregunta:</strong> {c.question}</p></section>)}</> : null}
    {type === "fichas_laboratorio" ? <><section><h3>Laboratorio {mission.route}</h3><p>{mission.laboratory}</p></section><section><h3>{ovaGames[mission.id].title}</h3><p>{ovaGames[mission.id].instructions}</p>{ovaGames[mission.id].cards.map(card => <div className="paper-card" key={card.id}><p>{card.text}</p><p>{ovaGames[mission.id].options.map(option => `□ ${option}`).join("     ")}</p></div>)}</section>{mission.steps.map((step, i) => { const guidance = routePrompt(mission.id, i, step.question); return <section key={i}><h3>{i + 1}. {guidance.label ?? step.label}</h3><p>{routePlayerInstruction}</p><p>{guidance.question}</p><PaperLines /></section>; })}<section><h3>Producto</h3><p>{creationGuidance[mission.id]?.task ?? mission.creation}</p><p>Continúa esta misma historia; escribe qué propones hacer ahora. No inventes otra historia ni repitas todo el relato.</p><p>{creationGuidance[mission.id]?.example}</p><PaperLines count={5} /></section></> : null}
    {type === "registro_docente" ? <><section><h3>Rúbrica formativa</h3><p>Registrar evidencias, no calificaciones morales. Escala original 0–3 cuando corresponda al criterio de la sesión.</p><table><thead><tr><th>Criterio</th><th>Evidencia observada</th><th>Valor 0–3</th></tr></thead><tbody>{mission.criteria.map(c => <tr key={c}><td>{c}</td><td>________________________</td><td>______</td></tr>)}</tbody></table></section><section><h3>Registro de implementación</h3>{["Fecha y duración real", "Asistencia", "Apoyos DUA", "Reintentos y ajustes", "Incidentes o ruta de protección", "Observaciones docentes"].map(label => <div key={label}><strong>{label}</strong><PaperLines count={2} /></div>)}</section></> : null}
    {type === "fichas_laboratorio" ? <section><h3>{workshops[mission.id].title}</h3><p>{workshops[mission.id].instructions}</p><p>Usa estas tarjetas para la actividad de la misión: ordenar la ruta (S01), conectar roles y apoyos (S02), explorar pistas (S03), construir un escudo (S04), proponer un puente de reparación (S05) o repartir tres fichas de atención y justificar prioridades (S06). Puedes señalar, numerar, dibujar conexiones o explicar oralmente con apoyo docente.</p>{mission.id === "S02" ? <p>Acciones: {careActions.map((a, i) => `${i + 1}. ${a}`).join(" · ")}</p> : mission.id === "S04" ? <p>Zonas: {shieldZones.map((a, i) => `${i + 1}. ${a}`).join(" · ")}</p> : null}{(workshops[mission.id].cards ?? mission.steps.map(step => ({ title: step.label, detail: step.question }))).map(card => <div className="paper-card" key={card.title}><h4>{card.title}</h4><p>{card.detail}</p><p>{mission.id === "S03" ? "Lo que sé: ____________________ · Fuente por consultar: ____________________" : mission.id === "S06" ? "Fichas asignadas: ___ (tres en total)" : ["S02", "S04"].includes(mission.id) ? "Mi conexión (número): ___" : "Orden en mi propuesta: ___"}</p></div>)}<p>{workshops[mission.id].question}</p><PaperLines count={5} /></section> : null}
    {type === "relato" ? <section><h3>Lectura apoyada y palabras que ayudan</h3>{(readingSupports[mission.id].lines.length ? readingSupports[mission.id].lines : mission.dilemma.split(/(?<=\.)\s+/)).map((line, i) => <p key={i}>{line}</p>)}<ul>{readingSupports[mission.id].glossary.map(word => <li key={word}>{word}</li>)}</ul></section> : null}
    <footer>Guardianes Digitales · {mission.id} · Material pedagógico imprimible · Sin datos personales precargados</footer>
  </main>;
}
