import assert from 'node:assert/strict';
import { test } from 'node:test';
import { gradeCard, practiseCard, practisedOn, seeCard } from '../src/lib/cardProgress';
import { matchesModelAnswer, wordDiff } from '../src/lib/practice';

test('the model check rejects changed articles, times and negation', () => {
  assert(!matchesModelAnswer('Ich helfe dem Mann jeden Morgen.', 'Ich helfe den Mann jeden Morgen.'));
  assert(!matchesModelAnswer('Wir treffen uns am Samstag um fünf Uhr.', 'Wir treffen uns am Samstag um sechs Uhr.'));
  assert(!matchesModelAnswer('Ich habe keine Zeit.', 'Ich habe Zeit.'));
  assert(!matchesModelAnswer('Ich mache die Tür zu.', 'Ich mache die Tür auf.'));
});

test('clock digits, capitalization, unicode and punctuation normalize on both sides', () => {
  assert(matchesModelAnswer('Ich stehe um sieben Uhr auf.', 'ich stehe um 7:00 auf'));
  assert(matchesModelAnswer('Ich fahre um 7 Uhr.', 'Ich fahre um sieben Uhr.'));
  assert(matchesModelAnswer('Fünf!', 'fu\u0308nf'));
  assert(wordDiff('Ich fahre um 7 Uhr.', 'Ich fahre um sieben Uhr.').exact);
});

function after(date: string) {
  return (n: number) => {
    const day = new Date(date + 'T12:00:00Z');
    day.setUTCDate(day.getUTCDate() + n);
    return day.toISOString().slice(0, 10);
  };
}

test('seeing a card leaves practice empty until there is an attempt', () => {
  const opened = seeCard(undefined, '2026-12-07', '2026-12-08');
  assert.equal(practisedOn(opened), undefined);
  const attempted = practiseCard(opened, '2026-12-07', '2026-12-08');
  assert.equal(practisedOn(attempted), '2026-12-07');
  assert.equal(attempted.lastCorrect, undefined);
  assert.equal(attempted.reviewedISO, undefined);
});

test('an independent recall requires a due review on a later day', () => {
  const today = '2026-12-07';
  const tomorrow = '2026-12-08';
  const opened = seeCard(undefined, today, tomorrow);
  const miss = gradeCard(opened, false, 'practice', today, after(today));
  const repeat = gradeCard(miss, true, 'review', today, after(today));
  assert.equal(repeat.reviewedISO, undefined);
  const retry = gradeCard(miss, true, 'retry', today, after(today));
  assert.equal(retry.lastCorrect, false);
  assert.equal(retry.correctCount, 0);
  assert.equal(retry.dueISO, tomorrow);
  const later = gradeCard(retry, true, 'review', tomorrow, after(tomorrow));
  assert.equal(later.reviewedISO, tomorrow);
  assert.equal(later.lastCorrect, true);
});

test('older answer history keeps its practice date when a card is seen again', () => {
  const old = { seenCount: 3, correctCount: 2, lastSeenISO: '2026-12-07', learned: true };
  const seenAgain = seeCard(old, '2026-12-10', '2026-12-11');
  assert.equal(practisedOn(seenAgain), '2026-12-07');
  assert.equal(seenAgain.reviewedISO, undefined);
  assert.equal(seenAgain.learned, true);
});
