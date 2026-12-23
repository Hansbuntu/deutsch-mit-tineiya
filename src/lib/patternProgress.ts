import { A1_UNIT_IDS } from '../data/a1Course';
import { A2_LESSON_IDS } from '../data/a2Lessons';
import type { PatternId } from '../data/patterns';

interface PatternRecord {
  dueISO: string;
  stage: number;
  nextReply: 0 | 1;
}

export type PatternProgress = Partial<Record<PatternId, PatternRecord>>;
const intervals = [1, 3, 7, 14, 30];

export function duePatterns(records: PatternProgress, today: string, unlocked: boolean) {
  const ids: PatternId[] = unlocked ? [...A1_UNIT_IDS, ...A2_LESSON_IDS] : A1_UNIT_IDS;
  return ids.filter((id) => records[id] && records[id]!.dueISO <= today)
    .sort((a, b) => records[a]!.dueISO.localeCompare(records[b]!.dueISO));
}

// Only a later, unaided recall advances the interval. Extra practice on the same
// day cannot replace tomorrow’s review or use up its alternate situation.
export function finishPattern(previous: PatternRecord | undefined, today: string, unaided: boolean): PatternRecord {
  if (previous && previous.dueISO > today) return previous;
  const stage = previous && unaided ? Math.min(previous.stage + 1, intervals.length - 1) : 0;
  const due = new Date(today + 'T00:00:00Z');
  due.setUTCDate(due.getUTCDate() + intervals[stage]);
  return { dueISO: due.toISOString().slice(0, 10), stage, nextReply: previous?.nextReply === 1 ? 0 : 1 };
}
