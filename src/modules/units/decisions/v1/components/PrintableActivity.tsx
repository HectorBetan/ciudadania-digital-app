import { activityStory, type DecisionStage } from '../data/story';
import {
  offlineReflectionPrompts,
  offlineSessions,
  offlineTeacherGuides,
  type PrintableSessionId,
  type StorySequenceSessionId,
} from '../data/offlineResources';
import { sessionThree, sessionThreeTeacherGuide } from '../data/sessionThree';
import UiIcon from './UiIcon';

type Props = {
  variant: 'story' | 'student' | 'teacher';
  sessionId: PrintableSessionId;
  onBack: () => void;
};

function WritingLines({ count = 3 }: { count?: number }) {
  return <div className="writing-lines" aria-hidden="true">{Array.from({ length: count }, (_, index) => <span key={index} />)}</div>;
}

function PrintToolbar({ onBack }: { onBack: () => void }) {
  return (
    <div className="print-toolbar" aria-label="Controles del documento imprimible">
      <button type="button" className="secondary" onClick={onBack}>
        <UiIcon name="back" size={19} /> Volver a los recursos
      </button>
      <div>
        <span>En la ventana de impresión puedes elegir “Guardar como PDF”.</span>
        <button type="button" className="primary" onClick={() => window.print()}>
          <UiIcon name="print" size={19} /> Imprimir o guardar como PDF
        </button>
      </div>
    </div>
  );
}

function DecisionOptions({ stage }: { stage: DecisionStage }) {
  return (
    <ol className="print-options" type="A">
      {stage.options.map((option) => (
        <li key={option.id}>
          <p><strong>Alternativa:</strong> {option.label}</p>
          <p><strong>Una consecuencia posible:</strong> {option.consequence}</p>
          <p><strong>Para pensar:</strong> {option.reflection}</p>
        </li>
      ))}
    </ol>
  );
}

function DocumentHeader({ sessionId, title }: { sessionId: PrintableSessionId; title: string }) {
  const session = offlineSessions.find((item) => item.id === sessionId);

  return (
    <header className="print-document-header">
      <p>{activityStory.unit} · Sesión {session?.number} · Grado 5.º</p>
      <h1 id="print-student-title">{title}</h1>
      <p><strong>{session?.title}</strong></p>
      <div className="print-name-row"><span>Código o seudónimo:</span><i /><span>Fecha:</span><i /></div>
    </header>
  );
}

