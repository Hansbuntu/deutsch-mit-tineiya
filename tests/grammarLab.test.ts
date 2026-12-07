import assert from 'node:assert/strict';
import { test } from 'node:test';
import {
  checkArticle, dueArticleReviews, EMPTY_GRAMMAR_PROGRESS, pickArticleReview, recordGrammarAttempt,
  type GrammarAttempt,
} from '../src/lib/grammarLab';

const firstMiss: GrammarAttempt = {
  exerciseId: 'guide-boy', skill: 'dative', answer: 'den', correct: false, usedHint: false,
  firstTry: true, mode: 'guided', dateISO: '2026-12-07',
};

test('the article check allows case and whitespace differences, but rejects another grammatical form', () => {
  assert.equal(checkArticle('dative', ' DEM  '), true);
  assert.equal(checkArticle('dative', 'den'), false);
  assert.equal(checkArticle('accusative', 'dem'), false);
  assert.equal(checkArticle('nominative', 'der Tisch'), false);
});

test('a correct retry keeps the original mistake and its review date', () => {
  let progress = recordGrammarAttempt(EMPTY_GRAMMAR_PROGRESS, firstMiss, '2026-12-10');
  const retry = { ...firstMiss, answer: 'dem', correct: true, firstTry: false };
  progress = recordGrammarAttempt(progress, retry, '2026-12-10');
  assert.deepEqual(progress.attempts, [firstMiss, retry]);
  assert.deepEqual(dueArticleReviews(progress, '2026-12-09'), []);
  assert.deepEqual(dueArticleReviews(progress, '2026-12-10'), ['dative']);
  const saved = JSON.parse(JSON.stringify(progress));
  assert.deepEqual(saved, progress);
});

test('an assisted review schedules another example, while independent success clears the review', () => {
  const progress = recordGrammarAttempt(EMPTY_GRAMMAR_PROGRESS, firstMiss, '2026-12-10');
  const first = pickArticleReview(progress, 'dative');
  assert(first.fresh);
  assert.notEqual(first.exercise.id, firstMiss.exerciseId);
  const assisted: GrammarAttempt = {
    ...firstMiss, exerciseId: first.exercise.id, answer: 'dem', correct: true,
    mode: 'review', usedHint: true, dateISO: '2026-12-10',
  };
  const postponed = recordGrammarAttempt(progress, assisted, '2026-12-13');
  const another = pickArticleReview(postponed, 'dative');
  assert(another.fresh);
  assert.notEqual(another.exercise.id, first.exercise.id);
  assert.deepEqual(dueArticleReviews(postponed, '2026-12-12'), []);
  assert.deepEqual(dueArticleReviews(postponed, '2026-12-13'), ['dative']);
  const independent = { ...assisted, exerciseId: another.exercise.id, usedHint: false, dateISO: '2026-12-13' };
  const cleared = recordGrammarAttempt(postponed, independent, '2026-12-16');
  assert.deepEqual(cleared.due, {});
  assert.equal(pickArticleReview(cleared, 'dative').fresh, false);
});
