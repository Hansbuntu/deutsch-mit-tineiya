import { curriculum, stages, type Level, type StageId } from '../data/course';
import { isA2LessonId, type A2Progress } from '../data/a2Lessons';
import { A1_UNITS } from '../data/a1Course';
import type { A1Progress } from './a1Course';
import type { SkillCheckStep } from '../data/skillCheck';
import type { Reply } from '../data/patterns';

export const lengths = [5, 15, 30] as const;
export type Minutes = typeof lengths[number];
export interface Miss {
  group: string;
  prompt: string;
  given: string;
  answer: string;
  why: string;
  stage?: StageId;
  rebuild?: Reply;
  audio?: string;
}
export interface Correction extends Miss {
  date: string;
  count: number;
  next: string;
}
export interface Evidence {
  date: string;
  next: string;
  rounds: number;
  recalls: number;
  helped: boolean;
}

export interface Step {
  kind: 'warmup' | 'guide' | 'recognise' | 'word' | 'lesson' | 'talk' | 'apply' | 'recall';
  id: StageId;
  index?: number;
  mistake?: string;
  focus?: SkillCheckStep;
}
export interface Plan {
  minutes: Minutes;
  steps: Step[];
  cursor: number;
  assisted?: boolean;
  retries?: number;
}

export interface Tutor {
  mistakes: Correction[];
  skills: Partial<Record<StageId, Evidence>>;
  plan?: Plan;
  minutes?: Minutes;
  lastSession?: string;
  conversations?: Record<number,number>;
  focus?: Partial<Record<Level,SkillCheckStep[]>>;
  weekly?: Partial<Record<Level, Weekly>>;
}

export interface Weekly {
  week: string;
  id: StageId;
  used: StageId[];
  mode: 'read' | 'listen';
  understood?: boolean;
  helped?: boolean;
  independent?: boolean;
}

export function weekOf(today: string) {
  return later(today, -((new Date(today + 'T00:00:00Z').getUTCDay() + 6) % 7));
}

export function weeklyTask(tutor: Tutor, level: Level, today: string): Weekly {
  const previous = tutor.weekly?.[level];
  const week = weekOf(today);
  if (previous?.week === week) return previous;
  const ids = levelStages(level);
  const used = previous && previous.used.length < ids.length ? previous.used : [];
  const preferred = nextMistake(tutor,today)?.stage;
  const pool = ids.filter(id => !used.includes(id));
  const id = pool.find(i => i === preferred && tutor.skills[i]) ??
    pool.find(i => tutor.skills[i]?.helped) ?? pool.find(i => tutor.skills[i]) ?? pool[0];
  const focus = tutor.focus?.[level]?.find(s => s === 'read' || s === 'listen');
  const mode = focus ?? (previous?.mode === 'listen' ? 'read' : 'listen');
  return {id, week, used: [...used,id], mode};
}

export const emptyTutor: Tutor = { mistakes: [], skills: {} };
export const levelOf = (id: StageId): Level => isA2LessonId(curriculum[id].lesson) ? 'a2' : 'a1';
export const levelStages = (level: Level) => stages.filter(id => levelOf(id) === level);
export const stageFor = (lesson: string) => stages.find(id => curriculum[id].lesson === lesson);
export const missKey = (item: Miss) => JSON.stringify([item.group, item.prompt, item.answer]);
function later(date: string, days: number) {
  const d = new Date(date + 'T00:00:00Z');
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}

export function recordMiss(tutor: Tutor, item: Miss, today: string): Tutor {
  const other = tutor.mistakes.filter(m => missKey(m) !== missKey(item));
  const count = (tutor.mistakes.find(m => missKey(m) === missKey(item))?.count ?? 0) + 1;
  const latest = { ...item, given: item.given.slice(0, 180), date: today, next: today, count };
  return { ...tutor, mistakes: [latest, ...other].slice(0, 80) };
}

export function correctMiss(tutor: Tutor, key: string, today: string, firstTry: boolean): Tutor {
  const mistakes = tutor.mistakes.flatMap(item => {
    if (missKey(item) !== key) return [item];
    if (firstTry && item.date < today && item.next <= today) return [];
    return [{ ...item, count: item.count + Number(!firstTry), next: later(today, 1) }];
  });
  return { ...tutor, mistakes };
}

export function revealMiss(tutor: Tutor, key: string, today: string): Tutor {
  return { ...tutor, mistakes: tutor.mistakes.map(item =>
    missKey(item) === key && item.next <= today ? { ...item, next: later(today, 1) } : item) };
}

export function nextMistake(tutor: Tutor, today: string) {
  return tutor.mistakes.filter(m => m.next <= today)
    .sort((a,b) => b.count - a.count || a.date.localeCompare(b.date))[0];
}

export function statusOf(record?: Evidence) {
  if (!record) return 'Not started';
  if (record.helped) return 'Needs practice';
  return record.recalls >= 2 ? 'Confident' : record.recalls ? 'Recalled' : 'Practised';
}

// Extra practice repeats the last prompt. Keep the alternate one for a due review.
export function replyIndex(record: Evidence | undefined, today: string) {
  if (!record) return 0;
  return (record.rounds - Number(record.next > today)) % 2;
}

export function finishStage(previous: Evidence | undefined, today: string, independent: boolean): Evidence {
  if (previous && previous.next > today) {
    return independent ? previous : { ...previous, date: today, next: later(today, 1), recalls: 0, helped: true };
  }
  const recalls = independent && previous && previous.next <= today ? previous.recalls + 1 : 0;
  return { date: today, next: later(today, [1, 3, 7, 14, 30][Math.min(recalls, 4)]),
    rounds: (previous?.rounds ?? 0) + 1, recalls, helped: !independent };
}

