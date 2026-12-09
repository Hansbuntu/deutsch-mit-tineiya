import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { test } from 'node:test';
import { contactExamples, contactQuestions, everydayNumberAudio, isNumberAnswerCorrect, priceExamples, priceQuestions } from '../src/data/everydayNumbers';
import { audioKeyForText } from '../src/lib/text';

test('Contact numbers are compared as digits and preserve leading zeroes', () => {
  assert.equal(isNumberAnswerCorrect(contactQuestions[0], '01067'), true);
  assert.equal(isNumberAnswerCorrect(contactQuestions[0], '1067'), false);
  assert.equal(isNumberAnswerCorrect(contactExamples[0], '(030) 23125-047'), true);
  assert.equal(isNumberAnswerCorrect(contactExamples[0], '030 23125 407'), false);
});

test('Prices accept decimal commas and points and distinguish euros from cents', () => {
  const example = priceExamples[2];
  for (const value of ['3,50', '3.50', '3,5', '€ 3.50', '3,50 €']) {
    assert.equal(isNumberAnswerCorrect(example, value), true, value);
  }
  for (const value of ['350', '3.05', '3,500', '3,50 USD', '3,50 not sure']) {
    assert.equal(isNumberAnswerCorrect(example, value), false, value);
  }
  assert.equal(isNumberAnswerCorrect(priceQuestions[2], '0,85'), true);
  assert.equal(isNumberAnswerCorrect(priceQuestions[2], '85'), false);
  assert.equal(priceQuestions[3].spoken, 'zwölf Euro und fünf Cent');
});

test('The contact and price examples include bundled pronunciation', () => {
  for (const text of everydayNumberAudio) {
    assert.ok(existsSync(new URL(`../public/audio/${audioKeyForText(text)}.mp3`, import.meta.url)), text);
  }
});
