import type { CSSProperties } from 'react';
import { Screen } from '../data/story';
import { getRouteIndex } from '../lib/narrative';

type Props = {
  current: Screen;
  highestStep: number;
  onNavigate: (screen: Screen) => void;
};

const experienceStages: Array<{
  id: string;
  label: string;
  screens: Screen[];
  destination: Screen;
}> = [
  { id: 'start', label: 'Inicio', screens: ['home'], destination: 'home' },
  { id: 'listen', label: 'Escucha', screens: ['audio'], destination: 'audio' },
  { id: 'story', label: 'Historia', screens: ['story1'], destination: 'story1' },
  { id: 'perspectives', label: 'Perspectivas', screens: ['reveal'], destination: 'reveal' },
  { id: 'decision', label: 'Decisión', screens: ['story2', 'review'], destination: 'story2' },
  { id: 'reflect', label: 'Reflexión', screens: ['reflection', 'done'], destination: 'reflection' },
];

export default function ProgressTracker({ current, highestStep, onNavigate }: Props) {
  const currentIndex = Math.max(
    0,
    experienceStages.findIndex((stage) => stage.screens.includes(current)),
  );

  return (
    <nav className="progress-tracker" aria-label="Progreso de la experiencia">
      <div className="progress-heading">
        <span>Tu recorrido</span>
        <strong>
          Etapa {currentIndex + 1} de {experienceStages.length}: {experienceStages[currentIndex].label}
        </strong>
      </div>
      <ol style={{ '--progress': `${(currentIndex / (experienceStages.length - 1)) * 100}%` } as CSSProperties}>
        {experienceStages.map((stage, index) => {
          const isCurrent = stage.screens.includes(current);
          const isComplete = index < currentIndex;
          const isAvailable = getRouteIndex(stage.destination) <= highestStep;

          return (
            <li className={isComplete ? 'complete' : undefined} key={stage.id}>
              <button
                type="button"
                aria-current={isCurrent ? 'step' : undefined}
                aria-label={`${stage.label}${isComplete ? ', completada' : isCurrent ? ', etapa actual' : ''}`}
                disabled={!isAvailable}
                onClick={() => onNavigate(stage.destination)}
              >
                <span className="step-dot" aria-hidden="true">{isComplete ? '✓' : index + 1}</span>
                <span className="step-label">{stage.label}</span>
              </button>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