export function dueStages(tutor: Tutor, today: string, unlocked: boolean) {
  return stages.filter(id => (unlocked || levelOf(id) === 'a1') && tutor.skills[id] && tutor.skills[id]!.next <= today)
    .sort((a,b) => Number(tutor.skills[b]!.helped) - Number(tutor.skills[a]!.helped) ||
      tutor.skills[a]!.next.localeCompare(tutor.skills[b]!.next));
}

export function recommendStages(tutor: Tutor, a1: A1Progress, a2: A2Progress, today: string) {
  const ids = levelStages(a1.passedISO ? 'a2' : 'a1');
  const focus = nextMistake(tutor, today)?.stage;
  const unfinished = ids.filter(id => {
    const lesson = curriculum[id].lesson;
    return isA2LessonId(lesson) ? (a2[lesson]?.steps.filter(Boolean).length ?? 0) < 4 :
      (a1.lessons[lesson] ?? 0) < A1_UNITS[lesson].questions.length;
  });
  const pending = ids.filter(id => !tutor.skills[id]);
  // Always keep a route forward. Struggles are rehearsed as short warm-ups.
  const priority = focus && ids.includes(focus) && (pending.includes(focus) || tutor.skills[focus]!.date < today) ? [focus] : [];
  const due = dueStages(tutor, today, !!a1.passedISO).filter(id => ids.includes(id));
  const order = [...priority, ...pending, ...unfinished, ...due, ...ids.slice().sort((a,b) =>
    (tutor.skills[a]?.date ?? '').localeCompare(tutor.skills[b]?.date ?? ''))];
  return [...new Set(order)];
}

export function planLesson(tutor: Tutor, a1: A1Progress, a2: A2Progress, today: string, minutes: Minutes): Plan {
  const steps: Step[] = [];
  const ids = recommendStages(tutor, a1, a2, today);
  const first = ids[0];
  const rounds = minutes === 30 ? [first, ids.find(id => curriculum[id].lesson !== curriculum[first].lesson)!] : [first];
  const mistake = nextMistake(tutor, today);
  if (mistake) steps.push({ kind: 'warmup', id: first, mistake: missKey(mistake) });
  const due = dueStages(tutor, today, !!a1.passedISO);
  if (due.length && !rounds.includes(due[0])) {
    const id = due[0];
    steps.push({ kind: 'recall', id, index: tutor.skills[id]!.rounds % 2 });
  }
  for (const id of rounds) {
    const lesson = curriculum[id].lesson;
    const previous = tutor.skills[id];
    const index = replyIndex(previous, today);
    if (previous && previous.next <= today) {
      steps.push({ kind: 'recall', id, index });
    }
    const focus = id === first ? tutor.focus?.[levelOf(id)]?.[0] : undefined;
    steps.push({ kind: 'guide', id }, { kind: 'recognise', id, index: (previous?.rounds ?? 0) % 3, ...(focus && {focus}) });
    for (const word of minutes === 5 ? [(previous?.rounds ?? 0) % 3] : [0, 1, 2]) steps.push({ kind: 'word', id, index: word });
    const pending = isA2LessonId(lesson)
      ? [0, 1, 2, 3].filter(i => !a2[lesson]?.steps[i])
      : A1_UNITS[lesson].questions.map((_, i) => i).slice(a1.lessons[lesson] ?? 0);
    const tasks = pending.length ? pending : [index];
    for (const i of minutes === 5 ? tasks.slice(0, 1) : tasks) steps.push({ kind: 'lesson', id, index: i });
    if (minutes !== 5) {
      const talk = isA2LessonId(lesson) ? (['perfect','past','infinitive','story'].includes(id) ? 7 :
        ['endings','comparisons','cases'].includes(id) ? 5 : 6) :
        ({ hello: 3, 'about-me': 3, 'numbers-time': 0, 'home-family': 3, 'getting-around': 4, 'food-shopping': 2, messages: 0, 'daily-life': 1 })[lesson];
      steps.push({ kind: 'talk', id, index: talk });
    }
    if (!previous || previous.next > today) steps.push({ kind: 'apply', id, index });
  }
  return { minutes, cursor: 0, steps };
}

export function advancePlan(tutor: Tutor, today: string, helped: boolean): Tutor {
  const plan = tutor.plan;
  const step = plan?.steps[plan.cursor];
  if (!plan || !step) return tutor;
  const finish = step.kind === 'apply' || step.kind === 'recall';
  const assisted = helped || !!plan.assisted;
  const skills = finish ? { ...tutor.skills, [step.id]: finishStage(tutor.skills[step.id], today, !assisted) } : tutor.skills;
  const cursor = plan.cursor + 1;
  let focus = tutor.focus;
  const level = levelOf(step.id);
  if (step.focus && focus?.[level]?.includes(step.focus)) {
    const remaining = focus[level]!.filter(skill => skill !== step.focus);
    if (assisted) remaining.push(step.focus);
    focus = { ...focus, [level]: remaining };
  }
  return { ...tutor, skills, focus, lastSession: cursor === plan.steps.length ? today : tutor.lastSession,
    plan: { ...plan, cursor, retries: (plan.retries ?? 0) + Number(assisted),
      assisted: false } };
}
