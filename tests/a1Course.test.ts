import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { test } from 'node:test';
import { A1_CHECKPOINTS, A1_UNITS, A1_UNIT_IDS, a1AudioTexts, type A1Question } from '../src/data/a1Course';
import {
  a1CompletedCount, a1HomePick, a1NextCheckpoint, a1NextUnit, EMPTY_A1_PROGRESS, isA1Correct, scoreA1Checkpoint,
} from '../src/lib/a1Course';
import { audioKeyForText } from '../src/lib/text';

const rightAnswer = (question: A1Question) =>
  question.kind === 'write' ? question.answers[0] : String(question.correct);

test('Home moves through incomplete A1 lessons before offering the checkpoint', () => {
  const first = A1_UNIT_IDS[0];
  const second = A1_UNIT_IDS[1];
  assert.equal(a1NextUnit(EMPTY_A1_PROGRESS), first);
  assert.equal(a1HomePick({ lessons: { [first]: 1 } }).action, 'Resume lesson');
  assert.equal(a1NextUnit({ lessons: { [first]: A1_UNITS[first].questions.length } }), second);
  const progress = { lessons: Object.fromEntries(A1_UNIT_IDS.map((id) => [id, A1_UNITS[id].questions.length])) };
  assert.equal(a1CompletedCount(progress), A1_UNIT_IDS.length);
  assert.equal(a1HomePick(progress).to, '/a1/checkpoint');
});

test('The checkpoint requires the total score and a minimum in each skill', () => {
  const questions = A1_CHECKPOINTS[0];
  const answers = questions.map(rightAnswer);
  assert.equal(scoreA1Checkpoint({ version: 0, answers: answers.slice(0, -1) }), null);
  assert.equal(scoreA1Checkpoint({ version: 0, answers })?.passed, true);

  const wrong = (index: number) => questions[index].kind === 'write' ? 'wrong' : String((Number(answers[index]) + 1) % 3);
  const attemptWith = (...indices: number[]) => scoreA1Checkpoint({
    version: 0,
    answers: answers.map((value, i) => indices.includes(i) ? wrong(i) : value),
  });
  assert.equal(attemptWith(0, 4, 8)?.passed, true);
  assert.equal(attemptWith(0, 1, 4, 8)?.passed, false);
  const missedListening = attemptWith(0, 1, 2);
  assert.equal(missedListening?.total, 9);
  assert.equal(missedListening?.bySkill.listen, 1);
  assert.equal(missedListening?.passed, false);
});

test('A retake starts without answers and moves to the alternate checkpoint', () => {
  assert.deepEqual(a1NextCheckpoint(EMPTY_A1_PROGRESS), { version: 0, answers: [] });
  const lastAttempt = { version: 0, answers: A1_CHECKPOINTS[0].map(rightAnswer) };
  assert.deepEqual(a1NextCheckpoint({ ...EMPTY_A1_PROGRESS, lastAttempt }), { version: 1, answers: [] });
  assert.deepEqual(a1NextCheckpoint({ ...EMPTY_A1_PROGRESS, lastAttempt: { version: 1, answers: [] } }), { version: 0, answers: [] });
});

test('Written answers accept authored alternatives without converting digits to words', () => {
  const introduction = A1_UNITS.hello.questions[2];
  assert.ok(isA1Correct(introduction, '  HEISSE! '));
  assert.ok(isA1Correct(introduction, 'heiße'));
  assert.ok(!isA1Correct(introduction, 'heißen'));
  const number = A1_UNITS['numbers-time'].questions[2];
  assert.ok(isA1Correct(number, 'sechzehn'));
  assert.ok(!isA1Correct(number, '16'));
});

test('Every A1 audio prompt has a bundled clip', () => {
  for (const text of a1AudioTexts) {
    assert.ok(existsSync(new URL(`../public/audio/${audioKeyForText(text)}.mp3`, import.meta.url)), text);
  }
});
