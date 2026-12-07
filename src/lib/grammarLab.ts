import { articleCaseIds, articleCases, articleReviews, type ArticleCase, type GrammarExercise } from '../data/grammarLab';

export interface GrammarAttempt {
  exerciseId: string;
  skill: ArticleCase;
  answer: string;
  correct: boolean;
  usedHint: boolean;
  firstTry: boolean;
  mode: 'guided' | 'typed' | 'review';
  dateISO: string;
}

export interface GrammarProgress {
  attempts: GrammarAttempt[];
  due: Partial<Record<ArticleCase, string>>;
}

export const EMPTY_GRAMMAR_PROGRESS: GrammarProgress = { attempts: [], due: {} };
export const GRAMMAR_REVIEW_DAYS = 3;

export function checkArticle(skill: ArticleCase, answer: string): boolean {
  return answer.trim().toLowerCase() === articleCases[skill].form;
}

export function recordGrammarAttempt(progress: GrammarProgress, attempt: GrammarAttempt, revisitISO: string): GrammarProgress {
  const { skill, correct, firstTry, usedHint, mode } = attempt;
  const due = { ...progress.due };
  if (firstTry && correct && !usedHint && mode === 'review' && due[skill] && due[skill] <= attempt.dateISO) {
    delete due[skill];
  } else if (!correct || usedHint) {
    // Keep an earlier review due unless the learner is attempting that review now.
    if (!due[skill] || (mode === 'review' && firstTry && due[skill] <= attempt.dateISO)) {
      due[skill] = revisitISO;
    }
  }
  return { attempts: [...progress.attempts, attempt], due };
}

export function dueArticleReviews(progress: GrammarProgress, today: string): ArticleCase[] {
  return articleCaseIds
    .filter((skill) => progress.due[skill] && progress.due[skill] <= today)
    .sort((a, b) => progress.due[a]!.localeCompare(progress.due[b]!));
}

export function pickArticleReview(progress: GrammarProgress, skill: ArticleCase): { exercise: GrammarExercise; fresh: boolean } {
  const items = articleReviews.filter((exercise) => exercise.skill === skill);
  const previous = progress.attempts.filter((attempt) => attempt.skill === skill && attempt.mode === 'review');
  const fresh = items.find((item) => !previous.some((attempt) => attempt.exerciseId === item.id));
  const alternate = items.find((item) => item.id !== previous.at(-1)?.exerciseId);
  return { exercise: fresh ?? alternate ?? items[0], fresh: !!fresh };
}
