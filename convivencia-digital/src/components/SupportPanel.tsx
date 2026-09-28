import { useState } from 'react';
import { SupportLevel } from '../data/story';
import UiIcon from './UiIcon';

type Props = {
  id: string;
  title: string;
  level: SupportLevel;
  questions: string[];
  requested: boolean;
  onRequest: () => void;
};

const levelLabels: Record<SupportLevel, string> = {
  steady: 'Preguntas para pensar',
  guided: 'Guía paso a paso',
  challenge: 'Para profundizar',
};

export default function SupportPanel({ id, title, level, questions, requested, onRequest }: Props) {
  const [isOpen, setIsOpen] = useState(requested || level === 'challenge');

  const openSupport = () => {
    if (!requested) onRequest();
    setIsOpen(true);
  };

  return (
    <aside className={`support-panel ${level}`} aria-labelledby={`${id}-title`}>
      <div>
        <div className="support-icon" aria-hidden="true"><UiIcon name="lightbulb" /></div>
        <div className="support-kicker">{isOpen ? levelLabels[level] : 'Apoyo opcional'}</div>
        <h3 id={`${id}-title`}>{title}</h3>
        <p>Usar una pista no cambia tu recorrido: te ayuda a mirar la situación con calma.</p>
      </div>

      {!isOpen && (
        <button type="button" className="support-toggle" onClick={openSupport} aria-expanded={false} aria-controls={`${id}-questions`}>
          Necesito una pista
        </button>
      )}

      {isOpen && (
        <div className="support-questions" id={`${id}-questions`}>
          <strong>Una pista para pensar</strong>
          <ul>
            {questions.map((question) => (
              <li key={question}>{question}</li>
            ))}
          </ul>
          <button type="button" className="text-button" onClick={() => setIsOpen(false)} aria-expanded="true" aria-controls={`${id}-questions`}>
            Cerrar pista
          </button>
        </div>
      )}
    </aside>
  );
}
