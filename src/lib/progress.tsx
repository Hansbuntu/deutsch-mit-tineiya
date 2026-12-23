import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import type { ReactNode } from 'react';
import { allCards, cardsForTopic } from '../data/cards';
import { A2_STEPS, FIRST_A2_LESSON, type A2LessonId, type A2Progress, type A2Skill, type A2StepResult } from '../data/a2Lessons';
import { EMPTY_GRAMMAR_PROGRESS, GRAMMAR_REVIEW_DAYS, recordGrammarAttempt, type GrammarAttempt, type GrammarProgress } from './grammarLab';
import { gradeCard, practiseCard, practisedOn, seeCard, type AnswerContext, type CardProgress } from './cardProgress';
import { A1_CHECKPOINTS, A1_UNITS, type A1UnitId } from '../data/a1Course';
import { a1AnswerLabel, a1CorrectLabel, a1NextCheckpoint, a1NextUnit, EMPTY_A1_PROGRESS, isA1Correct, scoreA1Checkpoint, type A1Progress } from './a1Course';
import { checkAdvice, checkSet, recordSkillCheck, skillCheckLabels, type SampleResult, type SkillCheckLevel, type SkillCheckRun, type SkillCheckStep } from '../data/skillCheck';
import { productionTask } from '../data/production';
import type { PatternId } from '../data/patterns';
import { duePatterns, finishPattern, type PatternProgress } from './patternProgress';
import { emptyTutor, recordMiss, stageFor, type Tutor, type Miss } from './tutor';
import { articleReviews, guidedArticles, typedArticles, guidedWhich, typedWhich, whichReviews, grammarSkills } from '../data/grammarLab';

export type { CardProgress } from './cardProgress';

/** How far through one topic the learner is. */
export interface TopicProgress {
  total: number;
  seen: number;
  practised: number;
  reviewed: number;
}

const KNOWN_IDS = new Set(allCards.map((c) => c.id));

const STORAGE_KEY = 'deutsch-mit-tineiya:progress:v1';

/** The ways of practising the app tracks, so recommendations can spot a skill left untouched. */
export type ActivityKind = 'flashcards' | 'speaking' | 'listening' | 'writing' | 'reading' | 'review';

export interface ActivityRecord {
  count: number;
  /** yyyy-mm-dd of the last time. */
  lastISO: string;
}

interface ProgressState {
  version: 1;
  firstUseISO: string;
  activeDates: string[]; // unique yyyy-mm-dd
  cards: Record<string, CardProgress>;
  /** Optional so progress saved before activity tracking still loads. */
  activity?: Partial<Record<ActivityKind, ActivityRecord>>;
  a1?: A1Progress;
  a2?: A2Progress;
  grammar?: GrammarProgress;
  patterns?: PatternProgress;
  tutor?: Tutor;
  skillChecks?: Partial<Record<SkillCheckLevel, SkillCheckRun>>;
}

/** Local calendar date as yyyy-mm-dd ("today" should mean the learner's today, not UTC's). */
function toISODate(date: Date) {
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

export function todayISO() {
  return toISODate(new Date());
}

function addDaysISO(days: number) {
  const date = new Date();
  date.setDate(date.getDate() + days);
  return toISODate(date);
}

/**
 * Cards that used to share an id with a frequency-list word (so one record
 * counted for both) and were given their own id. Progress saved before the
 * split is copied to the new id, so neither card loses its history.
 */
const SPLIT_IDS: Record<string, string> = {
  arbeit: 'arbeit-alltag',
  kochen: 'kochen-meintag',
  schlafen: 'schlafen-meintag',
  schreiben: 'schreiben-uebermich',
  reisen: 'reisen-uebermich',
  verstehen: 'verstehen-uebermich',
};

function migrate(state: ProgressState): ProgressState {
  const cards = { ...state.cards };
  for (const [sharedId, newId] of Object.entries(SPLIT_IDS)) {
    if (cards[sharedId] && !cards[newId]) cards[newId] = { ...cards[sharedId] };
  }
  return { ...state, cards };
}

function loadState(): ProgressState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as ProgressState;
      if (parsed.version === 1) return migrate(parsed);
    }
  } catch {
    // ignore corrupt/blocked storage, fall through to a fresh state
  }
  return { version: 1, firstUseISO: todayISO(), activeDates: [], cards: {} };
}

