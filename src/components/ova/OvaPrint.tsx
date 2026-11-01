"use client";
import Link from "next/link";
import master from "../../../docs/GUARDIANES_DIGITALES_CODEX_JUEGO_OVA/OVA_MAESTRO_6_SESIONES_DUA_ADDIE_V5.json";
import { AuthGate } from "@/components/auth";
import { ovaMission, ovaMissions, type OvaMission } from "@/lib/ova/catalog";
import { ovaGames } from "@/lib/ova/games";
import { workshops } from "@/lib/ova/workshops";
import { readingSupports } from "@/lib/ova/reading";
import { playableText } from "@/lib/ova/canon";
import "./print.css";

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

export function OvaPrint({ id, type, moment }: { id?: string; type?: string; moment?: number }) {
  if (!id) return <main className="print-library space-y-5"><h1>Recursos imprimibles · Guardianes Digitales</h1><p>Selecciona una de las seis misiones. Cada una ofrece seis piezas imprimibles en tamaño carta y blanco y negro.</p><div className="grid gap-3 md:grid-cols-2">{ovaMissions.map(m => <Link key={m.id} className="platform-link border bg-white" href={`/ova/imprimir/${m.id}`}>{m.id} · {m.title}</Link>)}</div><Link className="platform-link" href="/ova">Volver a la demo</Link></main>;
  let mission: OvaMission;
  try { mission = ovaMission(id); } catch { return <p>Misión inexistente.</p>; }
  const selected = types.find(t => t[0] === type)?.[0];
  if (!selected) return <main className="print-library space-y-4"><Link href="/ova/imprimir" className="platform-link">← Seis misiones</Link><h1>{mission.id} · {mission.title}</h1><p>Abre una pieza para imprimir o guardar como PDF desde el navegador.</p><div className="grid gap-2 md:grid-cols-2">{types.map(([value, label]) => <Link className="platform-link border bg-white" key={value} href={`/ova/imprimir/${id}?tipo=${value}`}>{label}{teacherOnly.includes(value) ? " · docente" : ""}</Link>)}</div><p>Las tarjetas con consecuencias y el registro requieren cuenta docente autorizada.</p></main>;
  const content = selected === "paquete_docente" ? <div className="ova-print-package"><div className="print-toolbar"><Link className="platform-link border bg-white" href={`/ova/imprimir/${mission.id}`}>← Materiales de la misión</Link><button type="button" onClick={() => window.print()}>Imprimir paquete / guardar como PDF</button></div>{types.filter(([value]) => value !== "paquete_docente").map(([value]) => <PrintDocument key={value} mission={mission} type={value} />)}</div> : <PrintDocument mission={mission} type={selected} moment={moment} />;
  return teacherOnly.includes(selected) ? <AuthGate requireRoles={["teacher", "superadmin"]}>{content}</AuthGate> : content;
}

