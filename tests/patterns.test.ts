import { test } from 'node:test';
import assert from 'node:assert/strict';
import { statSync } from 'node:fs';
import { A1_UNIT_IDS } from '../src/data/a1Course';
import { A2_LESSON_IDS } from '../src/data/a2Lessons';
import { patterns, patternAudio, exampleText } from '../src/data/patterns';
import { audioKeyForText } from '../src/lib/text';
import { checkReply } from '../src/lib/patternAnswer';
import { duePatterns, finishPattern } from '../src/lib/patternProgress';

test('every lesson has a contrast, distinct terms and a new situation for delayed recall', () => {
  assert.deepEqual(Object.keys(patterns).sort(), [...A1_UNIT_IDS, ...A2_LESSON_IDS].sort());
  for (const pattern of Object.values(patterns)) {
    assert.equal(new Set(pattern.examples.map(exampleText)).size, 2);
    assert.equal(new Set(pattern.terms.map(t => t[0])).size, 3);
    const [gap, , answer, ...distractors] = pattern.contrast;
    assert.equal(gap.split('___').length, 2);
    assert.equal(new Set([answer, ...distractors.map(d => d[0])]).size, 3);
    assert.ok(distractors.every(d => d[1]));
    assert.notEqual(pattern.replies[0][2], pattern.replies[1][2]);
    for (const reply of pattern.replies) {
      for (const model of reply.slice(2)) assert.equal(checkReply(reply, model).correct, true);
      assert.equal(checkReply(reply, reply[2].replace(/[.,?!]/g, '')).correct, true);
      assert.equal(checkReply(reply, '').correct, false);
    }
  }
});

test('all pattern audio is bundled', () => {
  for (const text of patternAudio) {
    const file = new URL('../public/audio/' + audioKeyForText(text) + '.mp3', import.meta.url);
    assert.ok(statSync(file).size > 1000, text);
  }
});

test('answers accept number and keyboard variants, but flag missing endings, negation and word order', () => {
  assert.ok(checkReply(patterns.hello.replies[0], 'wie heisst ihr').correct);
  assert.ok(checkReply(patterns['booking-an-appointment'].replies[0], 'Koennten Sie den Termin bestaetigen?').correct);
  assert.ok(checkReply(patterns['daily-life'].replies[1], 'Um 8 Uhr stehe ich auf.').correct);
  const swap = checkReply(patterns['daily-life'].replies[1], 'Um acht Uhr ich stehe auf.');
  assert.equal(swap.prefix, 3);
  assert.match(swap.hint!, /position 4.*later/);
  assert.match(checkReply(patterns['food-shopping'].replies[0], 'Ich möchte ein Tee bitte').hint!, /ending/);
  assert.equal(checkReply(patterns['food-shopping'].replies[0], 'Ich möchte ein Tee bitte').correct, false);
  assert.equal(checkReply(patterns.messages.replies[0], 'Ich kann heute anrufen').correct, false);
});

test('later review alternates the reply, preserves the A2 gate and reschedules help for tomorrow', () => {
  const first = finishPattern(undefined, '2026-12-31', true);
  assert.equal(first.dueISO, '2027-01-01');
  assert.equal(first.nextReply, 1);
  assert.equal(first, finishPattern(first, '2026-12-31', true));
  const records = { hello: first, 'after-mein-tag': first };
  assert.deepEqual(duePatterns(records, '2026-12-31', true), []);
  assert.deepEqual(duePatterns(records, '2027-01-01', false), ['hello']);
  assert.deepEqual(duePatterns(records, '2027-01-01', true), ['hello', 'after-mein-tag']);
  const later = finishPattern(first, '2027-01-01', true);
  assert.equal(later.nextReply, 0);
  assert.equal(later.dueISO, '2027-01-04');
  assert.equal(finishPattern(later, '2027-01-04', false).dueISO, '2027-01-05');
});