interface ProgressContextValue {
  tutor: Tutor;
  updateTutor: (update: (current: Tutor) => Tutor) => void;
  noteMiss: (miss: Miss) => void;
  dateISO: string;
  daysActive: number;
  totalCardsSeen: number;
  totalCardsReviewed: number;
  notebookPagesDigitized: number;
  frequencyListReviewed: number;
  frequencyListPractised: number;
  isReviewed: (cardId: string) => boolean;
  /** The saved record for a card, if it has been studied. */
  recordFor: (cardId: string) => CardProgress | undefined;
  topicProgress: (topicId: string) => TopicProgress;
  /** Card ids due for review today — missed cards first, then the longest overdue. */
  reviewQueue: string[];
  /** The next day something comes due after today, if nothing is due now. */
  nextReview: { dateISO: string; count: number } | null;
  markSeen: (cardId: string) => void;
  markPractice: (cardId: string) => void;
  markAnswer: (cardId: string, correct: boolean, context?: AnswerContext) => void;
  /** When each kind of practice was last done (empty until it has been). */
  activity: Partial<Record<ActivityKind, ActivityRecord>>;
  logActivity: (kind: ActivityKind) => void;
  a1Progress: A1Progress;
  completeA1Question: (unit: A1UnitId, index: number, answer: string) => void;
  beginA1Checkpoint: () => void;
  saveA1Answer: (index: number, answer: string) => void;
  submitA1Checkpoint: () => void;
  skillChecks: Partial<Record<SkillCheckLevel, SkillCheckRun>>;
  saveSkillCheckStep: (level: SkillCheckLevel, step: SkillCheckStep, result: boolean[], choices?: number[], sample?: SampleResult) => void;
  restartSkillCheck: (level: SkillCheckLevel) => void;
  a2Progress: A2Progress;
  openA2Step: (lesson: A2LessonId, skill: A2Skill) => void;
  savePlanningTurn: (result: A2StepResult) => void;
  completeA2Step: (lesson: A2LessonId, index: number, result: A2StepResult) => void;
  grammarProgress: GrammarProgress;
  patterns: PatternProgress;
  patternQueue: PatternId[];
  completePattern: (id: PatternId, unaided: boolean) => void;
  saveGrammarAttempt: (attempt: Omit<GrammarAttempt, 'dateISO'>) => void;
  /** Put a card's record back exactly as it was (undefined = never studied) — for undo. */
  restoreRecord: (cardId: string, record: CardProgress | undefined) => void;
  /** Cards attempted in the last 7 days. */
  practisedThisWeek: number;
}

const ProgressContext = createContext<ProgressContextValue | null>(null);

