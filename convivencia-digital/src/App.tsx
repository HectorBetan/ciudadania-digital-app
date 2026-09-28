import { FormEvent, useEffect, useMemo, useRef, useState } from 'react';
import AccessibilityBar from './components/AccessibilityBar';
import AudioGuide from './components/AudioGuide';
import ChatTranscript from './components/ChatTranscript';
import DecisionPanel from './components/DecisionPanel';
import OfflineResources from './components/OfflineResources';
import PerspectiveCards from './components/PerspectiveCards';
import PrintableActivity from './components/PrintableActivity';
import ProgressTracker from './components/ProgressTracker';
import StoryFigure from './components/StoryFigure';
import TeacherSummary from './components/TeacherSummary';
import UiIcon from './components/UiIcon';
import type { AudioVoice } from './data/audioScript';
import { storyImages } from './data/images';
import type { PrintableSessionId } from './data/offlineResources';
import { activityStory, DecisionStageId, routeSteps, Screen, SupportLevel } from './data/story';
import {
  addUniqueItem,
  getBriefResponseFlags,
  getDecisionOption,
  getDecisionTrail,
  getRouteIndex,
  getSupportLevel,
  initialProgress,
  initialReflection,
  ProgressState,
  ReflectionResponses,
  storageKey,
  toggleItem,
  validateReflection,
} from './lib/narrative';
import { submitResponse } from './lib/submit';

type AppView = 'experience' | 'offline' | 'print-story' | 'print-student' | 'print-teacher';

const decisionFieldByStage: Record<DecisionStageId, 'firstDecision' | 'secondDecision' | 'reviewDecision'> = {
  initial: 'firstDecision',
  second: 'secondDecision',
  review: 'reviewDecision',
};

const supportKeyByStage: Record<DecisionStageId, string> = {
  initial: 'apoyo-decision-inicial',
  second: 'apoyo-segunda-decision',
  review: 'apoyo-revision',
};

const reflectionSupportQuestions: Record<SupportLevel, string[]> = {
  steady: [
    '¿Cuál era el problema, más allá del meme?',
    '¿Qué perspectiva cambió o confirmó tu mirada?',
    '¿Qué consecuencia fue importante para tu decisión final?',
  ],
  guided: [
    'Usa esta estructura: “Decidiría..., porque..., y cuidaría...”',
    'Menciona al menos una persona afectada y una consecuencia.',
    'Explica si mantuviste o cambiaste tu postura después del mensaje privado.',
  ],
  challenge: [
    'Incluye una tensión de la historia, por ejemplo privacidad y cuidado.',
    'Agrega una consecuencia que no se vea inmediatamente.',
    'Explica cómo revisarías tu decisión si apareciera otra información.',
  ],
};

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

function isScreen(value: unknown): value is Screen {
  return typeof value === 'string' && routeSteps.some((step) => step.id === value);
}

function asString(value: unknown): string {
  return typeof value === 'string' ? value : '';
}

function asStringArray(value: unknown): string[] {
  return Array.isArray(value) ? value.filter((item): item is string => typeof item === 'string') : [];
}

function asAudioVoice(value: unknown): AudioVoice | '' {
  return value === 'femenina' || value === 'masculina' ? value : '';
}

