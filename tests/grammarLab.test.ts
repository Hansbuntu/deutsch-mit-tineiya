import assert from 'node:assert/strict';
import { test } from 'node:test';
import {
  checkGrammarAnswer, dueGrammarReviews, EMPTY_GRAMMAR_PROGRESS, pickGrammarReview, recordGrammarAttempt,
  type GrammarAttempt,
} from '../src/lib/grammarLab';

const firstMiss: GrammarAttempt = {
  exerciseId: 'guide-boy', skill: 'dative', answer: 'den', correct: false, usedHint: false,
  firstTry: true, mode: 'guided', dateISO: '2026-12-07',
};

test('the article check allows case and whitespace differences, but rejects another grammatical form', () => {
  assert.equal(checkGrammarAnswer('dative', ' DEM  '), true);
  assert.equal(checkGrammarAnswer('dative', 'den'), false);
  assert.equal(checkGrammarAnswer('accusative', 'dem'), false);
  assert.equal(checkGrammarAnswer('nominative', 'der Tisch'), false);
});

test('a correct retry keeps the original mistake and its review date', () => {
  let progress = recordGrammarAttempt(EMPTY_GRAMMAR_PROGRESS, firstMiss, '2026-12-10');
  const retry = { ...firstMiss, answer: 'dem', correct: true, firstTry: false };
  progress = recordGrammarAttempt(progress, retry, '2026-12-10');
  assert.deepEqual(progress.attempts, [firstMiss, retry]);
  assert.deepEqual(dueGrammarReviews(progress, '2026-12-09'), []);
  assert.deepEqual(dueGrammarReviews(progress, '2026-12-10'), ['dative']);
  const saved = JSON.parse(JSON.stringify(progress));
  assert.deepEqual(saved, progress);
});

test('an assisted review schedules another example, while independent success clears the review', () => {
  const progress = recordGrammarAttempt(EMPTY_GRAMMAR_PROGRESS, firstMiss, '2026-12-10');
  const first = pickGrammarReview(progress, 'dative');
  assert(first.fresh);
  assert.notEqual(first.exercise.id, firstMiss.exerciseId);
  const assisted: GrammarAttempt = {
    ...firstMiss, exerciseId: first.exercise.id, answer: 'dem', correct: true,
    mode: 'review', usedHint: true, dateISO: '2026-12-10',
  };
  const postponed = recordGrammarAttempt(progress, assisted, '2026-12-13');
  const another = pickGrammarReview(postponed, 'dative');
  assert(another.fresh);
  assert.notEqual(another.exercise.id, first.exercise.id);
  assert.deepEqual(dueGrammarReviews(postponed, '2026-12-12'), []);
  assert.deepEqual(dueGrammarReviews(postponed, '2026-12-13'), ['dative']);
  const independent = { ...assisted, exerciseId: another.exercise.id, usedHint: false, dateISO: '2026-12-13' };
  const cleared = recordGrammarAttempt(postponed, independent, '2026-12-16');
  assert.deepEqual(cleared.due, {});
  assert.equal(pickGrammarReview(cleared, 'dative').fresh, false);
});

test('welch- forms keep distinct answers and their own review history', () => {
  for (const form of ['welcher', 'welchen', 'welchem', 'welche', 'welches'] as const) {
    assert(checkGrammarAnswer(`which-${form}`, form.toUpperCase()));
    assert(!checkGrammarAnswer(`which-${form}`, 'welch'));
  }
  assert(!checkGrammarAnswer('which-welches', 'welche'));
  assert(!checkGrammarAnswer('which-welchem', 'welchen'));

  const miss = { ...firstMiss, exerciseId: 'which-guide-bus-dative', skill: 'which-welchem', answer: 'welchen' } as const;
  const progress = recordGrammarAttempt(EMPTY_GRAMMAR_PROGRESS, miss, '2026-12-10');
  assert.deepEqual(dueGrammarReviews(progress, '2026-12-10'), ['which-welchem']);
  const review = pickGrammarReview(progress, 'which-welchem');
  assert(review.fresh);
  assert.equal(review.exercise.skill, 'which-welchem');
  assert.notEqual(review.exercise.id, miss.exerciseId);
  const cleared = recordGrammarAttempt(progress, {
    ...miss, mode: 'review', answer: 'welchem', correct: true,
    exerciseId: review.exercise.id, dateISO: '2026-12-10',
  }, '2026-12-13');
  assert.deepEqual(cleared.due, {});
});
