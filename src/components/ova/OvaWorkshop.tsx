"use client";
import React from "react";
import { CheckCircle2, Gamepad2, Minus, Navigation, Plus, ShieldCheck, Sparkles, Star, X } from "lucide-react";
import { WorkshopStage, AdventureImage, BitGuide } from "./OvaAdventureArt";
import { OvaModal } from "./OvaModal";
import { Button, Label } from "@/components/ui";
import type { OvaMission } from "@/lib/ova/catalog";
import type { WorkshopProgress } from "@/lib/ova/progress";
import { careActions, mechanics, shieldZones, workshops } from "@/lib/ova/workshops";
import { installedMedia } from "@/lib/ova/assets";
import { OvaImage } from "./OvaImage";

export function OvaWorkshop({ mission, value, onChange }: { mission: OvaMission; value: WorkshopProgress; onChange: (value: WorkshopProgress) => void }) {
  const [inventory, setInventory] = React.useState(false);
  const controlsId = React.useId();
  const [help, setHelp] = React.useState(0);
  const [helpAttempts, setHelpAttempts] = React.useState(0);
  const [guidedDialog, setGuidedDialog] = React.useState(false);
  const [announcement, setAnnouncement] = React.useState("");
  const [feedback, setFeedback] = React.useState<{ title: string; detail: string; next: string; portrait?: string } | null>(null);
  const controls = React.useRef<HTMLDivElement>(null);
  const config = workshops[mission.id]; const kind = mechanics[mission.id];
  const items = (config.cards ?? mission.steps.map(step => ({ title: step.label, detail: step.question, summary: undefined, portrait: undefined }))).map((card, i) => ({ ...card, id: String(i) }));
  const ids = items.map(item => item.id);
  const order = value.order.length ? value.order : kind === "sequence" ? [...ids].reverse() : kind === "bridge" ? [] : ids;
  const [selected, setSelected] = React.useState<string | null>(null);
  const heading = React.useRef<HTMLHeadingElement>(null);
  React.useEffect(() => heading.current?.focus(), [mission.id]);
  function change(patch: Partial<WorkshopProgress>) { onChange({ ...value, mechanic: kind, ...patch, confirmed: false }); }
  function inspect(id: string) {
    setAnnouncement(""); setSelected(id); change({ inspected: Array.from(new Set([...value.inspected, id])) });
    if ((kind === "connections" || kind === "shield") && window.innerWidth <= 700) requestAnimationFrame(() => document.querySelector<HTMLElement>(kind === "connections" ? ".workshop-actions" : ".workshop-selected-instruction")?.scrollIntoView({ block: "center", behavior: "auto" }));
    if (["sequence", "investigation", "bridge", "council"].includes(kind)) {
      const item = items[Number(id)];
      setFeedback({ title: item.title, detail: item.detail, portrait: item.portrait, next: kind === "sequence" || kind === "investigation" ? "Ya leí esta tarjeta. Puedo abrir otra o seguir organizando mi idea." : kind === "council" ? "Ahora decide si le darías una ficha de atención a este reto. Puedes cambiarla después." : "Ya revisé esta pieza. Puedo continuar con mi exploración." });
    }
  }
  function move(index: number, direction: number) { const next = [...order]; [next[index], next[index + direction]] = [next[index + direction], next[index]]; change({ order: next }); setAnnouncement(`Nuevo orden: ${next.map(id => items[Number(id)].title).join(", ")}.`); }
  function connect(zone: number) { if (selected !== null) {
    const links = { ...value.links, [selected]: String(zone) };
    const item = items[Number(selected)]; const destination = (kind === "connections" ? careActions : shieldZones)[zone];
    change({ links });
    setAnnouncement(`Conexión creada: ${item.title} con ${destination}. Puedes cambiarla seleccionando otra acción.`);
    setFeedback({ title: kind === "connections" ? "Apoyo elegido" : "Tarjeta colocada", detail: kind === "connections" ? `Conectaste a «${item.title}» con «${destination}».` : `Colocaste «${item.title}» en «${destination}».`, next: `${Object.keys(links).length} de ${items.length} conexiones listas. Puedes cambiar esta relación o elegir otra tarjeta.`, portrait: item.portrait });
  } }
  const allocated = Object.values(value.allocations ?? {}).reduce((sum, n) => sum + n, 0);
  function assignCouncil(id: string, changeBy: 1 | -1) {
    const currentCount = value.allocations?.[id] ?? 0;
    if ((changeBy === 1 && allocated >= 3) || (changeBy === -1 && currentCount <= 0)) return;
    const nextCount = currentCount + changeBy;
    change({ allocations: { ...value.allocations, [id]: nextCount } });
    setSelected(id);
    setAnnouncement(`${changeBy === 1 ? "Diste" : "Retiraste"} una ficha ${changeBy === 1 ? "a" : "de"} «${items[Number(id)].title}». ${3 - allocated - changeBy} de 3 fichas disponibles.`);
  }
  const explored = kind === "connections" || kind === "shield" ? Object.keys(value.links ?? {}).length === items.length : kind === "sequence" || kind === "investigation" ? value.inspected.length === items.length : kind === "council" ? allocated === 3 : order.length === items.length;
  const remaining = kind === "connections" || kind === "shield" ? items.length - Object.keys(value.links ?? {}).length : kind === "sequence" || kind === "investigation" ? items.length - value.inspected.length : kind === "council" ? 3 - allocated : items.length - order.length;
  const pending = !explored ? kind === "connections" ? `Faltan ${remaining} personas por conectar con una acción.` : kind === "shield" ? `Faltan ${remaining} tarjetas por colocar en el escudo.` : kind === "investigation" ? `Faltan ${remaining} pistas por explorar.` : kind === "sequence" ? `Faltan ${remaining} tarjetas por abrir y leer.` : kind === "council" ? `Faltan ${remaining} fichas por repartir.` : `Faltan ${remaining} piezas por añadir.` : !value.reason.trim() ? "Falta explicar tu propuesta en el cuadro de reflexión." : "Tu exploración está lista para confirmar.";
  const operation = kind === "sequence" ? "Abre una pieza para leerla. Usa Subir o Bajar para probar un orden; después explica tu propuesta." : kind === "connections" ? "1. Elige una persona. 2. Toca una acción. 3. Revisa la conexión que aparece bajo su nombre. 4. Completa las demás y explica tu propuesta." : kind === "investigation" ? "Abre cada pista. Lee lo que muestra y consulta tu carpeta cuando quieras. Después escribe tu reflexión." : kind === "shield" ? "Elige una tarjeta y después una zona del escudo. Repite con las demás y explica tus relaciones." : kind === "bridge" ? "Usa Añadir para construir tu camino. Puedes retirar la última pieza. Cuando estén todas, explica tu propuesta." : "Hay cinco retos y solo tres fichas. Abre un reto para leerlo. Usa «Dar una ficha» donde empezarías a ayudar; puedes dar varias al mismo reto y retirar las que quieras cambiar. Luego explica tu decisión.";
  function locatePending() {
    const area = controls.current;
    let target: HTMLElement | null = null;
    if (explored) target = document.getElementById(value.reason.trim() ? "workshop-confirm" : "workshop-reason");
    else if (kind === "connections" || kind === "shield") {
      if (selected !== null && value.links?.[selected] === undefined) target = area?.querySelector<HTMLElement>(kind === "connections" ? ".workshop-actions button" : ".workshop-shield button") ?? null;
      else { const index = items.findIndex(item => value.links?.[item.id] === undefined); target = area?.querySelectorAll<HTMLElement>(kind === "connections" ? ".workshop-roles button" : ".workshop-signal-deck button")[index] ?? null; }
    } else if (kind === "investigation" || kind === "sequence") {
      const nextId = items.find(item => !value.inspected.includes(item.id))?.id;
      const index = kind === "sequence" ? order.indexOf(nextId ?? "") : items.findIndex(item => item.id === nextId);
      target = area?.querySelectorAll<HTMLElement>(kind === "sequence" ? ".workshop-path li > button" : ".workshop-clue-grid button")[index] ?? null;
    }
    else target = area?.querySelector<HTMLElement>(kind === "council" ? '[aria-label^="Dar ficha"]:not(:disabled)' : ".workshop-signal-deck button") ?? null;
    (target ?? area)?.focus(); (target ?? area)?.scrollIntoView({ block: "center", behavior: "auto" });
  }
  function askWhatIsMissing() {
    const next = Math.min(helpAttempts + 1, 3);
    setHelpAttempts(next);
    if (next === 1) { setAnnouncement(pending); setHelp(0); }
    else if (next === 2) { setHelp(2); locatePending(); }
    else { setHelp(0); setGuidedDialog(true); }
  }
  const current = selected === null ? null : items[Number(selected)];
  const clue = current ? <aside className="workshop-clue" aria-live="polite">{current.portrait && installedMedia[current.portrait] ? <OvaImage className="ova-portrait" src={installedMedia[current.portrait].url} alt={current.title} /> : null}<div><h4>{current.title}</h4><p>{current.detail}</p></div></aside> : null;
  return <section className={`ova-workshop workshop-kind-${kind}`} aria-label={`Taller ${mission.route}`} data-mechanic={kind}>
    <header><p className="ova-eyebrow">Explora · Prueba · Reflexiona</p><h3 ref={heading} tabIndex={-1}>{config.title}</h3><p>{config.instructions}</p></header>
    <WorkshopStage mission={mission} controlsId={controlsId} />
    <div className="workshop-help"><button className="coach-reopen" aria-expanded={help > 0} onClick={() => setHelp(help ? 0 : 1)}><Gamepad2 size={20} aria-hidden="true" />Ayuda para jugar</button>{help > 0 ? <aside className="operational-help"><BitGuide pose="apoyo"><h4>Guía de controles · {mission.route}</h4><p>{operation}</p>{help >= 2 ? <p role="status">{pending}</p> : null}<div className="territory-actions">{help < 3 ? <button onClick={() => { setHelp(help + 1); if (help === 1) locatePending(); }}>{help === 1 ? "Mostrar el control pendiente" : "Activar guía paso a paso"}</button> : <button onClick={locatePending}><Navigation size={18} aria-hidden="true" />Ir al siguiente control</button>}<button aria-label="Cerrar ayuda de controles" onClick={() => setHelp(0)}><X size={18} aria-hidden="true" /></button></div></BitGuide></aside> : null}</div>
    <p className={kind === "sequence" || kind === "council" ? "sr-only" : "workshop-announcement"} role="status" aria-atomic="true">{announcement}</p>
    <div ref={controls} className={`workshop-controls ${help >= 2 ? "guided-controls" : ""}`} id={controlsId} tabIndex={-1}>
    {kind === "sequence" ? <><p>Primero toca las cuatro tarjetas para leerlas. Después prueba un orden con Subir y Bajar. No hay una única respuesta.</p><p className="workshop-progress" role="status">{value.inspected.length} de {items.length} tarjetas leídas</p><ol className="workshop-path">{order.map((id, index) => <li key={id}><button id={`workshop-path-${id}`} onClick={() => inspect(id)} aria-expanded={selected === id}><span>{index + 1}</span>{items[Number(id)].title}<small>{value.inspected.includes(id) ? "✓ Leída" : "Toca para leer"}</small></button><div><Button variant="ghost" disabled={index === 0} onClick={() => move(index, -1)} aria-label={`Subir ${items[Number(id)].title}`}>↑</Button><Button variant="ghost" disabled={index === order.length - 1} onClick={() => move(index, 1)} aria-label={`Bajar ${items[Number(id)].title}`}>↓</Button></div></li>)}</ol>{clue}</> : null}
    {kind === "connections" ? <><ol className="care-steps" aria-label="Cómo crear apoyos"><li>1 · Elige una persona</li><li>2 · Elige una acción</li><li>3 · Revisa tu conexión</li><li>4 · Explica tu propuesta</li></ol><div className="workshop-prop"><AdventureImage id="gd_s02_prop_dialogo_apoyo" alt="" sizes="80px" /><p role="status">{current ? value.links?.[current.id] !== undefined ? `Has conectado a ${current.title} con ${careActions[Number(value.links[current.id])]}. Puedes cambiar la acción o elegir otra persona.` : `Has elegido a ${current.title}. Ahora selecciona una acción de cuidado.` : "Primero elige una persona. Después aparecerán las acciones disponibles."}</p></div><p>Elige una persona y conéctala con una acción de cuidado. Una acción puede ayudar a más de una persona.</p><div className="workshop-connections"><div className="workshop-roles"><h4>1. Elige una persona</h4>{items.map(item => <button id={`workshop-role-${item.id}`} key={item.id} aria-pressed={selected === item.id} onClick={() => inspect(item.id)}><strong>{item.title}</strong><span className={value.links?.[item.id] !== undefined ? "workshop-connection-badge linked" : "workshop-connection-badge"}>{value.links?.[item.id] !== undefined ? <><CheckCircle2 size={16} aria-hidden="true" /> Apoyo: {careActions[Number(value.links[item.id])]}</> : "Pendiente · toca para elegir"}</span></button>)}</div><div className="workshop-actions" aria-label="Acciones de cuidado"><h4>2. Elige una acción para {current?.title ?? "esa persona"}</h4>{careActions.map((action, i) => <button key={action} disabled={selected === null} aria-pressed={selected !== null && value.links?.[selected] === String(i)} onClick={() => connect(i)}>{action}<span aria-hidden="true"> ↗</span></button>)}</div></div>{clue}<p role="status">{Object.keys(value.links ?? {}).length} de {items.length} conexiones. Puedes cambiarlas y explicar tus razones.</p></> : null}
    {kind === "investigation" ? <><button className="workshop-inventory" onClick={() => setInventory(true)}><AdventureImage id="gd_s03_prop_carpeta_pistas" alt="" sizes="72px" /><span>Mi carpeta de pistas · {value.inspected.length}/{items.length}</span></button>{inventory ? <OvaModal title="Mis pistas exploradas" onClose={() => setInventory(false)}><BitGuide pose="descubre_pistas"><p>Compara lo que encontraste con la información que aún necesitas.</p></BitGuide>{value.inspected.length ? items.filter(item => value.inspected.includes(item.id)).map(item => <section key={item.id}><h3>{item.title}</h3><p>{item.detail}</p></section>) : <p>Aún no has abierto pistas. Explora una para añadirla a esta carpeta.</p>}<p>Esta carpeta registra tu exploración. No confirma la veracidad del aviso.</p></OvaModal> : null}<div className="workshop-investigation"><div className="workshop-notice"><span aria-hidden="true">⌕</span><h4>Un aviso por comprobar</h4><p>La apariencia no confirma la noticia. Explora las pistas y distingue lo que sabes de lo que falta.</p><div className="workshop-clue-grid">{items.map(item => <button id={`workshop-clue-${item.id}`} key={item.id} aria-pressed={selected === item.id} onClick={() => inspect(item.id)}><span aria-hidden="true">{value.inspected.includes(item.id) ? "✓" : "⌕"}</span>{item.title}</button>)}</div></div><div className="workshop-evidence">{clue ?? <p>Selecciona una pista para comparar el aviso con la información que necesitas.</p>}</div></div><p role="status">{value.inspected.length} de {items.length} pistas exploradas. ¿Qué información falta para confirmar el aviso?</p></> : null}
    {kind === "shield" ? <><p>Hay seis tarjetas. Toca una y después elige una zona del escudo. Cada tarjeta, incluida «Pedir acompañamiento», debe quedar en una zona.</p><p className="workshop-progress" role="status">{Object.keys(value.links ?? {}).length} de {items.length} tarjetas colocadas</p><div className="workshop-signal-deck">{items.map((item, index) => <button id={`workshop-card-${item.id}`} key={item.id} data-placed={value.links?.[item.id] !== undefined} aria-pressed={selected === item.id} onClick={() => inspect(item.id)}><span className="shield-card-number">Tarjeta {index + 1} de {items.length}</span><strong>{item.title}</strong><small>{value.links?.[item.id] !== undefined ? <><CheckCircle2 size={16} aria-hidden="true" /> En: {shieldZones[Number(value.links[item.id])]}</> : "Pendiente · toca para elegir"}</small></button>)}</div><p className="workshop-selected-instruction" role="status"><ShieldCheck size={20} aria-hidden="true" />{current ? `Elegiste «${current.title}». Ahora toca una de las tres zonas del escudo.` : "Primero toca una de las seis tarjetas de arriba."}</p><div className="workshop-shield">{shieldZones.map((zone, i) => <button key={zone} disabled={selected === null} aria-pressed={selected !== null && value.links?.[selected] === String(i)} onClick={() => connect(i)}><span aria-hidden="true">{['◇', '!', '✦'][i]}</span><strong>{zone}</strong><small>{items.filter(item => value.links?.[item.id] === String(i)).map(item => item.title).join(" · ") || "Coloca aquí una tarjeta"}</small></button>)}</div>{clue}</> : null}
    {kind === "bridge" ? <><p>Construye un puente de reparación. Añade una pieza cada vez; puedes retirar la última y probar otro camino.</p><div className="workshop-bridge" aria-label="Mi puente"><span className="bridge-bank">Escuchar</span>{order.map((id, i) => <button className="bridge-plank" key={id} onClick={() => inspect(id)}>{i + 1}<small>{items[Number(id)].title}</small></button>)}{ids.filter(id => !order.includes(id)).map(id => <span key={id} className="bridge-empty" aria-hidden="true">◇</span>)}<span className="bridge-bank">Acordar</span></div><div className="workshop-signal-deck">{items.filter(item => !order.includes(item.id)).map(item => <button key={item.id} onClick={() => { setSelected(item.id); change({ order: [...order, item.id], inspected: Array.from(new Set([...value.inspected, item.id])) }); setFeedback({ title: `Pieza añadida: ${item.title}`, detail: item.detail, next: `${order.length + 1} de ${items.length} piezas en tu puente. Puedes revisar esta pieza o añadir otra.` }); }}>Añadir: {item.title}</button>)}</div><Button variant="ghost" disabled={!order.length} onClick={() => change({ order: order.slice(0, -1) })}>Retirar última pieza</Button>{current ? <div className="workshop-prop"><AdventureImage id="gd_s05_prop_pieza_puente" alt="Pieza simbólica del puente de reparación." sizes="100px" /><span>Pieza que estás revisando: <strong>{current.title}</strong></span></div> : null}{clue}</> : null}
    {kind === "council" ? <>
      <div className="council-intro"><strong>Tu decisión: ¿por dónde empezar?</strong><p>Hay cinco retos y solo tres fichas. Puedes repartirlas o dar varias al mismo reto. Un reto sin ficha todavía necesita ayuda.</p></div>
      <div className="council-bank" aria-label="Fichas de atención del Consejo">
        <div><span className="council-bank-kicker">Fichas del Consejo</span><strong>{3 - allocated} de 3 disponibles</strong><small>{allocated === 3 ? "Ya repartiste las tres. Ahora explica tu decisión." : "Toca «Dar una ficha» en un reto para comenzar."}</small></div>
        <div className="council-bank-stars" aria-hidden="true">{[0, 1, 2].map(i => <span key={i} className={i < 3 - allocated ? "available" : "spent"}><Star size={27} fill="currentColor" /></span>)}</div>
      </div>
      {announcement ? <p className="council-update" role="status"><CheckCircle2 size={19} aria-hidden="true" />{announcement}</p> : null}
      <div className="workshop-council" aria-label="Cinco retos del Consejo">{items.map((item, index) => {
        const count = value.allocations?.[item.id] ?? 0;
        return <article key={item.id} className={count ? "council-card has-token" : "council-card"} data-allocated={count}>
          <div className="council-card-top"><span className="council-card-number">Reto {index + 1} de {items.length}</span><span className="council-card-count">{count ? `${count} ${count === 1 ? "ficha" : "fichas"}` : "Sin ficha por ahora"}</span></div>
          <div className="council-card-story">{item.portrait && installedMedia[item.portrait] ? <OvaImage className="council-card-portrait" src={installedMedia[item.portrait].url} alt="" /> : null}<div><h4>{item.title}</h4><p>{item.summary ?? item.detail}</p></div></div>
          <div className="council-card-stars" aria-label={`${count} ${count === 1 ? "ficha asignada" : "fichas asignadas"}`}>{count ? Array.from({ length: count }, (_, i) => <Star key={i} size={23} fill="currentColor" aria-hidden="true" />) : <span>Sin ficha por ahora; aún necesita apoyo.</span>}</div>
          <div className="council-card-actions"><button className="council-topic" onClick={() => inspect(item.id)} aria-label={`Leer más sobre ${item.title}`}>Leer el reto</button><button className="council-remove" aria-label={`Quitar ficha de ${item.title}`} disabled={!count} onClick={() => assignCouncil(item.id, -1)}><Minus size={16} aria-hidden="true" />Retirar</button><button className="council-add" aria-label={`Dar ficha a ${item.title}`} disabled={allocated === 3} onClick={() => assignCouncil(item.id, 1)}><Plus size={17} aria-hidden="true" />Dar una ficha</button></div>
        </article>;
      })}</div>
      <p className="council-afterword">Cuando se acaben las fichas, explica tu elección abajo. Los retos sin ficha pueden recibir apoyo de otras personas.</p>
    </> : null}
    </div>
    <div className="workshop-reflection"><div className="workshop-reflection-heading"><span aria-hidden="true"><Sparkles size={23} /></span><div><strong>Tu decisión</strong><small>Explica cómo cuidarías a los personajes de esta historia.</small></div></div><Label htmlFor="workshop-reason">{config.question}</Label><textarea id="workshop-reason" aria-describedby="workshop-pending" className="ova-textarea" value={value.reason} maxLength={700} onChange={e => change({ reason: e.target.value })} /><Button id="workshop-confirm" aria-describedby="workshop-pending" disabled={!explored || !value.reason.trim()} onClick={() => onChange({ ...value, mechanic: kind, order: kind === "sequence" || kind === "bridge" ? order : ids, confirmed: true })}>Confirmar mi exploración</Button><p id="workshop-pending">{pending}</p>{!explored || !value.reason.trim() ? <div className="workshop-pending-actions"><button className="pending-control" onClick={locatePending}><Navigation size={18} aria-hidden="true" />Ir a la parte pendiente</button><button className="pending-control" onClick={askWhatIsMissing}><Gamepad2 size={18} aria-hidden="true" />¿Qué me falta?</button></div> : null}{helpAttempts === 1 && (!explored || !value.reason.trim()) ? <p className="workshop-short-hint" role="status">{pending} Usa «Ir a la parte pendiente» para encontrarla.</p> : null}</div>
    {guidedDialog ? <OvaModal title={`Bit te guía en ${mission.route}`} onClose={() => setGuidedDialog(false)}><BitGuide pose="apoyo"><ol className="guided-steps"><li>Lee la indicación del taller y observa los controles.</li><li>{operation}</li><li>{pending} Puedes volver a probar sin perder tus respuestas.</li></ol></BitGuide><button className="hub-console-button" onClick={() => { setGuidedDialog(false); requestAnimationFrame(locatePending); }}><Navigation size={18} aria-hidden="true" />Ir al siguiente control</button></OvaModal> : null}
    {feedback ? <OvaModal title={feedback.title} onClose={() => setFeedback(null)}><div className="workshop-feedback-modal"><span className="workshop-feedback-icon" aria-hidden="true"><CheckCircle2 size={29} /></span>{feedback.portrait && installedMedia[feedback.portrait] ? <OvaImage className="workshop-feedback-portrait" src={installedMedia[feedback.portrait].url} alt="" /> : null}<p className="workshop-feedback-detail">{feedback.detail}</p><p className="workshop-feedback-next">{feedback.next}</p><Button className="game-primary" onClick={() => setFeedback(null)}>Entendido, seguir explorando</Button></div></OvaModal> : null}
  </section>;
}
