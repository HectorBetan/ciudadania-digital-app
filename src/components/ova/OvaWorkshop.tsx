"use client";
import React from "react";
import { Button, Label } from "@/components/ui";
import type { OvaMission } from "@/lib/ova/catalog";
import type { WorkshopProgress } from "@/lib/ova/progress";
import { workshops } from "@/lib/ova/workshops";
import { installedMedia } from "@/lib/ova/assets";
import { OvaImage } from "./OvaImage";

export function OvaWorkshop({ mission, value, onChange }: { mission: OvaMission; value: WorkshopProgress; onChange: (value: WorkshopProgress) => void }) {
  const config = workshops[mission.id] ?? workshops.S01;
  const items = (config.cards ?? mission.steps.map(step => ({ title: step.label, detail: step.question, portrait: undefined }))).map((card, i) => ({ ...card, id: String(i) }));
  const order = value.order.length ? value.order : items.map(item => item.id).reverse();
  const [selected, setSelected] = React.useState<string | null>(null);
  const heading = React.useRef<HTMLHeadingElement>(null);
  React.useEffect(() => heading.current?.focus(), [mission.id]);
  function move(index: number, direction: number) {
    const next = [...order]; [next[index], next[index + direction]] = [next[index + direction], next[index]];
    onChange({ ...value, order: next, confirmed: false });
  }
  return <section className="ova-workshop" aria-label={`Taller ${mission.route}`}>
    <h3 ref={heading} tabIndex={-1}>{config.title}</h3><p>{config.instructions} Usa los botones Subir y Bajar; no necesitas arrastrar.</p>
    <ol className="ova-sort-list">{order.map((id, index) => <li key={id}><button className="ova-piece" onClick={() => { setSelected(id); onChange({ ...value, inspected: Array.from(new Set([...value.inspected, id])) }); }} aria-expanded={selected === id}>{index + 1}. {items[Number(id)].title}</button><div><Button variant="ghost" disabled={index === 0} onClick={() => move(index, -1)} aria-label={`Subir ${items[Number(id)].title}`}>↑</Button><Button variant="ghost" disabled={index === order.length - 1} onClick={() => move(index, 1)} aria-label={`Bajar ${items[Number(id)].title}`}>↓</Button></div>{selected === id ? <p>{items[Number(id)].detail}</p> : null}</li>)}</ol>
    {selected && items[Number(selected)]?.portrait && installedMedia[items[Number(selected)].portrait!] ? <OvaImage className="ova-portrait" src={installedMedia[items[Number(selected)].portrait!].url} alt={items[Number(selected)].title} /> : null}
    <Label htmlFor="workshop-reason">{config.question}</Label><textarea id="workshop-reason" className="ova-textarea" value={value.reason} maxLength={700} onChange={e => onChange({ ...value, reason: e.target.value, confirmed: false })} />
    <Button disabled={!value.reason.trim()} onClick={() => onChange({ ...value, order, confirmed: true })}>Guardar organización</Button>
    {value.confirmed ? <p role="status">Organización guardada. Compárala con la ruta de pensamiento y explica tus ideas.</p> : null}
  </section>;
}
