import { describe, expect, it } from 'vitest';
import { audioTracks } from '@/modules/units/decisions/v1/data/audioScript';
import { storyImages } from '@/modules/units/decisions/v1/data/images';
import { activityStory } from '@/modules/units/decisions/v1/data/story';
import {
  getDecisionOption,
  getRouteIndex,
  getSupportLevel,
  initialProgress,
  ProgressState,
  validateReflection,
} from '@/modules/units/decisions/v1/lib/narrative';

function completeProgress(): ProgressState {
  return {
    ...initialProgress,
    audioIdea: 'Pensar en consecuencias antes de compartir.',
    audioVoice: 'femenina',
    firstDecision: 'pause',
    secondDecision: 'ask-group',
    reviewDecision: 'words',
    changedViewAfterNewInfo: 'Sí',
    reflection: {
      studentCode: '5A-01',
      mainProblem: 'El meme se comparte sin saber si Andrés se siente cómodo.',
      affectedPeople: ['Andrés', 'El grupo del curso'],
      keyConsequence: 'El meme podía llegar a más personas y aumentar la incomodidad.',
      finalDecision: 'Pediría que no lo compartan y hablaría con Andrés.',
      justification: 'Esa decisión cuida la privacidad de Andrés y también pone un límite al grupo.',
      changedDecision: 'Parcialmente',
      changeReason: 'El mensaje privado mostró que la risa no significaba comodidad.',
    },
  };
}

describe('narrative route', () => {
  it('uses the two definitive audio tracks', () => {
    expect(audioTracks.map((track) => track.voice).sort()).toEqual(['femenina', 'masculina']);
    expect(audioTracks.every((track) => track.fileName.includes('Voz-'))).toBe(true);
  });

  it('keeps the ten definitive story images with accessible alternatives', () => {
    expect(Object.values(storyImages).map((image) => image.fileName).sort()).toEqual([
      'img01.png',
      'img02.png',
      'img03.png',
      'img04.png',
      'img05.png',
      'img06.png',
      'img07.png',
      'img08.png',
      'img09.png',
      'img10.png',
    ]);
    expect(Object.values(storyImages).every((image) => image.alt.length > 40)).toBe(true);
  });

  it('keeps the student route ordered and convergent', () => {
    expect(getRouteIndex('audio')).toBe(1);
    expect(getRouteIndex('teacher')).toBe(activityStory.studentRoute.length);
  });

  it('finds decision options by stage', () => {
    expect(getDecisionOption('initial', 'pause')?.shortLabel).toBe('Pedir una pausa');
    expect(getDecisionOption('second', 'missing')).toBeUndefined();
  });

  it('gives every branch formative consequence and reflection', () => {
    Object.values(activityStory.stages).forEach((stage) => {
      expect(stage.options.length).toBeGreaterThanOrEqual(3);
      stage.options.forEach((option) => {
        expect(option.consequence.trim().length).toBeGreaterThan(40);
        expect(option.reflection).toContain('¿');
        expect(option.perspectivePrompt.trim().length).toBeGreaterThan(20);
      });
    });
  });
});

describe('adaptive support', () => {
  it('offers guided support after several help requests', () => {
    expect(getSupportLevel({ supportRequests: ['a', 'b'], perspectivesViewed: [] })).toBe('guided');
  });

  it('offers guided support for short draft answers', () => {
    expect(getSupportLevel({ supportRequests: [], perspectivesViewed: [] }, 'Porque sí')).toBe('guided');
  });

  it('offers a challenge when the student advances with perspectives and no requested support', () => {
    expect(getSupportLevel({ supportRequests: [], perspectivesViewed: ['andres', 'samuel'] })).toBe('challenge');
  });
});

describe('reflection validation', () => {
  it('reports missing evidence fields', () => {
    expect(validateReflection(initialProgress)).toContain('Recupera una idea del audio.');
  });

  it('accepts a complete route without moral scoring', () => {
    expect(validateReflection(completeProgress())).toHaveLength(0);
  });
});
