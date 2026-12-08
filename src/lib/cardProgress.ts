export interface CardProgress {
  seenCount: number;
  correctCount: number;
  lastSeenISO: string;
  /** Historical two-correct flag retained for old saves and backups. */
  learned: boolean;
  box?: number;
  dueISO?: string;
  lastCorrect?: boolean;
  lapses?: number;
  lastPractisedISO?: string;
  reviewedISO?: string;
}

export type AnswerContext = 'practice' | 'review' | 'retry';

const REVIEW_INTERVALS = [0, 1, 3, 7, 14, 30, 60];

/** Earlier saves recorded answers through these fields before practice had its own date. */
export function practisedOn(record: CardProgress): string | undefined {
  return record.lastPractisedISO ?? (
    record.lastCorrect !== undefined || record.correctCount > 0 || record.learned ? record.lastSeenISO : undefined
  );
}

export function seeCard(previous: CardProgress | undefined, today: string, tomorrow: string): CardProgress {
  const lastPractisedISO = previous && practisedOn(previous);
  return {
    correctCount: 0,
    learned: false,
    box: 0,
    dueISO: tomorrow,
    ...previous,
    lastPractisedISO,
    seenCount: (previous?.seenCount ?? 0) + 1,
    lastSeenISO: today,
  };
}

export function practiseCard(previous: CardProgress | undefined, today: string, tomorrow: string): CardProgress {
  return { ...(previous ?? seeCard(undefined, today, tomorrow)), lastSeenISO: today, lastPractisedISO: today };
}

export function gradeCard(
  previous: CardProgress | undefined,
  correct: boolean,
  context: AnswerContext,
  today: string,
  addDays: (days: number) => string,
): CardProgress {
  const record = practiseCard(previous, today, addDays(1));
  if (context === 'retry') {
    return correct ? { ...record, box: 1, dueISO: addDays(1) } : record;
  }
  const rememberedLater = correct && context === 'review' && previous?.dueISO && previous.dueISO <= today
    && (practisedOn(previous) ?? previous.lastSeenISO) < today;
  const box = correct ? Math.min((record.box ?? 0) + 1, REVIEW_INTERVALS.length - 1) : 0;
  return {
    ...record,
    correctCount: record.correctCount + Number(correct),
    lastCorrect: correct,
    lapses: (record.lapses ?? 0) + Number(!correct),
    box,
    dueISO: addDays(REVIEW_INTERVALS[box]),
    reviewedISO: rememberedLater ? today : record.reviewedISO,
  };
}
