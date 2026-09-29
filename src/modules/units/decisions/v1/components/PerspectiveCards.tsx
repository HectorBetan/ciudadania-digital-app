import { useState } from 'react';
import { storyImages } from '../data/images';
import { perspectives } from '../data/story';
import StoryFigure from './StoryFigure';
import UiIcon from './UiIcon';

type Props = {
  viewed: string[];
  onView: (id: string) => void;
};

export default function PerspectiveCards({ viewed, onView }: Props) {
  const [openId, setOpenId] = useState('');
  const featured = ['andres', 'samuel', 'group']
    .map((id) => perspectives.find((perspective) => perspective.id === id))
    .filter((perspective): perspective is NonNullable<typeof perspective> => Boolean(perspective));
  const teacher = perspectives.find((perspective) => perspective.id === 'teacher');

  const togglePerspective = (id: string) => {
    if (!viewed.includes(id)) onView(id);
    setOpenId((current) => (current === id ? '' : id));
  };

  return (
    <div className="perspective-explorer">
      <div className="perspectives" aria-label="Perspectivas de los personajes">
        {featured.map((perspective) => {
          const isOpen = openId === perspective.id;
          const isViewed = viewed.includes(perspective.id);
          const image = perspective.imageId ? storyImages[perspective.imageId] : undefined;

          return (
            <article className={`perspective-card${isOpen ? ' open' : ''}`} key={perspective.id}>
              {image && <StoryFigure image={image} variant="card" />}
              <div className="perspective-copy">
                <div className="perspective-title-row">
                  <div>
                    <h4>{perspective.name}</h4>
                    <span>{perspective.role}</span>
                  </div>
                  {isViewed && <span className="visited-mark"><UiIcon name="check" size={16} /> Ya la exploraste</span>}
                </div>
                {isOpen ? (
                  <div className="perspective-reveal" id={`perspective-${perspective.id}`}>
                    <p>{perspective.text}</p>
                    <p className="reflection-question">{perspective.question}</p>
                  </div>
                ) : (
                  <p className="perspective-invite">Conoce cómo vive esta situación y qué información puede aportar.</p>
                )}
              </div>
              <button
                type="button"
                className="secondary perspective-button"
                onClick={() => togglePerspective(perspective.id)}
                aria-expanded={isOpen}
                aria-controls={`perspective-${perspective.id}`}
              >
                <UiIcon name="eye" size={19} />
                {isOpen ? 'Cerrar perspectiva' : `Escuchar a ${perspective.name}`}
              </button>
            </article>
          );
        })}
      </div>

      {teacher && (
        <aside className="adult-perspective">
          <div>
            <span className="section-label">Otra mirada disponible</span>
            <h4>{teacher.name}</h4>
            <p>{openId === teacher.id ? teacher.text : 'También puedes explorar cuándo buscar apoyo de una persona adulta.'}</p>
            {openId === teacher.id && <p className="reflection-question">{teacher.question}</p>}
          </div>
          <button
            type="button"
            className="text-button"
            onClick={() => togglePerspective(teacher.id)}
            aria-expanded={openId === teacher.id}
          >
            {openId === teacher.id ? 'Cerrar esta mirada' : 'Explorar esta mirada'}
          </button>
        </aside>
      )}
    </div>
  );
}
