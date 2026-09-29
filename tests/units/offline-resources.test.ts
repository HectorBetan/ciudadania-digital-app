import { describe, expect, it } from 'vitest';
import { audioScript } from '@/modules/units/decisions/v1/data/audioScript';
import { activityStory } from '@/modules/units/decisions/v1/data/story';
import { offlineResources, offlineSessions, offlineTeacherGuide, offlineTeacherGuides } from '@/modules/units/decisions/v1/data/offlineResources';
import { sessionThree, sessionThreeTeacherGuide } from '@/modules/units/decisions/v1/data/sessionThree';

describe('offline resources', () => {
  it('keeps the three offline sessions in pedagogical order', () => {
    expect(offlineSessions.map((session) => session.number)).toEqual([1, 2, 3]);
    expect(offlineSessions.map((session) => session.availability)).toEqual(['available', 'available', 'available']);
    expect(offlineSessions[0].dilemma).toContain('La broma que se salió de control');
    expect(offlineSessions[1].dilemma).toContain('La broma que se salió de control');
    expect(offlineSessions[2].dilemma).toBe(sessionThree.title);
  });

  it('splits the current interactive story between sessions 1 and 2', () => {
    const printables = offlineResources.filter((resource) => resource.action === 'open-student-print');
    const teacherGuides = offlineResources.filter((resource) => resource.action === 'open-teacher-print');

    expect(printables.map((resource) => resource.sessionId)).toEqual(['session-1', 'session-2', 'session-3']);
    expect(teacherGuides.map((resource) => resource.sessionId)).toEqual(['session-1', 'session-2', 'session-3']);
  });

  it('publishes three independent printable resources for session 3', () => {
    const sessionResources = offlineResources.filter((resource) => resource.sessionId === 'session-3');

    expect(sessionResources).toHaveLength(3);
    expect(sessionResources.map((resource) => resource.action)).toEqual([
      'open-story-print',
      'open-student-print',
      'open-teacher-print',
    ]);
    expect(sessionResources.every((resource) => resource.availability === 'available')).toBe(true);
  });

  it('only exposes configured paths for the two definitive audio downloads', () => {
    const downloads = offlineResources.filter(
      (resource) => resource.availability === 'available' && resource.action === 'download-file',
    );

    expect(downloads).toHaveLength(2);
    expect(downloads.map((resource) => resource.path).sort()).toEqual([
      'audio/decidir-tambien-es-convivir-Voz-Femenina.mp3',
      'audio/decidir-tambien-es-convivir-Voz-Masculina.mp3',
    ]);
    expect(downloads.every((resource) => resource.downloadName?.endsWith('.mp3'))).toBe(true);
  });

  it('does not leave offline resources pending', () => {
    const planned = offlineResources.filter((resource) => resource.availability === 'planned');
    expect(planned).toHaveLength(0);
  });

  it('generates the transcript from the existing audio script', () => {
    expect(audioScript.length).toBeGreaterThan(3000);
    expect(offlineResources.some((resource) => resource.action === 'download-transcript')).toBe(true);
  });

  it('derives teacher outcomes from the current story', () => {
    expect(offlineTeacherGuide.learningOutcomes).toEqual(activityStory.reflectionDimensions);
    expect(offlineTeacherGuides['session-1'].mediationQuestions).toEqual(
      activityStory.stages.initial.supportQuestions.steady,
    );
    expect(offlineTeacherGuides['session-2'].learningOutcomes).toEqual(activityStory.reflectionDimensions);
  });

  it('keeps session 3 independent from the interactive story and audio', () => {
    expect(sessionThree.characters).toHaveLength(4);
    expect(sessionThree.alternatives.length).toBeGreaterThanOrEqual(4);
    expect(sessionThreeTeacherGuide.learningOutcomes.length).toBeGreaterThanOrEqual(5);
    expect(
      offlineResources
        .filter((resource) => resource.sessionId === 'session-3')
        .every((resource) => resource.type !== 'audio' && resource.type !== 'transcript'),
    ).toBe(true);
  });
});