function SessionOneStudentDocument() {
  const initialStage = activityStory.stages.initial;

  return (
    <article className="print-document student-document" aria-labelledby="print-student-title">
      <DocumentHeader sessionId="session-1" title={initialStage.title} />

      <aside className="print-principle">
        <strong>Primera parte de la historia</strong>
        <p>Trabajarás con la misma historia de la experiencia interactiva. En esta sesión decidirás antes de conocer toda la información.</p>
      </aside>

      <section className="print-section">
        <h2>1. Antes de entrar al chat</h2>
        <p>{activityStory.audioBridge.text}</p>
        <p><strong>{activityStory.audioBridge.question}</strong></p>
        <WritingLines count={2} />
      </section>

      <section className="print-section">
        <h2>2. Situación inicial</h2>
        {initialStage.context.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
        <div className="print-chat" aria-label="Conversación inicial">
          {activityStory.initialChat.map((message) => (
            <p key={message.id}><strong>{message.speaker}:</strong> {message.text}</p>
          ))}
        </div>
      </section>

      <section className="print-section">
        <h2>3. Lo que sé y lo que estoy suponiendo</h2>
        {initialStage.supportQuestions.steady.map((question) => (
          <div key={question}>
            <p><strong>{question}</strong></p>
            <WritingLines count={2} />
          </div>
        ))}
      </section>

      <section className="print-section print-page-break-before">
        <h2>4. Primera decisión</h2>
        <p className="print-question">{initialStage.question}</p>
        <DecisionOptions stage={initialStage} />
      </section>

      <section className="print-section">
        <h2>5. Registro mi primera decisión</h2>
        <p><strong>¿Qué alternativa elegirías en este momento?</strong></p>
        <WritingLines count={2} />
        <p><strong>¿Qué razones apoyan tu decisión con la información que tienes?</strong></p>
        <WritingLines count={3} />
        <p><strong>¿Qué consecuencia quisieras cuidar especialmente?</strong></p>
        <WritingLines count={2} />
      </section>

      <footer className="print-document-footer">
        <strong>Guarda esta primera decisión para retomarla en la sesión 2.</strong>
        <span>{activityStory.unit}</span>
      </footer>
    </article>
  );
}

function SessionTwoStudentDocument() {
  const secondStage = activityStory.stages.second;
  const reviewStage = activityStory.stages.review;

  return (
    <article className="print-document student-document" aria-labelledby="print-student-title">
      <DocumentHeader sessionId="session-2" title="La historia continúa" />

      <aside className="print-principle">
        <strong>Segunda parte de la misma historia</strong>
        <p>Retoma tu primera decisión. Ahora conocerás nueva información, escucharás otras perspectivas y podrás mantenerla o revisarla.</p>
      </aside>

      <section className="print-section">
        <h2>1. Retomo mi recorrido</h2>
        <p><strong>En la sesión 1, mi primera decisión fue:</strong></p>
        <WritingLines count={2} />
        <p><strong>La razón principal fue:</strong></p>
        <WritingLines count={2} />
      </section>

      <section className="print-section print-reveal">
        <h2>2. Nueva información</h2>
        <p>Después de la primera decisión, Samuel recibe un mensaje privado que cambia lo que sabe:</p>
        <blockquote><strong>{activityStory.privateMessage.speaker}:</strong> {activityStory.privateMessage.text}</blockquote>
        <p><strong>¿Esta información cambia tu manera de ver la situación? ¿Por qué?</strong></p>
        <WritingLines count={3} />
      </section>

      <section className="print-section print-page-break-before">
        <h2>3. Perspectivas</h2>
        <div className="print-perspectives">
          {activityStory.perspectives.map((perspective) => (
            <article key={perspective.id}>
              <h3>{perspective.name}</h3>
              <p className="print-role">{perspective.role}</p>
              <p>{perspective.text}</p>
              <p><strong>{perspective.question}</strong></p>
            </article>
          ))}
        </div>
      </section>

      <section className="print-section print-page-break-before">
        <h2>4. Segunda decisión</h2>
        {secondStage.context.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
        <p className="print-question">{secondStage.question}</p>
        <DecisionOptions stage={secondStage} />
        <p><strong>Mi segunda decisión y mis razones:</strong></p>
        <WritingLines count={3} />
      </section>

      <section className="print-section print-page-break-before">
        <h2>5. Reviso mi plan antes de actuar</h2>
        {reviewStage.context.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
        <p className="print-question">{reviewStage.question}</p>
        <DecisionOptions stage={reviewStage} />
        <p><strong>¿Qué parte de tu decisión mantendrías y qué ajustarías?</strong></p>
        <WritingLines count={3} />
      </section>

      <section className="print-section print-page-break-before">
        <h2>6. Mi ruta de decisión</h2>
        <p>Reconstruye tu recorrido y explica tus razones. Puedes usar el reverso si necesitas más espacio.</p>
        <ol className="print-reflection-list">
          {offlineReflectionPrompts.map((prompt) => (
            <li key={prompt}><strong>{prompt}</strong><WritingLines count={3} /></li>
          ))}
        </ol>
      </section>

      <footer className="print-document-footer">
        <strong>Escuchar · pensar · considerar consecuencias · dar razones</strong>
        <span>{activityStory.unit}</span>
      </footer>
    </article>
  );
}

function TeacherDocument({ sessionId }: { sessionId: StorySequenceSessionId }) {
  const session = offlineSessions.find((item) => item.id === sessionId);
  const guide = offlineTeacherGuides[sessionId];

  return (
    <article className="print-document teacher-document" aria-labelledby="print-teacher-title">
      <header className="print-document-header">
        <p>{activityStory.unit} · Sesión {session?.number} · Orientaciones para el docente</p>
        <h1 id="print-teacher-title">Acompañar “{session?.dilemma.replace(/ · .+$/, '')}”</h1>
        <p><strong>{session?.title}</strong> · Guía para la actividad imprimible.</p>
      </header>

      <aside className="print-principle">
        <strong>Criterio de acompañamiento</strong>
        <p>{guide.assessmentNote}</p>
      </aside>

      <section className="print-section">
        <h2>Propósito</h2>
        <p>{guide.purpose}</p>
      </section>

      <section className="print-section">
        <h2>Resultados de aprendizaje relacionados</h2>
        <ul>{guide.learningOutcomes.map((item) => <li key={item}>{item}</li>)}</ul>
      </section>

      <section className="print-section">
        <h2>Sugerencia de uso</h2>
        <ol>{guide.suggestedUse.map((item) => <li key={item}>{item}</li>)}</ol>
      </section>

      <section className="print-section">
        <h2>Preguntas de mediación</h2>
        <ul>{guide.mediationQuestions.map((item) => <li key={item}>{item}</li>)}</ul>
      </section>

      <section className="print-section">
        <h2>Apoyos posibles</h2>
        <ul>{guide.supports.map((item) => <li key={item}>{item}</li>)}</ul>
      </section>

      <section className="print-section">
        <h2>Cierre sugerido</h2>
        <p>{guide.closing}</p>
      </section>

      <footer className="print-document-footer">
        <strong>La valoración final sigue siendo humana y contextual.</strong>
        <span>{activityStory.unit}</span>
      </footer>
    </article>
  );
}

function SessionThreeStoryDocument() {
  return (
    <article className="print-document story-document session-three-document" aria-labelledby="print-student-title">
      <DocumentHeader sessionId="session-3" title={sessionThree.title} />

      <aside className="print-case-intro">
        <strong>{sessionThree.subtitle}</strong>
        <p>{sessionThree.introduction}</p>
      </aside>

      <section className="print-section">
        <div className="print-section-tag">Ficha del caso</div>
        <h2>Personajes</h2>
        <div className="print-cast-grid">
          {sessionThree.characters.map((person) => (
            <article key={person.name}>
              <h3>{person.name}</h3>
              <p>{person.role}</p>
            </article>
          ))}
        </div>
      </section>

      {sessionThree.scenes.map((scene, index) => (
        <section
          className={`print-section story-scene ${index === 1 ? 'print-page-break-before' : ''}`}
          key={scene.title}
        >
          <div className="print-section-tag">Escena {index + 1}</div>
          <h2>{scene.title}</h2>
          {scene.paragraphs.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
        </section>
      ))}

      <aside className="print-open-ending">
        <span>El caso queda abierto</span>
        <strong>Tomás todavía no ha respondido. Su siguiente mensaje puede cambiar la forma en que el grupo participa y termina el mural.</strong>
      </aside>

      <section className="print-section">
        <h2>Preguntas para comenzar</h2>
        <ol className="print-reflection-list compact">
          {sessionThree.openingQuestions.map((question) => (
            <li key={question}><strong>{question}</strong><WritingLines count={3} /></li>
          ))}
        </ol>
      </section>

      <footer className="print-document-footer">
        <strong>Relato del caso · Sesión 3</strong>
        <span>{activityStory.unit}</span>
      </footer>
    </article>
  );
}

function SessionThreeStudentDocument() {
  return (
    <article className="print-document student-document session-three-document" aria-labelledby="print-student-title">
      <DocumentHeader sessionId="session-3" title="Cuaderno de decisiones" />

      <aside className="print-case-intro">
        <strong>Trabaja con el relato “{sessionThree.title}”</strong>
        <p>Puedes responder de forma individual y luego contrastar ideas con una pareja. No busques adivinar una respuesta correcta: usa el caso, las perspectivas y las consecuencias para sostener tus razones.</p>
      </aside>

      <section className="print-section">
        <div className="print-section-tag">Exploración 1</div>
        <h2>Radiografía del problema</h2>
        <p>Vuelve al relato. Separa lo que puede comprobarse de lo que todavía necesita una pregunta.</p>
        <table className="print-worktable">
          <thead><tr><th>Aspecto</th><th>¿Qué dice el relato?</th><th>¿Qué no sabemos o estamos suponiendo?</th></tr></thead>
          <tbody>
            {['El acuerdo sobre la hora', 'El cambio de permisos', 'El aporte de Leo'].map((item) => (
              <tr key={item}><th>{item}</th><td><WritingLines count={2} /></td><td><WritingLines count={2} /></td></tr>
            ))}
          </tbody>
        </table>
        <p><strong>El problema no es solamente cumplir el plazo. También está en juego…</strong></p>
        <WritingLines count={3} />
      </section>

      <section className="print-section">
        <div className="print-section-tag">Exploración 2</div>
        <h2>Cuatro lugares desde donde mirar</h2>
        <p>Escribe una preocupación y una necesidad posible de cada persona. No tienes que estar de acuerdo con ella para comprenderla.</p>
        <table className="print-worktable perspective-table">
          <thead><tr><th>Persona</th><th>¿Qué intenta cuidar?</th><th>¿Qué podría necesitar del grupo?</th></tr></thead>
          <tbody>
            {sessionThree.characters.map((person) => (
              <tr key={person.name}><th>{person.name}<small>{person.role}</small></th><td><WritingLines count={2} /></td><td><WritingLines count={2} /></td></tr>
            ))}
          </tbody>
        </table>
      </section>

      <section className="print-section print-page-break-before">
        <div className="print-section-tag">Laboratorio</div>
        <h2>Alternativas bajo la lupa</h2>
        <p>Estas son posibilidades, no respuestas predeterminadas. Puedes combinarlas o construir otra.</p>
        <div className="print-alternative-grid">
          {sessionThree.alternatives.map((alternative, index) => (
            <article key={alternative.id}>
              <span>{String.fromCharCode(65 + index)}</span>
              <div><h3>{alternative.title}</h3><p>{alternative.action}</p></div>
            </article>
          ))}
        </div>
        <p><strong>Otra alternativa o combinación posible:</strong></p>
        <WritingLines count={3} />
      </section>

      <section className="print-section">
        <h2>Comparo dos posibilidades</h2>
        <p>Elige dos alternativas —puede ser una creada por ti— y examina tanto lo que protegen como lo que arriesgan.</p>
        <table className="print-worktable comparison-table">
          <thead><tr><th></th><th>Alternativa 1: ______</th><th>Alternativa 2: ______</th></tr></thead>
          <tbody>
            {['¿Qué protege o facilita?', '¿Qué riesgo puede crear?', '¿Quién participa en la decisión?', '¿Qué podría mejorarla?'].map((prompt) => (
              <tr key={prompt}><th>{prompt}</th><td><WritingLines count={2} /></td><td><WritingLines count={2} /></td></tr>
            ))}
          </tbody>
        </table>
      </section>

      <section className="print-section">
        <h2>Mapa de consecuencias</h2>
        <p>Trabaja con la alternativa que por ahora te parece más razonable.</p>
        <table className="print-worktable consequence-table">
          <thead><tr><th></th><th>De inmediato</th><th>Más adelante</th></tr></thead>
          <tbody>
            <tr><th>Para el mural y el plazo</th><td><WritingLines count={2} /></td><td><WritingLines count={2} /></td></tr>
            <tr><th>Para las personas y el equipo</th><td><WritingLines count={2} /></td><td><WritingLines count={2} /></td></tr>
          </tbody>
        </table>
      </section>

      <section className="print-section print-page-break-before">
        <div className="print-section-tag">Decisión provisional</div>
        <h2>¿Qué debería escribir Tomás?</h2>
        <p><strong>Propón una acción concreta y un mensaje breve que Tomás podría enviar al grupo.</strong></p>
        <div className="print-message-box">
          <span>Tomás escribe…</span>
          <WritingLines count={5} />
        </div>
        <p><strong>La elegiría porque…</strong></p>
        <WritingLines count={4} />
        <p className="print-sentence-starter">Apoyo para argumentar: “Esta decisión cuida ___, considera la perspectiva de ___ y reconoce el riesgo de ___”.</p>
      </section>

      <section className="print-section new-evidence-card">
        <div className="print-section-tag">Nueva evidencia</div>
        <h2>Un mensaje antes de enviar</h2>
        <blockquote>{sessionThree.newInformation}</blockquote>
        <p><strong>Marca una opción:</strong> □ Mantengo mi decisión &nbsp; □ La amplío &nbsp; □ La cambio</p>
        <p><strong>¿Qué información confirmó o modificó tus razones?</strong></p>
        <WritingLines count={3} />
        <p><strong>Mi decisión revisada es:</strong></p>
        <WritingLines count={4} />
      </section>

      <aside className="print-thinking-support">
        <strong>Pistas para revisar sin buscar una única respuesta</strong>
        <ul>{sessionThree.thinkingSupports.map((support) => <li key={support}>{support}</li>)}</ul>
      </aside>

      <footer className="print-document-footer">
        <strong>Comprender · comparar · anticipar · decidir · revisar</strong>
        <span>{activityStory.unit} · Sesión 3</span>
      </footer>
    </article>
  );
}

function SessionThreeTeacherDocument() {
  const guide = sessionThreeTeacherGuide;

  return (
    <article className="print-document teacher-document session-three-document" aria-labelledby="print-teacher-title">
      <header className="print-document-header">
        <p>{activityStory.unit} · Sesión 3 · Orientaciones para el docente</p>
        <h1 id="print-teacher-title">Acompañar “{sessionThree.title}”</h1>
        <p><strong>Participar también es decidir juntos</strong> · Planeación para una experiencia completamente impresa.</p>
      </header>

      <aside className="print-principle">
        <strong>Criterio central de evaluación</strong>
        <p>{guide.assessmentNote}</p>
      </aside>

      <section className="print-section">
        <h2>Propósito y relación con la unidad</h2>
        <p><strong>Propósito.</strong> {guide.purpose}</p>
        <p><strong>Relación con la unidad.</strong> {guide.unitRelation}</p>
        <p><strong>Competencia relacionada.</strong> {guide.competence}</p>
      </section>

      <section className="print-section print-two-columns">
        <div>
          <h2>Duración y materiales</h2>
          <p><strong>Duración:</strong> {guide.duration}</p>
          <ul>{guide.materials.map((item) => <li key={item}>{item}</li>)}</ul>
        </div>
        <div>
          <h2>Organización del grupo</h2>
          <ul>{guide.groupOrganization.map((item) => <li key={item}>{item}</li>)}</ul>
        </div>
      </section>

      <section className="print-section">
        <h2>Resultados de aprendizaje</h2>
        <ul>{guide.learningOutcomes.map((item) => <li key={item}>{item}</li>)}</ul>
      </section>

      <section className="print-section">
        <h2>El dilema que se acompaña</h2>
        <p>{guide.dilemmaExplanation}</p>
      </section>

      <section className="print-section print-page-break-before">
        <div className="print-section-tag">Ruta sugerida</div>
        <h2>Desarrollo paso a paso</h2>
        <ol>{guide.steps.map((step) => <li key={step}>{step}</li>)}</ol>
      </section>

      <section className="print-section print-two-columns">
        <div>
          <h2>Preguntas de mediación</h2>
          <ul>{guide.mediationQuestions.map((item) => <li key={item}>{item}</li>)}</ul>
        </div>
        <div>
          <h2>Apoyos DUA</h2>
          <ul>{guide.duaSupports.map((item) => <li key={item}>{item}</li>)}</ul>
        </div>
      </section>

      <aside className="print-disagreement-note">
        <strong>Cuando aparezcan opiniones diferentes</strong>
        <p>{guide.disagreementNote}</p>
      </aside>

      <section className="print-section print-page-break-before print-two-columns">
        <div>
          <h2>Posibles dificultades</h2>
          <ul>{guide.possibleDifficulties.map((item) => <li key={item}>{item}</li>)}</ul>
        </div>
        <div>
          <h2>Formas de profundización</h2>
          <ul>{guide.deepening.map((item) => <li key={item}>{item}</li>)}</ul>
        </div>
      </section>

      <section className="print-section print-two-columns">
        <div>
          <h2>Evidencias a observar</h2>
          <ul>{guide.evidence.map((item) => <li key={item}>{item}</li>)}</ul>
        </div>
        <div>
          <h2>Criterios de evaluación</h2>
          <ul>{guide.criteria.map((item) => <li key={item}>{item}</li>)}</ul>
        </div>
      </section>

      <section className="print-section">
        <h2>Retroalimentación sugerida</h2>
        <ul className="print-feedback-list">{guide.feedback.map((item) => <li key={item}>{item}</li>)}</ul>
      </section>

      <section className="print-section">
        <h2>Cierre de la sesión</h2>
        <p>{guide.closing}</p>
      </section>

      <footer className="print-document-footer">
        <strong>Valorar la calidad del razonamiento, no una alternativa predeterminada.</strong>
        <span>{activityStory.unit} · Sesión 3</span>
      </footer>
    </article>
  );
}

export default function PrintableActivity({ variant, sessionId, onBack }: Props) {
  const isThirdSession = sessionId === 'session-3';

  return (
    <section className="print-preview" aria-label={variant === 'story' ? 'Vista imprimible del relato' : variant === 'student' ? 'Vista imprimible de la actividad' : 'Vista imprimible para el docente'}>
      <PrintToolbar onBack={onBack} />
      {variant === 'story' && <SessionThreeStoryDocument />}
      {variant === 'student' && (
        sessionId === 'session-1'
          ? <SessionOneStudentDocument />
          : sessionId === 'session-2' ? <SessionTwoStudentDocument /> : <SessionThreeStudentDocument />
      )}
      {variant === 'teacher' && (
        isThirdSession ? <SessionThreeTeacherDocument /> : <TeacherDocument sessionId={sessionId} />
      )}
    </section>
  );
}
