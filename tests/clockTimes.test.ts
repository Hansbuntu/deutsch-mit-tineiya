import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { test } from 'node:test';
import { readClockTime, timeAudioTexts } from '../src/data/clockTimes';
import { audioKeyForText } from '../src/lib/text';

test('Clock times distinguish 24-hour schedules from everyday speech', () => {
  assert.deepEqual(readClockTime('19:30'), {
    hour: 19, minute: 30, schedule: 'neunzehn Uhr dreißig', everyday: 'halb acht',
  });
  assert.equal(readClockTime('07:15')?.everyday, 'Viertel nach sieben');
  assert.equal(readClockTime('07:45')?.everyday, 'Viertel vor acht');
  assert.equal(readClockTime('14:25')?.everyday, 'fünf vor halb drei');
  assert.equal(readClockTime('18:35')?.everyday, 'fünf nach halb sieben');
  assert.equal(readClockTime('12:15')?.everyday, 'Viertel nach zwölf');
  assert.equal(readClockTime('12:59')?.everyday, 'eine Minute vor eins');
  assert.equal(readClockTime('23:30')?.everyday, 'halb zwölf');
  assert.equal(readClockTime('00:00')?.schedule, 'null Uhr');
  assert.equal(readClockTime('01:05')?.schedule, 'ein Uhr fünf');
  assert.equal(readClockTime('13:00')?.everyday, 'ein Uhr');
});

test('The clock accepts only valid hours and minutes', () => {
  for (const value of ['', '07', '7:15', '24:00', '10:60', '08:00:30']) {
    assert.equal(readClockTime(value), null);
  }
});

test('All clock examples, phrases, and practice answers include bundled audio', () => {
  for (const text of timeAudioTexts) {
    assert.ok(existsSync(new URL(`../public/audio/${audioKeyForText(text)}.mp3`, import.meta.url)), text);
  }
});
