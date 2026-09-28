import { useEffect, useMemo, useRef, useState } from 'react';
import { audioSections, audioTracks } from '../data/audioScript';
import type { AudioVoice } from '../data/audioScript';
import { activityStory } from '../data/story';
import UiIcon from './UiIcon';

type Props = {
  onIdeaChange: (value: string) => void;
  onVoiceChange: (value: AudioVoice) => void;
  audioIdea: string;
  audioVoice: AudioVoice | '';
};

function formatTime(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds < 0) return '0:00';

  const minutes = Math.floor(seconds / 60);
  const remainingSeconds = Math.floor(seconds % 60)
    .toString()
    .padStart(2, '0');

  return `${minutes}:${remainingSeconds}`;
}

export default function AudioGuide({ onIdeaChange, onVoiceChange, audioIdea, audioVoice }: Props) {
  const [showTranscript, setShowTranscript] = useState(false);
  const [loadError, setLoadError] = useState('');
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const sectionRefs = useRef<Record<string, HTMLElement | null>>({});
  const pendingTimeRef = useRef(0);
  const resumeAfterVoiceChangeRef = useRef(false);

  const selectedTrack = useMemo(
    () => audioTracks.find((track) => track.voice === audioVoice),
    [audioVoice],
  );
  const audioSrc = selectedTrack ? `${import.meta.env.BASE_URL}audio/${selectedTrack.fileName}` : '';
  const canUseAudio = Boolean(selectedTrack) && !loadError;
  const durationText = duration > 0 ? formatTime(duration) : selectedTrack?.durationLabel ?? 'Elige una voz';

  useEffect(() => {
    setLoadError('');
    setIsPlaying(false);
    setCurrentTime(0);
    setDuration(0);

    if (selectedTrack) {
      audioRef.current?.load();
    }
  }, [selectedTrack]);

  const togglePlay = async () => {
    const audio = audioRef.current;
    if (!audio || !selectedTrack) return;

    if (audio.paused) {
      try {
        await audio.play();
        setIsPlaying(true);
      } catch (error) {
        console.error(error);
        setLoadError('No fue posible iniciar la reproducción. Puedes probar otra voz o leer la transcripción.');
      }
      return;
    }

    audio.pause();
    setIsPlaying(false);
  };

  const chooseVoice = (voice: AudioVoice) => {
    const audio = audioRef.current;
    pendingTimeRef.current = audio?.currentTime ?? 0;
    resumeAfterVoiceChangeRef.current = Boolean(audio && !audio.paused && !audio.ended);
    audio?.pause();
    setIsPlaying(false);
    onVoiceChange(voice);
  };

  const seekAudio = (value: string) => {
    const audio = audioRef.current;
    if (!audio) return;

    const nextTime = Number(value);
    audio.currentTime = nextTime;
    setCurrentTime(nextTime);
  };

  const handleMetadata = () => {
    const audio = audioRef.current;
    if (!audio) return;

    const nextDuration = Number.isFinite(audio.duration) ? audio.duration : 0;
    setDuration(nextDuration);

    if (pendingTimeRef.current > 0 && nextDuration > 0) {
      audio.currentTime = Math.min(pendingTimeRef.current, Math.max(nextDuration - 0.25, 0));
      setCurrentTime(audio.currentTime);
      pendingTimeRef.current = 0;
    }

    if (resumeAfterVoiceChangeRef.current) {
      resumeAfterVoiceChangeRef.current = false;
      void audio.play().then(() => setIsPlaying(true)).catch(() => setIsPlaying(false));
    }
  };

  const showSection = (id: string) => {
    setShowTranscript(true);
    window.setTimeout(() => {
      const section = sectionRefs.current[id];
      const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      section?.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'start' });
      section?.focus();
    }, 0);
  };

  return (
    <section className="audio-guide" aria-labelledby="audio-title">
      <div className="audio-heading">
        <div className="audio-heading-icon" aria-hidden="true"><UiIcon name="headphones" size={30} /></div>
        <div>
          <div className="eyebrow">Antes de entrar a la historia</div>
          <h2 id="audio-title">Escucha una ruta para decidir</h2>
          <p>{activityStory.audioBridge.text}</p>
        </div>
      </div>

      <fieldset className="voice-selector">
        <legend>1. Elige la voz que prefieras</legend>
        <p className="voice-equality"><span aria-hidden="true">=</span> Ambas versiones cuentan exactamente lo mismo.</p>
        <div className="voice-options">
          {audioTracks.map((track) => (
            <label className={audioVoice === track.voice ? 'voice-card selected' : 'voice-card'} key={track.voice}>
              <input
                type="radio"
                name="audioVoice"
                value={track.voice}
                checked={audioVoice === track.voice}
                onChange={() => chooseVoice(track.voice)}
              />
              <span className="voice-icon" aria-hidden="true"><UiIcon name="headphones" /></span>
              <span className="voice-copy"><strong>{track.label}</strong><small>{track.durationLabel} · mismo guion</small></span>
              <span className="voice-state" aria-hidden="true">{audioVoice === track.voice ? 'Elegida' : 'Elegir'}</span>
            </label>
          ))}
        </div>
      </fieldset>

      {selectedTrack && (
        <div className="custom-audio-player" aria-label="Reproductor del audio introductorio">
          <audio
            ref={audioRef}
            preload="metadata"
            src={audioSrc}
            onLoadedMetadata={handleMetadata}
            onDurationChange={handleMetadata}
            onTimeUpdate={(event) => setCurrentTime(event.currentTarget.currentTime)}
            onPause={() => setIsPlaying(false)}
            onPlay={() => setIsPlaying(true)}
            onEnded={() => {
              if (audioRef.current) audioRef.current.currentTime = 0;
              setIsPlaying(false);
              setCurrentTime(0);
            }}
            onError={() =>
              setLoadError(
                `No fue posible cargar ${selectedTrack.label.toLocaleLowerCase('es')}. Puedes escoger la otra voz o leer la transcripción.`,
              )
            }
          />

        <div className="player-main">
          <button
            type="button"
            className="primary play-button"
            onClick={togglePlay}
            disabled={!canUseAudio}
            aria-label={isPlaying ? 'Pausar audio introductorio' : 'Reproducir audio introductorio'}
          >
            <UiIcon name={isPlaying ? 'pause' : 'play'} size={20} />
            {isPlaying ? 'Pausar' : 'Escuchar audio'}
          </button>
          <div className="player-status" aria-live="polite">
            <strong>{selectedTrack?.label ?? 'Selecciona una voz'}</strong>
            <span>{selectedTrack ? 'Mismo contenido, distinta voz.' : 'El reproductor se activará después de elegir.'}</span>
          </div>
        </div>

        <label className="audio-progress">
          <span>Progreso del audio</span>
          <input
            type="range"
            min="0"
            max={duration || 0}
            step="0.1"
            value={duration ? currentTime : 0}
            disabled={!canUseAudio || duration === 0}
            onInput={(event) => seekAudio(event.currentTarget.value)}
            onChange={(event) => seekAudio(event.target.value)}
            aria-valuetext={`${formatTime(currentTime)} de ${durationText}`}
          />
        </label>

        <div className="time-row" aria-label="Tiempo del audio">
          <span>{formatTime(currentTime)}</span>
          <span>{durationText}</span>
        </div>
        </div>
      )}

      {loadError && (
        <div className="callout" role="status">
          <strong>Audio no disponible.</strong>
          <p>{loadError}</p>
        </div>
      )}

      <div className="button-row">
        <button type="button" className="secondary" onClick={() => setShowTranscript((value) => !value)}>
          {showTranscript ? 'Ocultar transcripción' : 'Leer transcripción'}
        </button>
      </div>

      {showTranscript && (
        <div className="transcript" aria-label="Transcripción del audio">
          <div className="transcript-heading">
            <strong>Transcripción completa</strong>
            <div className="section-jump" aria-label="Ir a una sección de la transcripción">
              {audioSections.map((section) => (
                <button type="button" className="text-button" key={section.id} onClick={() => showSection(section.id)}>
                  {section.title}
                </button>
              ))}
            </div>
          </div>
          {audioSections.map((section) => (
            <section
              key={section.id}
              id={`audio-${section.id}`}
              ref={(element) => {
                sectionRefs.current[section.id] = element;
              }}
              tabIndex={-1}
            >
              <h3>{section.title}</h3>
              <p>{section.text}</p>
            </section>
          ))}
        </div>
      )}

      <div className="audio-takeaway">
        <div className="takeaway-number" aria-hidden="true">2</div>
        <label className="field">
          <span>{activityStory.audioBridge.question}</span>
          <small>Escribe una idea breve con tus propias palabras. Podrás volver a verla al final.</small>
          <textarea
            value={audioIdea}
            onChange={(event) => onIdeaChange(event.target.value)}
            rows={3}
            maxLength={350}
            placeholder="Quiero recordar que…"
          />
        </label>
      </div>
    </section>
  );
}
