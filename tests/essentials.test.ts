import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { test } from 'node:test';
import { essentialsAudioTexts, germanYearParts } from '../src/data/essentials';
import { audioKeyForText } from '../src/lib/text';

test('German years use hundreds from 1100 through 1999 and thousands from 2000', () => {
  assert.deepEqual(germanYearParts(2000), ['zweitausend']);
  assert.deepEqual(germanYearParts(1954), ['neunzehnhundert', 'vierundfünfzig']);
  assert.deepEqual(germanYearParts(1738), ['siebzehnhundert', 'achtunddreißig']);
  assert.deepEqual(germanYearParts(1888), ['achtzehnhundert', 'achtundachtzig']);
  assert.deepEqual(germanYearParts(1100), ['elfhundert']);
  assert.deepEqual(germanYearParts(1905), ['neunzehnhundert', 'fünf']);
  assert.deepEqual(germanYearParts(2026), ['zweitausend', 'sechsundzwanzig']);
  assert.deepEqual(germanYearParts(1000), ['eintausend']);
});

test('The year builder rejects values outside its whole-year range', () => {
  for (const year of [0, -1, 1900.5, 10000, Number.NaN]) {
    assert.deepEqual(germanYearParts(year), []);
  }
});

test('Every essentials reference and practice item has bundled audio', () => {
  for (const text of new Set(essentialsAudioTexts)) {
    assert.ok(existsSync(new URL(`../public/audio/${audioKeyForText(text)}.mp3`, import.meta.url)), text);
  }
});