function PrintDocument({ mission, type, moment }: { mission: OvaMission; type: PrintType; moment?: number }) {
  const source = obj((master.sesiones as unknown[]).find(s => obj(s).id === mission.id));
  const print = obj(source.sistema_imprimible_v4); const printMoments = list(print.moments);
  const originalSession = obj(obj(source.fuente_integra_sin_modificacion).sesion);
  const dimensions = obj(originalSession.variables_y_dimensiones);
  const title = types.find(t => t[0] === type)?.[1];
  const shownMoments = mission.moments.filter((_, i) => !moment || i + 1 === moment);
  return <main className="ova-print"><div className="print-toolbar"><Link className="platform-link border bg-white" href={`/ova/imprimir/${mission.id}`}>← Materiales de la misión</Link><button type="button" onClick={() => window.print()}>Imprimir / guardar como PDF</button><span>En el diálogo del navegador, selecciona papel carta y blanco y negro.</span></div>
    <header><p>Guardianes Digitales · Ciudad Conecta · {mission.id}</p><h1>{title}</h1><h2>{mission.title}</h2><p>{mission.territory} · Ruta {mission.route} · 60 minutos</p></header>
    {type === "secuencia_docente" ? <><section><h3>Propósito, saberes y preparación</h3><p>{mission.purpose}</p><p><strong>Ciudadanía digital:</strong> {list(dimensions.ciudadania_digital).map(str).join(" · ")}. <strong>Razonamiento:</strong> {list(dimensions.razonamiento_etico_convivencial).map(str).join(" · ")}.</p><p>Preparar relato, tarjetas de decisiones separadas de las consecuencias, fichas de laboratorio y espacios para respuesta escrita, dibujo o explicación oral. Mantener los casos ficticios y activar la ruta institucional si aparece una situación real de riesgo.</p></section><section><h3>Dilema para leer o narrar</h3><p>{mission.dilemma}</p><p><strong>Opciones de decisión:</strong> {mission.choices.map(c => c.label).join(" · ")}. Entregar la consecuencia correspondiente después de la elección.</p></section>{shownMoments.map(m => { const p = obj(printMoments[moment ? moment - 1 : mission.moments.indexOf(m)]); const dua = obj(p.pedagogical_dua_original_and_extension); return <section key={m.id}><h3>{m.id} · {m.title} · {m.minutes} min</h3><p><strong>Actividad:</strong> {m.activity}. <strong>Evidencia:</strong> {m.evidence}.</p><p><strong>Equivalente en papel:</strong> {str(p.paper_equivalent_proposed) || m.paper}</p><p><strong>Mediación:</strong> {str(p.teacher_support)}</p><p><strong>DUA:</strong> {[...list(dua.compromiso), ...list(dua.representacion), ...list(dua.accion_y_expresion)].map(str).join(" ")}</p></section>; })}<section><h3>Ruta y evaluación formativa</h3><ol>{mission.steps.map(step => <li key={step.label}><strong>{step.label}:</strong> {step.question}</li>)}</ol><ul>{mission.criteria.map(c => <li key={c}>{c}</li>)}</ul><p>Observar razonamiento y revisión. No asignar una nota moral automática ni enlazar estos datos con el pretest o postest.</p></section></> : null}
    {type === "cuaderno_estudiante" ? <><section><h3>El dilema</h3><p>{mission.dilemma}</p></section>{shownMoments.map(m => <section key={m.id}><h3>{m.id} · {m.title} · {m.minutes} min</h3><p>{m.paper || m.activity}</p>{m.id.endsWith("M02") || m.id.endsWith("M03") || m.id.endsWith("M06") ? <p>Opciones: {mission.choices.map(c => c.label).join(" · ")}. Elige una y explica por qué.</p> : null}<PaperLines count={m.id.endsWith("M04") || m.id.endsWith("M05") ? 5 : 3} /></section>)}</> : null}
    {type === "relato" ? <><section><h3>{str(obj(source.dilema_original).titulo) || "Dilema ficticio"}</h3><p>{mission.dilemma}</p></section><section><h3>Antes de decidir</h3><p>¿Qué personas aparecen? ¿Qué información falta? ¿Qué opciones tendrían? Las consecuencias se consultan después de la primera elección.</p><PaperLines count={5} /></section></> : null}
    {type === "tarjetas_consecuencias" ? <><p>Uso docente: entregar la tarjeta de consecuencia correspondiente solo después de la primera decisión. Las consecuencias son posibles, no respuestas correctas.</p>{mission.choices.map(c => <section className="paper-card" key={c.id}><h3>{c.id} · {c.label}</h3><p><strong>Posible consecuencia:</strong> {c.consequence}</p><p><strong>Pregunta:</strong> {c.question}</p></section>)}</> : null}
    {type === "fichas_laboratorio" ? <><section><h3>Laboratorio {mission.route}</h3><p>{mission.laboratory}</p></section><section><h3>{ovaGames[mission.id].title}</h3><p>{ovaGames[mission.id].instructions}</p>{ovaGames[mission.id].cards.map(card => <div className="paper-card" key={card.id}><p>{card.text}</p><p>{ovaGames[mission.id].options.map(option => `□ ${option}`).join("     ")}</p></div>)}</section>{mission.steps.map((step, i) => <section key={i}><h3>{i + 1}. {step.label}</h3><p>{step.question}</p><PaperLines /></section>)}<section><h3>Producto</h3><p>{mission.creation}</p><PaperLines count={5} /></section></> : null}
    {type === "registro_docente" ? <><section><h3>Rúbrica formativa</h3><p>Registrar evidencias, no calificaciones morales. Escala original 0–3 cuando corresponda al criterio de la sesión.</p><table><thead><tr><th>Criterio</th><th>Evidencia observada</th><th>Valor 0–3</th></tr></thead><tbody>{mission.criteria.map(c => <tr key={c}><td>{c}</td><td>________________________</td><td>______</td></tr>)}</tbody></table></section><section><h3>Registro de implementación</h3>{["Fecha y duración real", "Asistencia", "Apoyos DUA", "Reintentos y ajustes", "Incidentes o ruta de protección", "Observaciones docentes"].map(label => <div key={label}><strong>{label}</strong><PaperLines count={2} /></div>)}</section></> : null}
    {type === "fichas_laboratorio" ? <section><h3>{workshops[mission.id].title}</h3><p>{workshops[mission.id].instructions}</p><p>Recorta las tarjetas o escribe un número para ordenarlas. Explica tu organización.</p>{(workshops[mission.id].cards ?? mission.steps.map(step => ({ title: step.label, detail: step.question }))).map(card => <div className="paper-card" key={card.title}><h4>Orden: ____ · {card.title}</h4><p>{card.detail}</p></div>)}<p>{workshops[mission.id].question}</p><PaperLines count={5} /></section> : null}
    {type === "relato" ? <section><h3>Lectura apoyada y palabras que ayudan</h3>{(readingSupports[mission.id].lines.length ? readingSupports[mission.id].lines : mission.dilemma.split(/(?<=\.)\s+/)).map((line, i) => <p key={i}>{line}</p>)}<ul>{readingSupports[mission.id].glossary.map(word => <li key={word}>{word}</li>)}</ul></section> : null}
    <footer>Guardianes Digitales · {mission.id} · Material pedagógico imprimible · Sin datos personales precargados</footer>
  </main>;
}
