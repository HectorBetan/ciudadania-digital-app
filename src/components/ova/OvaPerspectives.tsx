"use client";
import React from "react";
import { installedMedia } from "@/lib/ova/assets";
import { OvaImage } from "./OvaImage";

const perspectives: Record<string, { name: string; portrait: string; text: string }[]> = {
  S01: [
    { name: "Luna", portrait: "s01_portrait_luna", text: "Luna dice que no quiere que publiquen la imagen. ¿Cómo puede sentirse ante la presión?" },
    { name: "Tomás", portrait: "s01_portrait_tomas", text: "En el chat le piden compartir la foto solo por diversión. ¿Qué puede tener en cuenta antes de actuar?" },
  ],
  S02: [
    { name: "Samuel", portrait: "s02_portrait_samuel_affected", text: "Samuel dice que se siente mal y deja de participar. ¿Qué necesita?" },
    { name: "Mariana", portrait: "s02_portrait_mariana_concerned", text: "Mariana observa pero teme que se burlen de ella si interviene. ¿Qué apoyo sería seguro?" },
    { name: "Daniel", portrait: "s02_portrait_daniel_reflective", text: "Daniel recorta el audio para burlarse. ¿Qué responsabilidad tiene por la difusión?" },
  ],
  S03: [
    { name: "Mateo", portrait: "s03_portrait_mateo", text: "Mateo dice que parece verdadera porque tiene el escudo. ¿Eso basta para comprobarla?" },
    { name: "Laura", portrait: "s03_portrait_laura", text: "Laura piensa reenviarla para ayudar. ¿Qué efecto tendría compartir sin contrastar?" },
    { name: "Andrés", portrait: "s03_portrait_andres", text: "Andrés propone revisar los canales oficiales o preguntar a un adulto responsable. ¿Qué información pedirías?" },
  ],
  S04: [{ name: "Iris", portrait: "s04_portrait_iris_reflexion", text: "Iris no conoce a esa persona fuera del juego. ¿Qué necesita para protegerse y buscar apoyo sin sentirse culpable?" }],
  S05: [
    { name: "Zoe", portrait: "s05_portrait_zoe_reflexiva", text: "Zoe compartió la imagen. ¿Qué daño puede reconocer y qué acciones concretas podría proponer?" },
    { name: "Samuel", portrait: "s05_portrait_samuel_afectado", text: "Samuel respondió con una ofensa. ¿Cómo detener la escalada y respetar sus límites sin exigir perdón?" },
  ],
  S06: [{ name: "El Consejo", portrait: "s06_portraits", text: "El consejo debe organizar una respuesta integral. ¿Cómo escucharías distintas prioridades sin aplicar una única solución a todo?" }],
};
export function OvaPerspectives({ missionId }: { missionId: string }) {
  const [selected, setSelected] = React.useState<number | null>(null);
  const options = perspectives[missionId];
  const person = selected === null ? null : options[selected];
  return <section className="ova-perspectives" aria-label="Perspectivas de la historia"><p>Explora una perspectiva antes de explicar tu decisión.</p><div className="flex flex-wrap gap-2">{options.map((p, i) => <button className="ova-person-button" key={p.name} onClick={() => setSelected(selected === i ? null : i)} aria-expanded={selected === i}>{p.name}</button>)}</div>{person ? <div className="ova-person-detail"><OvaImage src={installedMedia[person.portrait].url} alt={`Retrato de ${person.name}`} className="ova-portrait" /><p>{person.text}</p></div> : null}</section>;
}