export function ProgressProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<ProgressState>(loadState);
  const [today, setToday] = useState(todayISO);

  useEffect(() => {
    const refreshDate = () => setToday(todayISO());
    window.addEventListener('focus', refreshDate);
    document.addEventListener('visibilitychange', refreshDate);
    const timer = window.setInterval(refreshDate, 60_000);
    return () => {
      window.removeEventListener('focus', refreshDate);
      document.removeEventListener('visibilitychange', refreshDate);
      window.clearInterval(timer);
    };
  }, []);

  useEffect(() => {
    setState((s) => (s.activeDates.includes(today) ? s : { ...s, activeDates: [...s.activeDates, today] }));
  }, [today]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // storage unavailable (private browsing, quota) — progress just won't persist
    }
  }, [state]);

  const value = useMemo<ProgressContextValue>(() => {
    const records = Object.values(state.cards);
    const reviewedIds = new Set(Object.entries(state.cards).filter(([, r]) => r.reviewedISO).map(([id]) => id));
    const frequencyIds = new Set(allCards.filter((c) => c.source === 'frequency-list').map((c) => c.id));
    const practisedIds = new Set(Object.entries(state.cards).filter(([, r]) => practisedOn(r)).map(([id]) => id));

    const scheduled = Object.entries(state.cards).filter(
      (entry): entry is [string, CardProgress & { dueISO: string }] => !!entry[1].dueISO && KNOWN_IDS.has(entry[0]),
    );
    const reviewQueue = scheduled
      .filter(([, r]) => r.dueISO <= today)
      .sort(([, a], [, b]) => {
        const missedA = a.lastCorrect === false ? 0 : 1;
        const missedB = b.lastCorrect === false ? 0 : 1;
        const practisedFirst = Number(!!practisedOn(b)) - Number(!!practisedOn(a));
        return missedA - missedB || practisedFirst || a.dueISO.localeCompare(b.dueISO) || (a.box ?? 0) - (b.box ?? 0);
      })
      .map(([id]) => id);
    const upcoming = scheduled.map(([, r]) => r.dueISO).filter((d) => d > today).sort();
    const nextReview =
      reviewQueue.length === 0 && upcoming.length > 0
        ? { dateISO: upcoming[0], count: upcoming.filter((d) => d === upcoming[0]).length }
        : null;

    return {
      dateISO: today,
      tutor: state.tutor ?? emptyTutor,
      updateTutor: (update) => setState(s => ({ ...s, tutor: update(s.tutor ?? emptyTutor) })),
      noteMiss: (miss) => setState(s => ({ ...s, tutor: recordMiss(s.tutor ?? emptyTutor, miss, today) })),
      daysActive: state.activeDates.length,
      totalCardsSeen: records.length,
      totalCardsReviewed: reviewedIds.size,
      notebookPagesDigitized: allCards.filter((c) => c.source === 'notebook').length,
      frequencyListReviewed: [...reviewedIds].filter((id) => frequencyIds.has(id)).length,
      frequencyListPractised: [...practisedIds].filter((id) => frequencyIds.has(id)).length,
      isReviewed: (cardId: string) => reviewedIds.has(cardId),
      recordFor: (cardId: string) => state.cards[cardId],
      topicProgress: (topicId: string) => {
        const cards = cardsForTopic(topicId);
        const seen = cards.filter((c) => state.cards[c.id]).length;
        const practised = cards.filter((c) => practisedIds.has(c.id)).length;
        const reviewed = cards.filter((c) => reviewedIds.has(c.id)).length;
        return { total: cards.length, seen, practised, reviewed };
      },
      reviewQueue,
      nextReview,
      activity: state.activity ?? {},
      a1Progress: state.a1 ?? EMPTY_A1_PROGRESS,
      skillChecks: state.skillChecks ?? {},
      saveSkillCheckStep: (level, step, result, choices, sample) =>
        setState((s) => {
          if (level === 'a2' && !s.a1?.passedISO) return s;
          const previous = s.skillChecks?.[level];
          const saved = recordSkillCheck(previous, level, step, result, todayISO());
          if (!saved || saved === previous) return s;
          const run = choices ? { ...saved, choices: { ...saved.choices, [step]: choices } } : saved;
          if (sample && (step === 'write' || step === 'speak')) run.samples = { ...saved.samples, [step]: sample };
          let tutor = s.tutor ?? emptyTutor;
          // Keep solutions out of the notebook until the entire assessment is submitted.
          if (run.finishedISO) {
            const set = checkSet(level,run);
            tutor = { ...tutor, focus: { ...tutor.focus, [level]: checkAdvice(run).focus } };
            for (const part of ['write','speak'] as const) {
              const attempt = run.samples?.[part];
              if (!attempt || attempt.matched || attempt.mode === 'self') continue;
              const {stage,reply} = productionTask(level,run.version,part);
              tutor = recordMiss(tutor, {group: skillCheckLabels[part], prompt: reply[1], stage, rebuild: reply,
                given: '', answer: reply[2], why: reply[0]}, today);
            }
            for (const part of ['listen','read','grammar','vocabulary'] as const) {
              const task = set[part];
              task.questions.forEach((q,i) => {
                const selected = run.choices?.[part]?.[i];
                if (selected === undefined || !q.options[selected] || selected === q.correct) return;
                tutor = recordMiss(tutor, { group: level.toUpperCase() + ' · ' + skillCheckLabels[part],
                  prompt: [part === 'listen' ? '' : task.german, q.prompt].filter(Boolean).join(' · '),
                  audio: part === 'listen' ? task.german : undefined, given: q.options[selected],
                  answer: q.options[q.correct], why: q.feedback }, today);
              });
            }
          }
          return { ...s, tutor, skillChecks: { ...s.skillChecks, [level]: run } };
        }),
      restartSkillCheck: (level) => setState(s => {
        const run = s.skillChecks?.[level];
        if (!run?.finishedISO) return s;
        return { ...s, skillChecks: { ...s.skillChecks, [level]: {
          version: run.version ? 0 : 1, results: {}, previous: {
            results: run.results, finishedISO: run.finishedISO, samples: run.samples, version: run.version ?? 0,
          },
        } } };
      }),
      completeA1Question: (unit, index, answer) =>
        setState((s) => {
          const a1 = s.a1 ?? EMPTY_A1_PROGRESS;
          const question = A1_UNITS[unit].questions[index];
          if ((a1.lessons[unit] ?? 0) !== index || !question || !isA1Correct(question, answer)) return s;
          const kind = question.kind === 'listen' ? 'listening' : question.kind === 'read' ? 'reading' : 'writing';
          return {
            ...s,
            a1: { ...a1, lessons: { ...a1.lessons, [unit]: index + 1 } },
            activity: {
              ...s.activity,
              [kind]: { count: (s.activity?.[kind]?.count ?? 0) + 1, lastISO: todayISO() },
            },
          };
        }),
      beginA1Checkpoint: () =>
        setState((s) => {
          const a1 = s.a1 ?? EMPTY_A1_PROGRESS;
          if (a1.passedISO || a1.checkpoint || a1NextUnit(a1)) return s;
          return { ...s, a1: { ...a1, checkpoint: a1NextCheckpoint(a1) } };
        }),
      saveA1Answer: (index, answer) =>
        setState((s) => {
          const a1 = s.a1;
          const attempt = a1?.checkpoint;
          if (!a1 || !attempt || attempt.answers.length !== index) return s;
          const question = A1_CHECKPOINTS[attempt.version]?.[index];
          if (!question || !answer.trim()) return s;
          if (question.kind !== 'write' && !question.options.some((_, i) => String(i) === answer)) return s;
          return { ...s, a1: { ...a1, checkpoint: { ...attempt, answers: [...attempt.answers, answer.trim()] } } };
        }),
      submitA1Checkpoint: () =>
        setState((s) => {
          const a1 = s.a1;
          const attempt = a1?.checkpoint;
          const result = attempt && scoreA1Checkpoint(attempt);
          if (!a1 || !attempt || !result) return s;
          const tutor = result.missed.reduce((current, { question, answer }) => recordMiss(current, {
            group: 'A1 checkpoint', stage: stageFor(question.unit),
            prompt: (question.kind === 'read' && question.context ? question.context + ' · ' : '') + question.prompt,
            audio: question.kind === 'listen' ? question.context : undefined,
            given: a1AnswerLabel(question, answer), answer: a1CorrectLabel(question), why: question.feedback,
          }, today), s.tutor ?? emptyTutor);
          return {
            ...s,
            tutor,
            a1: { ...a1, checkpoint: undefined, lastAttempt: attempt, passedISO: result.passed ? todayISO() : undefined },
          };
        }),
      a2Progress: state.a2 ?? {},
      grammarProgress: state.grammar ?? EMPTY_GRAMMAR_PROGRESS,
      patterns: state.patterns ?? {},
      patternQueue: duePatterns(state.patterns ?? {}, today, !!state.a1?.passedISO),
      completePattern: (id, unaided) => setState((s) => {
        const record = finishPattern(s.patterns?.[id], todayISO(), unaided);
        return { ...s, patterns: { ...s.patterns, [id]: record } };
      }),
      saveGrammarAttempt: (attempt) => {
        const dateISO = todayISO();
        const nextReview = addDaysISO(GRAMMAR_REVIEW_DAYS);
        const item = !attempt.correct && attempt.firstTry && [...guidedArticles, ...typedArticles, ...articleReviews,
          ...guidedWhich, ...typedWhich, ...whichReviews].find(q => q.id === attempt.exerciseId);
        setState((s) => ({
          ...s,
          tutor: item ? recordMiss(s.tutor ?? emptyTutor, {
            group: 'Grammar · ' + grammarSkills[attempt.skill].name,
            stage: attempt.skill === 'accusative' ? 'object' : attempt.skill === 'dative' ? s.a1?.passedISO ? 'cases' : 'transport' : 'nouns',
            prompt: [item.before, '___', item.after].join(' ').trim(),
            given: attempt.answer, answer: grammarSkills[attempt.skill].form, why: item.explanation,
          }, dateISO) : s.tutor,
          grammar: recordGrammarAttempt(s.grammar ?? EMPTY_GRAMMAR_PROGRESS, { ...attempt, dateISO }, nextReview),
        }));
      },
      openA2Step: (lesson, skill) =>
        setState((s) => {
          const record = s.a2?.[lesson] ?? { steps: [] };
          if (record.opened?.includes(skill)) return s;
          return { ...s, a2: { ...s.a2, [lesson]: { ...record, opened: [...(record.opened ?? []), skill] } } };
        }),
      savePlanningTurn: (result) =>
        setState((s) => ({
          ...s,
          a2: {
            ...s.a2,
            [FIRST_A2_LESSON]: { ...(s.a2?.[FIRST_A2_LESSON] ?? { steps: [] }), planningFirstTurn: result },
          },
        })),
      completeA2Step: (lesson, index, result) =>
        setState((s) => {
          const record = s.a2?.[lesson] ?? { steps: [] };
          const step = A2_STEPS[index];
          if (!step) return s;
          const today = todayISO();
          const completed = Array.from({ length: A2_STEPS.length }, (_, i) =>
            i === index ? result : record.steps[i] ?? null,
          );
          const kind = result === 'typed-instead' ? 'writing' : step.kind;
          return {
            ...s,
            a2: {
              ...s.a2,
              [lesson]: {
                ...record,
                steps: completed,
                planningFirstTurn: step.id === 'speak' ? undefined : record.planningFirstTurn,
                finishedISO: completed.every(Boolean) ? record.finishedISO ?? today : undefined,
              },
            },
            activity: {
              ...s.activity,
              [kind]: { count: (s.activity?.[kind]?.count ?? 0) + 1, lastISO: today },
            },
          };
        }),
      practisedThisWeek: records.filter((r) => (practisedOn(r) ?? '') >= addDaysISO(-6)).length,
      restoreRecord: (cardId: string, record: CardProgress | undefined) =>
        setState((s) => {
          const cards = { ...s.cards };
          if (record) cards[cardId] = record;
          else delete cards[cardId];
          return { ...s, cards };
        }),
      logActivity: (kind: ActivityKind) =>
        setState((s) => {
          const prev = s.activity?.[kind];
          return {
            ...s,
            activity: { ...s.activity, [kind]: { count: (prev?.count ?? 0) + 1, lastISO: todayISO() } },
          };
        }),
      markSeen: (id) =>
        setState((s) => ({
          ...s,
          cards: { ...s.cards, [id]: seeCard(s.cards[id], todayISO(), addDaysISO(1)) },
        })),
      markPractice: (id) =>
        setState((s) => ({
          ...s,
          cards: { ...s.cards, [id]: practiseCard(s.cards[id], todayISO(), addDaysISO(1)) },
        })),
      markAnswer: (id, correct, context = 'practice') =>
        setState((s) => ({
          ...s,
          cards: { ...s.cards, [id]: gradeCard(s.cards[id], correct, context, todayISO(), addDaysISO) },
        })),
    };
  }, [state, today]);

  return <ProgressContext.Provider value={value}>{children}</ProgressContext.Provider>;
}

export function useProgress(): ProgressContextValue {
  const ctx = useContext(ProgressContext);
  if (!ctx) throw new Error('useProgress must be used within a ProgressProvider');
  return ctx;
}
