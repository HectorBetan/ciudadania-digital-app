import type { ReactNode } from 'react';
import { DecisionStage, SupportLevel } from '../data/story';
import SupportPanel from './SupportPanel';
import UiIcon from './UiIcon';

type Props = {
  stage: DecisionStage;
  selectedId: string;
  supportLevel: SupportLevel;
  supportRequested: boolean;
  onSupportRequest: () => void;
  onSelect: (id: string) => void;
  onContinue: () => void;
  continueLabel: string;
  children?: ReactNode;
};

export default function DecisionPanel({
  stage,
  selectedId,
  supportLevel,
  supportRequested,
  onSupportRequest,
  onSelect,
  onContinue,
  continueLabel,
  children,
}: Props) {
  const selected = stage.options.find((option) => option.id === selectedId);

  return (
    <section className="stage-layout" aria-labelledby={`${stage.id}-title`}>
      <div className="stage-main">
        <div className="eyebrow">{stage.eyebrow}</div>
        <h2 id={`${stage.id}-title`}>{stage.title}</h2>
        <div className="stage-intro">
          {stage.context.map((paragraph) => (
            <p key={paragraph}>{paragraph}</p>
          ))}
        </div>

        {children}

        <fieldset className="decision-fieldset">
          <legend>{stage.question}</legend>
          <div className="option-grid">
            {stage.options.map((option, index) => (
              <button
                type="button"
                key={option.id}
                className={selectedId === option.id ? 'option selected' : 'option'}
                aria-pressed={selectedId === option.id}
                onClick={() => onSelect(option.id)}
              >
                <span className="option-letter" aria-hidden="true">{String.fromCharCode(65 + index)}</span>
                <span className="option-copy">{option.label}</span>
                <span className="option-state" aria-hidden="true">
                  {selectedId === option.id ? <><UiIcon name="check" size={18} /> Elegida</> : 'Elegir'}
                </span>
              </button>
            ))}
          </div>
        </fieldset>

        {selected && (
          <div className="consequence" aria-live="polite">
            <div className="consequence-flow" aria-label="De la decisión a la reflexión">
              <span>Tu decisión</span><span aria-hidden="true">→</span><strong>Lo que ocurre</strong><span aria-hidden="true">→</span><span>Una pregunta</span>
            </div>
            <div className="section-label">Esto ocurre después…</div>
            <p className="consequence-story">{selected.consequence}</p>
            <div className="reflection-prompt">
              <span>Detente y piensa</span>
              <p className="reflection-question">{selected.reflection}</p>
              <p className="perspective-nudge">{selected.perspectivePrompt}</p>
            </div>
            <div className="consequence-action">
              <button type="button" className="primary" onClick={onContinue}>
                {continueLabel}<UiIcon name="arrow" size={19} />
              </button>
            </div>
          </div>
        )}
      </div>

      <SupportPanel
        id={`support-${stage.id}`}
        title={stage.supportTitle}
        level={supportLevel}
        questions={stage.supportQuestions[supportLevel]}
        requested={supportRequested}
        onRequest={onSupportRequest}
      />
    </section>
  );
}
