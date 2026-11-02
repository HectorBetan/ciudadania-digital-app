"use client";
import React from "react";
import { Button } from "@/components/ui";
import { narration } from "@/lib/ova/audio";
import type { OvaVoice } from "@/lib/ova/progress";
import { readingSupports } from "@/lib/ova/reading";
let playingAudio: HTMLAudioElement | null = null;

export function OvaNarration({ missionId, moment, voice }: { missionId: string; moment: number; voice: OvaVoice }) {
  const clip = narration(missionId, moment, voice);
  const player = React.useRef<HTMLAudioElement>(null);
  const [reading, setReading] = React.useState(!clip.url);
  const [failed, setFailed] = React.useState(false);
  const [status, setStatus] = React.useState("En pausa");
  const [volume, setVolume] = React.useState(0.8);
  const [speed, setSpeed] = React.useState(1);
  const [supported, setSupported] = React.useState(false);
  const support = readingSupports[missionId];
  React.useEffect(() => {
    const element = player.current;
    return () => { if (element) { element.pause(); element.currentTime = 0; if (playingAudio === element) playingAudio = null; } };
  }, [clip.url, reading, failed]);
  async function play() {
    try { if (playingAudio && playingAudio !== player.current) playingAudio.pause(); playingAudio = player.current; if (player.current) player.current.volume = volume; await player.current?.play(); } catch { setFailed(true); }
  }
  if (supported && support) return <section className="ova-narration" aria-label="Lectura apoyada"><ol className="space-y-3">{(support.lines.length ? support.lines : clip.text.split(/(?<=\.)\s+/)).map((line, i) => <li key={i}>{line}</li>)}</ol><details><summary>Palabras que ayudan</summary><ul className="space-y-2">{support.glossary.map(word => <li key={word}>{word}</li>)}</ul></details><Button variant="ghost" onClick={() => setSupported(false)}>Volver al relato completo</Button></section>;
  return <section className="ova-narration" aria-label={moment === 1 ? "Narración de apertura" : "Narración del dilema"}>
    {reading || failed || !clip.url ? <><p className="ova-story-text">{clip.text}</p>{failed ? <p role="status">El audio no está disponible. Puedes continuar con el mismo relato escrito.</p> : null}{clip.url && !failed ? <Button variant="ghost" onClick={() => setReading(false)}>Volver a escuchar</Button> : null}</> : <>
      <audio ref={player} src={clip.url} preload="none" onError={() => setFailed(true)} onPlay={() => setStatus("Reproduciendo")} onPause={() => setStatus("En pausa")} onEnded={() => setStatus("Narración terminada")} />
      <p>Escucha cuando quieras o elige leer el relato.</p><div className="ova-audio-controls"><Button onClick={() => void play()}>Reproducir</Button><Button variant="ghost" onClick={() => player.current?.pause()}>Pausar</Button><Button variant="ghost" onClick={() => { if (player.current) { player.current.pause(); player.current.currentTime = 0; } }}>Reiniciar audio</Button></div>
      <label className="ova-volume">Volumen<input aria-label="Volumen de narración" type="range" min="0" max="1" step="0.1" value={volume} onChange={e => { const level = Number(e.target.value); setVolume(level); if (player.current) player.current.volume = level; }} /></label>
      <label>Velocidad de narración <select value={speed} onChange={e => { const value = Number(e.target.value); setSpeed(value); if (player.current) player.current.playbackRate = value; }}><option value={0.75}>Pausada · 0,75×</option><option value={1}>Normal · 1×</option><option value={1.25}>Ágil · 1,25×</option></select></label>
      <p role="status" aria-live="polite">{status}</p><Button variant="ghost" onClick={() => { player.current?.pause(); setReading(true); }}>Leer texto</Button>
    </>}
    {moment === 2 && support ? <Button variant="ghost" onClick={() => { player.current?.pause(); setReading(true); setSupported(true); }}>Lectura apoyada y vocabulario</Button> : null}
  </section>;
}
