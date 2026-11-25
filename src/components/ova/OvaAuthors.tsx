"use client";
/* eslint-disable @next/next/no-img-element -- Future author photos may use configured static or remote URLs. */
import { ovaAuthors } from "@/lib/ova/credits";
import { OvaModal } from "./OvaModal";
import "./install-and-authors.css";

export function OvaAuthors({ onClose }: { onClose: () => void }) {
  return <OvaModal title="Quiénes creamos Guardianes Digitales" onClose={onClose}>
    <p className="ova-authors-intro">Una aventura educativa diseñada y desarrollada por dos integrantes de la Maestría en Pedagogía para la Era Digital.</p>
    <div className="ova-author-grid">
      {ovaAuthors.map(author => <article className="ova-author-card" key={author.name}>
        <div className="ova-author-photo" role="img" aria-label={author.photoUrl ? `Fotografía de ${author.name}` : `Espacio para fotografía de ${author.name}`}>
          {author.photoUrl ? <img src={author.photoUrl} alt={author.name} /> : <span aria-hidden="true">{author.name.split(" ").map(part => part[0]).join("")}</span>}
        </div>
        <div><h3>{author.name}</h3><p>{author.biography || "Biografía por agregar."}</p><small>{author.photoUrl ? "" : "Fotografía por agregar."}</small></div>
      </article>)}
    </div>
    <button type="button" className="game-primary ova-authors-close" onClick={onClose}>Volver a la aventura</button>
  </OvaModal>;
}