function loadProgress(): ProgressState {
  if (typeof window === 'undefined') return initialProgress;

  const raw = window.localStorage.getItem(storageKey);
  if (!raw) return initialProgress;

  try {
    const parsed: unknown = JSON.parse(raw);
    if (!isRecord(parsed)) return initialProgress;

    const reflectionRecord = isRecord(parsed.reflection) ? parsed.reflection : {};
    const screen = isScreen(parsed.screen) ? parsed.screen : initialProgress.screen;
    const highestStep = typeof parsed.highestStep === 'number' ? parsed.highestStep : getRouteIndex(screen);
    const fontScale = typeof parsed.fontScale === 'number' ? parsed.fontScale : initialProgress.fontScale;

    return {
      ...initialProgress,
      screen,
      highestStep: Math.max(0, Math.min(highestStep, activityStory.studentRoute.length - 1)),
      fontScale: Math.max(0.95, Math.min(fontScale, 1.4)),
      highContrast: typeof parsed.highContrast === 'boolean' ? parsed.highContrast : initialProgress.highContrast,
      audioIdea: asString(parsed.audioIdea),
      audioVoice: asAudioVoice(parsed.audioVoice),
      firstDecision: asString(parsed.firstDecision),
      secondDecision: asString(parsed.secondDecision),
      reviewDecision: asString(parsed.reviewDecision),
      changedViewAfterNewInfo: asString(parsed.changedViewAfterNewInfo),
      supportRequests: asStringArray(parsed.supportRequests),
      perspectivesViewed: asStringArray(parsed.perspectivesViewed),
      reflection: {
        ...initialReflection,
        studentCode: asString(reflectionRecord.studentCode),
        mainProblem: asString(reflectionRecord.mainProblem),
        affectedPeople: asStringArray(reflectionRecord.affectedPeople),
        keyConsequence: asString(reflectionRecord.keyConsequence),
        finalDecision: asString(reflectionRecord.finalDecision),
        justification: asString(reflectionRecord.justification),
        changedDecision: asString(reflectionRecord.changedDecision),
        changeReason: asString(reflectionRecord.changeReason),
      },
    };
  } catch (error) {
    console.error(error);
    return initialProgress;
  }
}

