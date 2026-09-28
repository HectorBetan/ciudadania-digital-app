import { audioSections } from '../data/audioScript';
import {
  getOfflineResourceHref,
  offlineResources,
  offlineSessions,
  type OfflineResource,
  type OfflineResourceType,
  type PrintableSessionId,
} from '../data/offlineResources';
import UiIcon from './UiIcon';

type Props = {
  onBack: () => void;
  onOpenStoryPrint: (sessionId: PrintableSessionId) => void;
  onOpenStudentPrint: (sessionId: PrintableSessionId) => void;
  onOpenTeacherPrint: (sessionId: PrintableSessionId) => void;
};

const typeLabels: Record<OfflineResourceType, string> = {
  audio: 'Audio MP3',
  transcript: 'Texto accesible',
  story: 'Relato imprimible',
  printable: 'Documento imprimible',
  'teacher-guide': 'Guía docente',
};

const typeIcons: Record<OfflineResourceType, 'download' | 'file' | 'headphones' | 'print'> = {
  audio: 'headphones',
  transcript: 'file',
  story: 'file',
  printable: 'print',
  'teacher-guide': 'file',
};

function downloadTranscript(resource: OfflineResource) {
  const content = [
    'ANTES DE DECIDIR: PENSAR TAMBIÉN ES CONVIVIR',
    'Transcripción del audio introductorio · Sesión 1',
    '',
    ...audioSections.flatMap((section) => [section.title.toLocaleUpperCase('es'), section.text, '']),
  ].join('\n');
  const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = resource.downloadName ?? 'transcripcion.txt';
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 0);
}

export default function OfflineResources({ onBack, onOpenStoryPrint, onOpenStudentPrint, onOpenTeacherPrint }: Props) {
  const availableResources = offlineResources.filter((resource) => resource.availability === 'available');
  const availableSessions = offlineSessions.filter((session) => session.availability === 'available');

  const renderAction = (resource: OfflineResource) => {
    if (resource.action === 'download-file') {
      const href = getOfflineResourceHref(resource);
      if (!href) return null;

      return (
        <a className="resource-action" download={resource.downloadName} href={href}>
          <UiIcon name="download" size={19} />
          {resource.buttonLabel}
        </a>
      );
    }

    if (resource.action === 'download-transcript') {
      return (
        <button type="button" className="resource-action" onClick={() => downloadTranscript(resource)}>
          <UiIcon name="download" size={19} />
          {resource.buttonLabel}
        </button>
      );
    }

    if (resource.action === 'open-story-print') {
      return (
        <button type="button" className="resource-action" onClick={() => onOpenStoryPrint(resource.sessionId)}>
          <UiIcon name="file" size={19} />
          {resource.buttonLabel}
        </button>
      );
    }

    if (resource.action === 'open-student-print') {
      return (
        <button type="button" className="resource-action" onClick={() => onOpenStudentPrint(resource.sessionId)}>
          <UiIcon name="print" size={19} />
          {resource.buttonLabel}
        </button>
      );
    }

    if (resource.action === 'open-teacher-print') {
      return (
        <button type="button" className="resource-action" onClick={() => onOpenTeacherPrint(resource.sessionId)}>
          <UiIcon name="file" size={19} />
          {resource.buttonLabel}
        </button>
      );
    }

    return null;
  };

  return (
    <section className="offline-library" aria-labelledby="offline-title">
      <div className="offline-hero">
        <div className="offline-hero-icon" aria-hidden="true"><UiIcon name="offline" size={34} /></div>
        <div>
          <div className="eyebrow">Otra forma de acceder al aprendizaje</div>
          <h1 id="offline-title">Recursos para trabajar sin conexión</h1>
          <p>Puedes descargar estos materiales antes de la clase para trabajar aunque no haya conexión a Internet.</p>
          <p>Las sesiones 1 y 2 dividen la historia de la experiencia interactiva. La sesión 3 propone un caso nuevo e independiente para trabajar completamente en papel.</p>
          <p className="offline-note">Escuchar, leer o trabajar en papel son formas igualmente valiosas de participar.</p>
        </div>
      </div>

      <div className="offline-toolbar">
        <button type="button" className="secondary" onClick={onBack}>
          <UiIcon name="back" size={19} /> Volver a la experiencia
        </button>
        <span>Los archivos se guardan en el dispositivo que estés usando.</span>
      </div>

      <div className="session-overview" aria-label="Sesiones de la unidad">
        {offlineSessions.map((session) => {
          const isAvailable = session.availability === 'available';
          return (
            <article className={isAvailable ? 'session-card available' : 'session-card planned'} key={session.id}>
              <div className="session-number" aria-hidden="true">{session.number}</div>
              <div>
                <span className="session-status">{isAvailable ? 'Materiales disponibles' : 'Materiales por incorporar'}</span>
                <h2>Sesión {session.number}: {session.title}</h2>
                <p><strong>Dilema:</strong> “{session.dilemma}”</p>
                <p>{session.description}</p>
              </div>
            </article>
          );
        })}
      </div>

      {availableSessions.map((session) => {
        const sessionResources = availableResources.filter((resource) => resource.sessionId === session.id);

        return (
          <section className="offline-package" aria-labelledby={`package-title-${session.id}`} key={session.id}>
            <div className="package-heading">
              <div>
                <div className="eyebrow">Sesión {session.number} · {session.number === 1 ? 'Primera parte' : session.number === 2 ? 'Segunda parte' : 'Nuevo caso impreso'}</div>
                <h2 id={`package-title-${session.id}`}>{session.title}</h2>
                <p>{session.description}</p>
              </div>
              <div className="package-count"><strong>{sessionResources.length}</strong><span>recursos disponibles</span></div>
            </div>

            <div className="resource-grid">
              {sessionResources.map((resource) => (
                <article className={`resource-card resource-${resource.type}`} key={resource.id}>
                  <div className="resource-icon" aria-hidden="true"><UiIcon name={typeIcons[resource.type]} size={25} /></div>
                  <div className="resource-copy">
                    <span className="resource-type">{typeLabels[resource.type]}</span>
                    <h3>{resource.title}</h3>
                    <p>{resource.description}</p>
                    <div className="resource-meta">
                      <span>{resource.audience}</span>
                      {resource.fileSize && <span>{resource.fileSize}</span>}
                    </div>
                  </div>
                  {renderAction(resource)}
                </article>
              ))}
            </div>
          </section>
        );
      })}

      <div className="future-bundle-note complete-library-note">
        <UiIcon name="info" size={22} />
        <p>
          <strong>Las tres sesiones están disponibles.</strong> La sesión 3 no usa los audios ni continúa la historia anterior; incluye su propio relato, actividad estudiantil y orientación docente.
        </p>
      </div>
    </section>
  );
}
