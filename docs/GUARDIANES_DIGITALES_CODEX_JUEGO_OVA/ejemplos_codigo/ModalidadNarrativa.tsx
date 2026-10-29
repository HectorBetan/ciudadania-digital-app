// Referencia mínima: adaptar a arquitectura existente. No es un módulo integrado.
import React, { useEffect, useRef, useState } from 'react';

type Props = { texto: string; audioSrc?: string; titulo?: string; preference?: 'audio'|'texto' };
export function ModalidadNarrativa({ texto, audioSrc, titulo = 'Relato', preference }: Props) {
  const [fallo, setFallo] = useState(false);
  const [modo, setModo] = useState<'audio'|'texto'>(audioSrc && preference !== 'texto' ? 'audio' : 'texto');
  const audio = useRef<HTMLAudioElement | null>(null);
  const [mensaje, setMensaje] = useState('');
  useEffect(() => { if (!audioSrc) { setModo('texto'); setMensaje('Puedes leer el relato.'); } }, [audioSrc]);
  function cambiar(next: 'audio'|'texto') {
    audio.current?.pause(); // jamás iniciar reproducción por cambio de modalidad
    if (!audioSrc || fallo) next='texto';
    setModo(next); setMensaje(next==='texto' ? 'Ahora puedes leer el relato.' : 'Puedes reproducir el audio cuando quieras.');
  }
  return (
    <section aria-label={titulo} className="narrative-mode">
      <div className="narrative-mode__switch" role="group" aria-label="Forma de acceder al relato">
        {audioSrc && !fallo && <button type="button" aria-pressed={modo==='audio'} onClick={() => cambiar('audio')}>Escuchar</button>}
        <button type="button" aria-pressed={modo==='texto'} onClick={() => cambiar('texto')}>Leer texto</button>
      </div>
      <span className="sr-only" role="status">{mensaje}</span>
      {modo==='audio' && audioSrc && !fallo ? (
        <audio controls preload="none" ref={audio} src={audioSrc} onError={() => {setFallo(true); cambiar('texto');}} aria-label={`Escuchar: ${titulo}`} />
      ) : (
        <div className="narrative-mode__text">{texto.split(/\n\s*\n/).map((paragraph,i)=><p key={i}>{paragraph}</p>)}</div>
      )}
    </section>
  );
}
