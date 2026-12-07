import { A2_STEPS, isA2LessonId, type A2LessonId, type A2Skill } from '../data/a2Lessons';

const STORAGE_KEY = 'deutsch-mit-tineiya:last-topic';
export const LAST_A2_KEY = 'deutsch-mit-tineiya:last-a2';

export function getLastA2Activity(): { id: A2LessonId; skill: A2Skill } | null {
  try {
    const [id, skill] = (localStorage.getItem(LAST_A2_KEY) ?? '').split('/');
    const step = A2_STEPS.find((item) => item.id === skill);
    return step && isA2LessonId(id) ? { id, skill: step.id } : null;
  } catch {
    return null;
  }
}

export function setLastA2Activity(id: A2LessonId, skill: A2Skill) {
  try {
    localStorage.setItem(LAST_A2_KEY, `${id}/${skill}`);
  } catch {
    // Continue is optional when browser storage is unavailable.
  }
}

export function getLastTopicId(): string | null {
  try {
    return localStorage.getItem(STORAGE_KEY);
  } catch {
    return null;
  }
}

export function setLastTopicId(topicId: string) {
  try {
    localStorage.setItem(STORAGE_KEY, topicId);
    localStorage.removeItem(LAST_A2_KEY);
  } catch {
    // storage unavailable — "continue" just falls back to the default topic
  }
}
