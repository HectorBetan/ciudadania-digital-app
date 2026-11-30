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
        <div className="ova-author-photo">
          <img src={author.photoUrl} alt={`Fotografía de ${author.name}`} width={150} height={190} />
        </div>
        <div><h3>{author.name}</h3><p className="ova-author-education">{author.education}</p><p className="ova-author-biography">{author.biography}</p></div>
      </article>)}
    </div>
    <button type="button" className="game-primary ova-authors-close" onClick={onClose}>Cerrar y volver</button>
  </OvaModal>;
}
