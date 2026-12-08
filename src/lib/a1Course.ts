import { A1_CHECKPOINTS, A1_UNITS, A1_UNIT_IDS, type A1Question, type A1UnitId } from '../data/a1Course';
import type { TodayPick } from './recommend';

export const A1_SKILLS = ['listen', 'read', 'write'] as const;
export const A1_SKILL_LABELS = { listen: 'Listening', read: 'Reading', write: 'Writing' } as const;
export const A1_PASS_TOTAL = 9;
export const A1_PASS_PER_SKILL = 2;

export interface A1Checkpoint {
  version: number;
  answers: string[];
}

export interface A1Progress {
  lessons: Partial<Record<A1UnitId, number>>;
  checkpoint?: A1Checkpoint;
  lastAttempt?: A1Checkpoint;
  passedISO?: string;
}

export const EMPTY_A1_PROGRESS: A1Progress = { lessons: {} };

const normalise = (value: string) =>
  value.normalize('NFC').toLocaleLowerCase('de').trim().replace(/[.!?]+$/u, '').replace(/\s+/gu, ' ').trim();

export function isA1Correct(question: A1Question, value: string) {
  return question.kind === 'write'
    ? question.answers.some((answer) => normalise(answer) === normalise(value))
    : value === String(question.correct);
}

export function a1AnswerLabel(question: A1Question, value: string) {
  return question.kind === 'write' ? value : question.options[Number(value)];
}

export function a1CorrectLabel(question: A1Question) {
  return question.kind === 'write' ? question.answers[0] : question.options[question.correct];
}

export function a1UnitDone(progress: A1Progress, id: A1UnitId) {
  return (progress.lessons[id] ?? 0) >= A1_UNITS[id].questions.length;
}

export function a1CompletedCount(progress: A1Progress) {
  return A1_UNIT_IDS.filter((id) => a1UnitDone(progress, id)).length;
}

export function a1NextUnit(progress: A1Progress) {
  return A1_UNIT_IDS.find((id) => !a1UnitDone(progress, id));
}

export function a1NextCheckpoint(progress: A1Progress): A1Checkpoint {
  return { version: ((progress.lastAttempt?.version ?? -1) + 1) % A1_CHECKPOINTS.length, answers: [] };
}

export function scoreA1Checkpoint(attempt: A1Checkpoint) {
  const questions = A1_CHECKPOINTS[attempt.version];
  if (!questions || attempt.answers.length !== questions.length) return null;
  const bySkill = { listen: 0, read: 0, write: 0 };
  const missed = questions.flatMap((question, index) => {
    if (!isA1Correct(question, attempt.answers[index])) return [{ question, answer: attempt.answers[index] }];
    bySkill[question.kind] += 1;
    return [];
  });
  const total = questions.length - missed.length;
  return {
    bySkill, missed, total,
    passed: total >= A1_PASS_TOTAL && A1_SKILLS.every((skill) => bySkill[skill] >= A1_PASS_PER_SKILL),
  };
}

export function a1HomePick(progress: A1Progress): TodayPick {
  const next = a1NextUnit(progress);
  if (next) {
    const completed = a1CompletedCount(progress);
    return {
      id: `a1-${next}-${progress.lessons[next] ?? 0}`, title: A1_UNITS[next].title,
      reason: `A1 foundations · ${completed} of ${A1_UNIT_IDS.length} lessons complete`,
      action: progress.lessons[next] ? 'Resume lesson' : 'Start lesson',
      to: `/a1/${next}`, icon: 'book-open', minutes: 3, score: 0,
    };
  }
  return {
    id: 'a1-checkpoint', title: 'A1 checkpoint', reason: 'Your lessons are complete. Take the checkpoint to unlock A2.',
    action: progress.checkpoint ? 'Resume checkpoint' : progress.lastAttempt ? 'See results' : 'Open checkpoint',
    to: '/a1/checkpoint', icon: 'target', minutes: 8, score: 0,
  };
}
