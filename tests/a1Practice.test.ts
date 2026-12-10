import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { test } from 'node:test';
import { a1PracticeAudio, casePractice, dialogues, freshListening, modalPractice } from '../src/data/a1Practice';
import { audioKeyForText } from '../src/lib/text';

test('Every conversation reply either advances to a real turn or offers a retry hint', () => {
  for (const { turns } of dialogues) {
    const visited = new Set<string>();
    function walk(id: string, previous: string[]) {
      assert.ok(!previous.includes(id), 'A valid reply must progress to a new turn');
      visited.add(id);
      const turn = turns[id];
      assert.ok(turn, id);
      if (!turn.replies) return;
      assert.ok(turn.replies.some((reply) => reply.next), id);
      for (const reply of turn.replies) {
        if (reply.next) walk(reply.next, [...previous, id]);
        else assert.ok(reply.hint, reply.de);
      }
    }
    walk('start', []);
    assert.equal(visited.size, Object.keys(turns).length);
  }
});

test('Every choice has a valid answer and feedback', () => {
  for (const item of [...casePractice, ...modalPractice, ...freshListening]) {
    assert.ok(item.options[item.correct]);
    assert.ok(item.reason);
  }
});

test('Fresh listening uses two bundled German voices and every practice clip ships with the app', () => {
  assert.deepEqual(new Set(freshListening.map(({ voice }) => voice)), new Set(['kerstin', 'thorsten']));
  for (const text of a1PracticeAudio.keys()) {
    assert.ok(existsSync(new URL(`../public/audio/${audioKeyForText(text)}.mp3`, import.meta.url)), text);
  }
});