export default function App() {
  const [progress, setProgress] = useState<ProgressState>(() => loadProgress());
  const [submitMessage, setSubmitMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [appView, setAppView] = useState<AppView>('experience');
  const [printSessionId, setPrintSessionId] = useState<PrintableSessionId>('session-1');
  const mainRef = useRef<HTMLElement | null>(null);
  const previousLocation = useRef(`${appView}:${progress.screen}`);

  const first = useMemo(() => getDecisionOption('initial', progress.firstDecision), [progress.firstDecision]);
  const second = useMemo(() => getDecisionOption('second', progress.secondDecision), [progress.secondDecision]);
  const review = useMemo(() => getDecisionOption('review', progress.reviewDecision), [progress.reviewDecision]);
  const trail = useMemo(() => getDecisionTrail(progress), [progress]);
  const briefFlags = useMemo(() => getBriefResponseFlags(progress), [progress]);
  const reflectionSupportLevel = getSupportLevel(progress, progress.reflection.justification);
  const isTeacherView = progress.screen === 'teacher';

  useEffect(() => {
    try {
      window.localStorage.setItem(storageKey, JSON.stringify(progress));
    } catch (error) {
      console.warn('No se pudo guardar el progreso localmente.', error);
    }
  }, [progress]);

  useEffect(() => {
    const location = `${appView}:${progress.screen}`;
    if (previousLocation.current === location) return;
    previousLocation.current = location;
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    window.scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' });
    mainRef.current?.focus({ preventScroll: true });
  }, [appView, progress.screen]);

  const goTo = (screen: Screen, options: { clearMessage?: boolean } = { clearMessage: true }) => {
    setProgress((current) => ({
      ...current,
      screen,
      highestStep: screen === 'teacher' ? current.highestStep : Math.max(current.highestStep, getRouteIndex(screen)),
    }));
    if (options.clearMessage ?? true) setSubmitMessage('');
  };

  const updateProgress = (patch: Partial<ProgressState>) => {
    setProgress((current) => ({ ...current, ...patch }));
  };

  const updateReflection = <Key extends keyof ReflectionResponses>(key: Key, value: ReflectionResponses[Key]) => {
    setProgress((current) => ({
      ...current,
      reflection: {
        ...current.reflection,
        [key]: value,
      },
    }));
  };

  const selectDecision = (stageId: DecisionStageId, optionId: string) => {
    const field = decisionFieldByStage[stageId];
    setProgress((current) => ({ ...current, [field]: optionId }));
  };

  const requestSupport = (key: string) => {
    setProgress((current) => ({
      ...current,
      supportRequests: addUniqueItem(current.supportRequests, key),
    }));
  };

  const viewPerspective = (id: string) => {
    setProgress((current) => ({
      ...current,
      perspectivesViewed: addUniqueItem(current.perspectivesViewed, id),
    }));
  };

  const toggleAffectedPerson = (person: string) => {
    updateReflection('affectedPeople', toggleItem(progress.reflection.affectedPeople, person));
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const validationErrors = validateReflection(progress);

    if (validationErrors.length > 0) {
      requestSupport('apoyo-reflexion-final');
      setSubmitMessage(validationErrors.join(' '));
      return;
    }

    setSubmitting(true);
    const result = await submitResponse({
      studentCode: progress.reflection.studentCode.trim(),
      audioIdea: progress.audioIdea.trim(),
      audioVoice: progress.audioVoice,
      firstDecision: progress.firstDecision,
      usedHint: progress.supportRequests.length > 0,
      supportRequests: progress.supportRequests,
      adaptiveLevel: reflectionSupportLevel,
      perspectivesViewed: progress.perspectivesViewed,
      changedViewAfterNewInfo: progress.changedViewAfterNewInfo,
      secondDecision: progress.secondDecision,
      reviewDecision: progress.reviewDecision,
      mainProblem: progress.reflection.mainProblem.trim(),
      affectedPeople: progress.reflection.affectedPeople,
      keyConsequence: progress.reflection.keyConsequence.trim(),
      finalDecision: progress.reflection.finalDecision.trim(),
      justification: progress.reflection.justification.trim(),
      changedDecision: progress.reflection.changedDecision,
      changeReason: progress.reflection.changeReason.trim(),
      briefResponseFlags: briefFlags,
      submittedAt: new Date().toISOString(),
    });
    setSubmitting(false);
    setSubmitMessage(result.message);
    if (result.ok) goTo('done', { clearMessage: false });
  };

  const reset = () => {
    try {
      window.localStorage.removeItem(storageKey);
    } catch (error) {
      console.warn('No se pudo limpiar el progreso local.', error);
    }
    setProgress(initialProgress);
    setSubmitMessage('');
  };

  const renderDecision = (stageId: DecisionStageId, selectedId: string, nextScreen: Screen, continueLabel: string) => {
    const stage = activityStory.stages[stageId];
    const supportKey = supportKeyByStage[stageId];

    return (
      <DecisionPanel
        stage={stage}
        selectedId={selectedId}
        supportLevel={getSupportLevel(progress)}
        supportRequested={progress.supportRequests.includes(supportKey)}
        onSupportRequest={() => requestSupport(supportKey)}
        onSelect={(id) => selectDecision(stageId, id)}
        onContinue={() => goTo(nextScreen)}
        continueLabel={continueLabel}
      >
        {stageId === 'initial' && (
          <>
            <StoryFigure
              image={storyImages.conflict}
              caption="La situación empieza cuando la broma circula en una conversación digital."
              variant="scene"
            />
            <ChatTranscript messages={activityStory.initialChat} />
            <div className="scene-pair">
              <StoryFigure
                image={storyImages.andresAppearsToLaugh}
                caption="Andrés parece reír, pero Samuel todavía no sabe cómo se siente."
                variant="inline"
              />
              <StoryFigure
                image={storyImages.samuelThinking}
                caption="Samuel observa la conversación antes de decidir qué hacer."
                variant="inline"
              />
            </div>
          </>
        )}
        {stageId !== 'initial' && (
          <div className="route-recap" aria-label="Información que puedes volver a leer">
            <div className="section-label">Para volver a mirar</div>
            {first && (
              <p>
                Primera decisión: <strong>{first.shortLabel}</strong>. {first.consequence}
              </p>
            )}
            <p>
              Mensaje privado de Andrés: <strong>{activityStory.privateMessage.text}</strong>
            </p>
            {second && stageId === 'review' && (
              <p>
                Segunda decisión: <strong>{second.shortLabel}</strong>. {second.consequence}
              </p>
            )}
            {stageId === 'review' && (
              <StoryFigure
                image={storyImages.alternatives}
                caption="Antes de cerrar su plan, Samuel vuelve a pensar en alternativas y consecuencias."
                variant="inline"
              />
            )}
          </div>
        )}
      </DecisionPanel>
    );
  };

  return (
    <div
      className={[
        'app',
        progress.highContrast ? 'high-contrast' : '',
        appView === 'print-story' || appView === 'print-student' || appView === 'print-teacher' ? 'print-view' : '',
      ].filter(Boolean).join(' ')}
      style={{ fontSize: `${progress.fontScale}rem` }}
    >
      <a className="skip-link" href="#main-content">Saltar al contenido principal</a>
      <header className="topbar">
        <div className="brand-lockup">
          <span className="brand-mark" aria-hidden="true">?</span>
          <div>
            <strong>{activityStory.unit}</strong>
            <span>{activityStory.activity} · Ética y Valores</span>
          </div>
        </div>
        <AccessibilityBar
          fontScale={progress.fontScale}
          highContrast={progress.highContrast}
          onFontScale={(fontScale) => updateProgress({ fontScale })}
          onContrast={() => updateProgress({ highContrast: !progress.highContrast })}
        />
      </header>

      {!isTeacherView && appView === 'experience' && (
        <ProgressTracker current={progress.screen} highestStep={progress.highestStep} onNavigate={goTo} />
      )}

      <main className="content" id="main-content" ref={mainRef} tabIndex={-1}>
        {appView === 'offline' && (
          <OfflineResources
            onBack={() => setAppView('experience')}
            onOpenStoryPrint={(sessionId) => {
              setPrintSessionId(sessionId);
              setAppView('print-story');
            }}
            onOpenStudentPrint={(sessionId) => {
              setPrintSessionId(sessionId);
              setAppView('print-student');
            }}
            onOpenTeacherPrint={(sessionId) => {
              setPrintSessionId(sessionId);
              setAppView('print-teacher');
            }}
          />
        )}

        {appView === 'print-story' && <PrintableActivity variant="story" sessionId={printSessionId} onBack={() => setAppView('offline')} />}
        {appView === 'print-student' && <PrintableActivity variant="student" sessionId={printSessionId} onBack={() => setAppView('offline')} />}
        {appView === 'print-teacher' && <PrintableActivity variant="teacher" sessionId={printSessionId} onBack={() => setAppView('offline')} />}

        {appView === 'experience' && (<>
        {progress.screen === 'home' && (
          <section className="home-layout" aria-labelledby="home-title">
            <div className="hero-copy">
              <div className="eyebrow">Una historia interactiva para grado 5.º</div>
              <h1 id="home-title">{activityStory.title}</h1>
              <p className="hero-subtitle">{activityStory.subtitle}</p>
              <p>{activityStory.home.intro}</p>
              <div className="route-preview" aria-label="Así será el recorrido">
                {['Escucha', 'Piensa', 'Decide', 'Reflexiona'].map((step, index) => (
                  <span key={step}><b aria-hidden="true">{index + 1}</b>{step}</span>
                ))}
              </div>
              <p className="hero-reminder">Puedes escuchar, leer, pedir una pista y revisar tus decisiones. Aquí no hay puntos ni una única respuesta esperada.</p>
              <div className="hero-actions">
                <button type="button" className="primary hero-button" onClick={() => goTo('audio')}>
                  Comenzar la experiencia <UiIcon name="arrow" size={20} />
                </button>
                <span>Tu avance se guarda en este dispositivo.</span>
              </div>
              <button type="button" className="offline-entry" onClick={() => setAppView('offline')}>
                <UiIcon name="offline" size={21} />
                <span><strong>Recursos para trabajar sin conexión</strong><small>Audios, transcripción y actividad imprimible</small></span>
                <UiIcon name="arrow" size={18} />
              </button>
            </div>
            <StoryFigure
              image={storyImages.cover}
              caption="Una historia para practicar cómo escuchar, pensar y decidir en espacios digitales."
              variant="hero"
            />
            <div className="privacy-note home-privacy">
              <strong>Cuida tus datos</strong>
              <p>Al final usa un código o seudónimo; no escribas nombres completos ni datos personales.</p>
            </div>
          </section>
        )}

        {progress.screen === 'audio' && (
          <>
            <AudioGuide
              audioIdea={progress.audioIdea}
              audioVoice={progress.audioVoice}
              onIdeaChange={(audioIdea) => updateProgress({ audioIdea })}
              onVoiceChange={(audioVoice) => updateProgress({ audioVoice })}
            />
            <div className="navigation">
              <button type="button" className="secondary" onClick={() => goTo('home')}>
                Volver al inicio
              </button>
              <button type="button" className="primary" disabled={!progress.audioIdea.trim()} onClick={() => goTo('story1')}>
                Entrar a la historia <UiIcon name="arrow" size={19} />
              </button>
            </div>
            {!progress.audioIdea.trim() && <p className="navigation-hint">Escribe primero la idea que quieres llevar contigo.</p>}
          </>
        )}

        {progress.screen === 'story1' &&
          renderDecision('initial', progress.firstDecision, 'reveal', 'Continuar con nueva información')}

        {progress.screen === 'reveal' && (
          <section className="stage-layout reveal-layout" aria-labelledby="reveal-title">
            <div className="stage-main reveal-main">
              <div className="reveal-heading">
                <span className="turning-point">Momento clave</span>
                <div className="eyebrow">Nueva información</div>
                <h2 id="reveal-title">Lo que parecía una risa no contaba toda la historia</h2>
                <p>
                  Samuel recibe una información que no estaba visible en el chat. Ahora puede revisar lo que pensaba sin juzgarse por su primera impresión.
                </p>
              </div>

              <StoryFigure
                image={storyImages.privateMessage}
                caption="La nueva información llega en una conversación privada entre Andrés y Samuel."
                variant="scene"
              />

              <ChatTranscript messages={[activityStory.privateMessage]} title="Mensaje privado" />

              <fieldset className="choice-fieldset view-change-fieldset">
                <legend>¿La nueva información cambia la manera como ves la situación?</legend>
                <div className="choice-grid three">
                  {['Sí', 'Un poco', 'No'].map((item) => (
                    <label className={progress.changedViewAfterNewInfo === item ? 'choice-chip selected' : 'choice-chip'} key={item}>
                      <input
                        type="radio"
                        name="changedView"
                        value={item}
                        checked={progress.changedViewAfterNewInfo === item}
                        onChange={(event) => updateProgress({ changedViewAfterNewInfo: event.target.value })}
                      />
                      <span>{item}</span>
                    </label>
                  ))}
                </div>
              </fieldset>

              <div className="perspective-section-heading">
                <div className="eyebrow">Explora antes de decidir</div>
                <h3>Tres miradas, una misma situación</h3>
                <p>Puedes abrirlas en el orden que quieras. No contienen una respuesta: aportan información para pensar.</p>
              </div>
              <PerspectiveCards viewed={progress.perspectivesViewed} onView={viewPerspective} />

              <div className="navigation">
                <button type="button" className="secondary" onClick={() => goTo('story1')}>
                  Volver a la primera decisión
                </button>
                <button
                  type="button"
                  className="primary"
                  disabled={!progress.changedViewAfterNewInfo}
                  onClick={() => goTo('story2')}
                >
                  Tomar una segunda decisión <UiIcon name="arrow" size={19} />
                </button>
              </div>
            </div>

            <aside className="support-panel steady reveal-support">
              <div className="support-icon" aria-hidden="true"><UiIcon name="lightbulb" /></div>
              <div className="support-kicker">Haz una pausa</div>
              <h3>Vuelve a tu idea del audio</h3>
              {progress.audioIdea && <blockquote>“{progress.audioIdea}”</blockquote>}
              <ul>
                <li>¿Qué información cambió tu manera de ver la situación?</li>
                <li>¿Quiénes están involucrados ahora?</li>
                <li>¿Qué opciones aparecen cuando escuchas otra perspectiva?</li>
              </ul>
            </aside>
          </section>
        )}

        {progress.screen === 'story2' &&
          renderDecision('second', progress.secondDecision, 'review', 'Revisar mi plan antes de cerrar')}

        {progress.screen === 'review' &&
          renderDecision('review', progress.reviewDecision, 'reflection', 'Ir a mi ruta de decisión')}

        {progress.screen === 'reflection' && (
          <section className="stage-layout reflection-layout" aria-labelledby="reflection-title">
            <div className="stage-main">
              <div className="eyebrow">Evidencia individual</div>
              <h2 id="reflection-title">Mi ruta de decisión</h2>
              <p>
                Haz una pausa y reconstruye cómo pensaste. No buscamos una frase perfecta: queremos conocer tus razones.
              </p>

              <div className="route-summary" aria-label="Resumen de decisiones tomadas">
                {trail.map((option, index) => (
                  <span key={option.id}><b>{index + 1}</b>{option.shortLabel}</span>
                ))}
              </div>

              <form className="reflection-form" onSubmit={handleSubmit}>
                <section className="reflection-block" aria-labelledby="reflection-understand">
                  <div className="reflection-block-heading">
                    <span>1</span>
                    <div><h3 id="reflection-understand">Comprendo el problema</h3><p>Recupera lo esencial de la historia con tus propias palabras.</p></div>
                  </div>
                <label className="field">
                  <span>Código o seudónimo del estudiante *</span>
                  <input
                    name="studentCode"
                    maxLength={30}
                    required
                    placeholder="Ej. 5A-01"
                    value={progress.reflection.studentCode}
                    onChange={(event) => updateReflection('studentCode', event.target.value)}
                  />
                </label>

                <label className="field">
                  <span>Una idea del audio que usaste o quieres recordar *</span>
                  <textarea
                    value={progress.audioIdea}
                    onChange={(event) => updateProgress({ audioIdea: event.target.value })}
                    required
                    rows={3}
                    maxLength={350}
                  />
                </label>

                <label className="field">
                  <span>¿Cuál consideras que era el problema principal? *</span>
                  <small>Puedes comenzar con: “El problema no era solo el meme, sino…”</small>
                  <textarea
                    name="mainProblem"
                    required
                    rows={3}
                    maxLength={650}
                    value={progress.reflection.mainProblem}
                    onChange={(event) => updateReflection('mainProblem', event.target.value)}
                  />
                </label>
                </section>

                <section className="reflection-block" aria-labelledby="reflection-people">
                  <div className="reflection-block-heading">
                    <span>2</span>
                    <div><h3 id="reflection-people">Pienso en las personas</h3><p>Puedes elegir varias opciones.</p></div>
                  </div>
                <fieldset className="choice-fieldset">
                  <legend>¿Quiénes podían verse afectados? *</legend>
                  <div className="choice-grid people-grid">
                    {activityStory.affectedPeopleOptions.map((person) => (
                      <label className={progress.reflection.affectedPeople.includes(person) ? 'choice-chip selected' : 'choice-chip'} key={person}>
                        <input
                          type="checkbox"
                          name="affectedPeople"
                          value={person}
                          checked={progress.reflection.affectedPeople.includes(person)}
                          onChange={() => toggleAffectedPerson(person)}
                        />
                        <span>{person}</span>
                      </label>
                    ))}
                  </div>
                </fieldset>
                </section>

                <section className="reflection-block" aria-labelledby="reflection-consequences">
                  <div className="reflection-block-heading">
                    <span>3</span>
                    <div><h3 id="reflection-consequences">Analizo consecuencias</h3><p>Elige el efecto que más influyó en tu manera de pensar.</p></div>
                  </div>
                <label className="field">
                  <span>¿Qué consecuencia fue la que más te hizo pensar? *</span>
                  <textarea
                    name="keyConsequence"
                    required
                    rows={3}
                    maxLength={650}
                    value={progress.reflection.keyConsequence}
                    onChange={(event) => updateReflection('keyConsequence', event.target.value)}
                  />
                </label>
                </section>

                <section className="reflection-block" aria-labelledby="reflection-decide">
                  <div className="reflection-block-heading">
                    <span>4</span>
                    <div><h3 id="reflection-decide">Tomo una decisión y doy razones</h3><p>Explica qué harías ahora que conoces más información.</p></div>
                  </div>
                <label className="field">
                  <span>Después de conocer las perspectivas, ¿qué decisión tomarías? *</span>
                  <small>Puedes comenzar con: “Yo tomaría esta decisión porque…”</small>
                  <textarea
                    name="finalDecision"
                    required
                    rows={3}
                    maxLength={650}
                    value={progress.reflection.finalDecision}
                    onChange={(event) => updateReflection('finalDecision', event.target.value)}
                  />
                </label>

                <label className="field">
                  <span>¿Qué razones apoyan tu decisión? *</span>
                  <textarea
                    name="justification"
                    required
                    rows={4}
                    maxLength={950}
                    value={progress.reflection.justification}
                    onChange={(event) => updateReflection('justification', event.target.value)}
                  />
                </label>

                {briefFlags.length > 0 && (
                  <div className="callout" role="status">
                    <strong>Tu respuesta puede crecer un poco más.</strong>
                    <p>
                      Revisa: {briefFlags.join(', ')}. Puedes agregar una persona afectada, una consecuencia o una razón.
                    </p>
                  </div>
                )}
                </section>

                <section className="reflection-block" aria-labelledby="reflection-review">
                  <div className="reflection-block-heading">
                    <span>5</span>
                    <div><h3 id="reflection-review">Reviso mi recorrido</h3><p>Cambiar o mantener una postura puede tener buenas razones.</p></div>
                  </div>
                <fieldset className="choice-fieldset">
                  <legend>¿Cambiaste alguna decisión durante la historia? *</legend>
                  <div className="choice-grid three">
                    {['Sí', 'No', 'Parcialmente'].map((value) => (
                      <label className={progress.reflection.changedDecision === value ? 'choice-chip selected' : 'choice-chip'} key={value}>
                        <input
                          type="radio"
                          name="changedDecision"
                          value={value}
                          required
                          checked={progress.reflection.changedDecision === value}
                          onChange={(event) => updateReflection('changedDecision', event.target.value)}
                        />
                        <span>{value}</span>
                      </label>
                    ))}
                  </div>
                </fieldset>

                <label className="field">
                  <span>¿Qué hizo que mantuvieras o cambiaras tu decisión? *</span>
                  <textarea
                    name="changeReason"
                    required
                    rows={3}
                    maxLength={750}
                    value={progress.reflection.changeReason}
                    onChange={(event) => updateReflection('changeReason', event.target.value)}
                  />
                </label>
                </section>

                <div className="privacy-note">
                  <strong>Nota de privacidad</strong>
                  <p>
                    Estas respuestas son para conversar y aprender en clase. Evita escribir datos personales o nombres
                    completos.
                  </p>
                </div>
                {submitMessage && <p className="status" role="status">{submitMessage}</p>}
                <div className="navigation">
                  <button type="button" className="secondary" onClick={() => goTo('review')}>
                    Volver a revisar
                  </button>
                <button className="primary" type="submit" disabled={submitting}>
                    {submitting ? 'Guardando recorrido…' : 'Finalizar mi recorrido'}
                  </button>
                </div>
              </form>
            </div>

            <aside>
              <div className="support-panel guided">
                <div className="support-kicker">Tu recorrido reúne</div>
                <h3>Cinco formas de pensar</h3>
                <ul>
                  {activityStory.reflectionDimensions.map((dimension) => (
                    <li key={dimension}>{dimension}</li>
                  ))}
                </ul>
              </div>
              <div className="support-panel">
                <div className="support-kicker">
                  {reflectionSupportLevel === 'challenge' ? 'Profundización' : 'Apoyo para escribir'}
                </div>
                <h3>Preguntas para tu reflexión</h3>
                <ul>
                  {reflectionSupportQuestions[reflectionSupportLevel].map((question) => (
                    <li key={question}>{question}</li>
                  ))}
                </ul>
                <button
                  type="button"
                  className="secondary compact"
                  onClick={() => requestSupport('apoyo-reflexion-final')}
                >
                  Registrar que usé este apoyo
                </button>
              </div>
            </aside>
          </section>
        )}

        {progress.screen === 'teacher' && (
          <>
            <TeacherSummary />
            <div className="navigation">
              <button type="button" className="secondary" onClick={() => goTo('home')}>
                Volver a la actividad
              </button>
            </div>
          </>
        )}

        {progress.screen === 'done' && (
          <section className="completion" aria-labelledby="done-title">
            <div className="completion-copy">
              <div className="completion-mark" aria-hidden="true"><UiIcon name="check" size={32} /></div>
              <div className="eyebrow">Recorrido completado</div>
              <h2 id="done-title">Terminaste la historia. Tus razones también cuentan.</h2>
              <p>
                Decidir en espacios digitales puede significar pausar, preguntar, escuchar, pedir apoyo o revisar una idea. Cada paso de tu ruta te ayudó a mirar mejor la situación.
              </p>
            </div>
            <StoryFigure
              image={storyImages.closing}
              caption="Escuchar otras miradas puede ayudar a decidir con más cuidado."
              variant="closing"
            />
            <div className="final-route" aria-label="Resumen de tu recorrido">
              <div><span>1</span><small>Primera decisión</small><strong>{first?.shortLabel ?? 'Decisión inicial'}</strong></div>
              <div><span>2</span><small>Nueva información</small><strong>Mensaje de Andrés</strong></div>
              <div><span>3</span><small>Perspectivas</small><strong>{progress.perspectivesViewed.length ? `${progress.perspectivesViewed.length} consultada${progress.perspectivesViewed.length === 1 ? '' : 's'}` : 'Recorrido personal'}</strong></div>
              <div><span>4</span><small>Decisión final</small><strong>{second?.shortLabel ?? review?.shortLabel ?? 'Decisión revisada'}</strong></div>
            </div>
            <p className="closing-message"><strong>Escuchar · pensar · considerar consecuencias · dar razones</strong></p>
            {submitMessage && <p className="status" role="status">{submitMessage}</p>}
            <button type="button" className="secondary" onClick={reset}>
              Reiniciar experiencia
            </button>
          </section>
        )}
        </>)}
      </main>

      <footer className="footer">
        <span>
          {activityStory.unit} · {activityStory.activity}
        </span>
        <div className="footer-actions">
          <button type="button" className="text-button" onClick={() => setAppView('offline')}>
            Recursos sin conexión
          </button>
          <button type="button" className="text-button" onClick={() => { setAppView('experience'); goTo('teacher'); }}>
            Resumen docente local
          </button>
        </div>
      </footer>
    </div>
  );
}
