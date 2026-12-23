import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { test } from 'node:test';
import { frames, labAudio, people, pictures, switches, unmark, verbRows } from '../src/data/language';
import { passages } from '../src/data/passages';
import { dictationLines } from '../src/data/dictation';
import { courseAudio } from '../src/data/course';
import { lookup, readerAudio, readerWords, sentences, stories } from '../src/data/reader';
import { checkReply } from '../src/lib/patternAnswer';
import { wordDiff } from '../src/lib/practice';
import { audioKeyForText } from '../src/lib/text';

test('every built-in passage and story retains its text and has a lookup for every word', () => {
  for (const { paragraphs } of [...passages, ...stories]) {
    for (const paragraph of paragraphs) {
      assert.equal(sentences(paragraph).join(''), paragraph);
      for (const sentence of sentences(paragraph)) {
        for (const word of readerWords(sentence)) {
          const entry = lookup(word, sentence.trim(), []);
          assert.ok(entry?.every(Boolean), word + ' in ' + sentence);
        }
      }
    }
  }
  assert.equal(lookup('auf','Ich stehe auf.',[])?.[0], 'aufstehen');
  assert.equal(lookup('Auf','Auf dem Tisch sind Bücher.',[])?.[0], 'auf');
  assert.equal(lookup('Morgen','Jeden Morgen stehe ich auf.',[])?.[1], 'morning');
  assert.equal(lookup('Morgen','Morgen ist ein neuer Tag.',[])?.[1], 'tomorrow');
  assert.equal(lookup('Leben','Das ist mein Leben.',[])?.[0], 'das Leben');
  assert.equal(lookup('leben','Ich möchte dort leben.',[])?.[0], 'leben');
  assert.equal(lookup('Bücher','Meine Bücher sind hier.',[])?.[1], 'books');
});

test('reader, lab and picture exercise prompts have local audio', () => {
  for (const text of new Set([...readerAudio,...labAudio])) {
    assert.ok(text && existsSync('public/audio/' + audioKeyForText(text) + '.mp3'),text);
  }
});

test('all verb forms and changes support practice, including separable and irregular verbs', () => {
  assert.equal(verbRows.length,27);
  for (const row of verbRows) {
    assert.equal(row.forms.length,people.length);
    assert.ok(new Set(row.forms).size >= 3);
    assert.ok(row.forms.every(form => form && !form.includes('undefined')));
  }
  assert.equal(verbRows.find(r => r.verb === 'abfahren')?.forms[1], 'fährst ab');
  assert.equal(verbRows.find(r => r.verb === 'nehmen')?.forms[2], 'nimmt');
  for (const frame of frames) {
    assert.equal(frame.changes.length,switches.length);
    for (const [de,en] of frame.changes) {
      const model = unmark(de);
      assert.ok(checkReply([frame.title,en,model],model.replace(/[.,?!]/g,'')).correct);
      assert.notEqual(model,frame.base[0]);
      assert.ok(de.includes('*') && de.split('*').length % 2 === 1);
    }
  }
});

test('each level has distinct picture answers, follow-ups and comprehension questions', () => {
  for (const level of ['a1','a2'] as const) {
    assert.ok(pictures[level].length >= 8);
    for (const item of pictures[level]) {
      assert.equal(new Set([item.answer,...item.wrong]).size,3);
      assert.ok(item.follow && item.model && item.question !== item.follow);
    }
    for (const story of stories.filter(s => s.level === level)) {
      assert.ok(story.options[story.answer]);
      assert.equal(new Set(story.options).size,3);
    }
  }
});

test('dictation identifies missing endings, omitted prefixes and extra words', () => {
  const line = 'Ich stehe um sieben Uhr auf.';
  assert.ok(wordDiff(line, 'ich stehe um 7 Uhr auf').exact);
  const result = wordDiff(line,'Ich steht um sieben Uhr heute.');
  assert.ok(!result.exact);
  assert.deepEqual(result.expected.filter(t => !t.matched).map(t => t.text),['stehe','auf.']);
  assert.deepEqual(result.typed.filter(t => !t.matched).map(t => t.text),['steht','heute.']);
});

test('each level begins with three rounds of fresh dictation with audio and a grammar tip', () => {
  const known = new Set(courseAudio);
  for (const lines of Object.values(dictationLines)) {
    assert.equal(lines.length,15);
    for (const {de,en,rule} of lines) {
      assert.ok(en && rule && !known.has(de),de);
      assert.ok(existsSync('public/audio/' + audioKeyForText(de) + '.mp3'),de);
      known.add(de);
    }
  }
});
