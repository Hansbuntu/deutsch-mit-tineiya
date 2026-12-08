import type { Card } from '../data/types';
import { normalizeText } from './voice';
import { spellOutNumbers, type NumberLang } from './numbers';

export type PracticeDirection = 'en-to-de' | 'de-to-en';

export interface Sentence {
  de: string;
  en: string;
}

/**
 * The full German/English sentence pair for a card, if it has one —
 * SentenceCards trivially do; a Noun/Verb/Vocab card counts only if it
 * carries a hand-written `example` (the bare word + translation don't
 * count as a "sentence"). Cards without either (most of the bulk
 * frequency-word pool) return null and should be excluded anywhere a full
 * sentence is required, e.g. the practice generator.
 */
export function sentenceOf(card: Card): Sentence | null {
  if (card.type === 'sentence') return { de: card.de, en: card.en };
  if (card.example) return { de: card.example.de, en: card.example.en };
  return null;
}

/** The prompt shown and the answer expected, given a practice direction — always a full sentence. */
export function promptAndAnswer(card: Card, direction: PracticeDirection): { prompt: string; answer: string } | null {
  const sentence = sentenceOf(card);
  if (!sentence) return null;
  return direction === 'en-to-de' ? { prompt: sentence.en, answer: sentence.de } : { prompt: sentence.de, answer: sentence.en };
}

export interface DiffToken {
  text: string;
  matched: boolean;
}

export interface WordDiff {
  expected: DiffToken[];
  typed: DiffToken[];
  /** Every expected word was said/typed, and nothing extra — a strict word-for-word match. */
  exact: boolean;
}

/**
 * Word-level diff between the expected answer and what the learner typed
 * or said, via longest-common-subsequence over normalized word tokens —
 * shows which words landed, which were missed, and what was said instead,
 * including which particular grammatical form differs.
 */
export function wordDiff(expectedRaw: string, typedRaw: string, lang: NumberLang = 'de', expandExpectedNumbers = true): WordDiff {
  const expected = expandExpectedNumbers ? spellOutNumbers(expectedRaw, lang) : expectedRaw;
  const expectedDisplay = expected.trim().split(/\s+/).filter(Boolean);
  const typedDisplay = spellOutNumbers(typedRaw, lang).trim().split(/\s+/).filter(Boolean);
  const expectedNorm = expectedDisplay.map((w) => normalizeText(w, lang));
  const typedNorm = typedDisplay.map((w) => normalizeText(w, lang));

  const n = expectedNorm.length;
  const m = typedNorm.length;
  const dp: number[][] = Array.from({ length: n + 1 }, () => Array.from({ length: m + 1 }, () => 0));
  for (let i = n - 1; i >= 0; i--) {
    for (let j = m - 1; j >= 0; j--) {
      dp[i][j] = expectedNorm[i] === typedNorm[j] ? dp[i + 1][j + 1] + 1 : Math.max(dp[i + 1][j], dp[i][j + 1]);
    }
  }

  const expectedMatched = Array.from({ length: n }, () => false);
  const typedMatched = Array.from({ length: m }, () => false);
  let i = 0;
  let j = 0;
  while (i < n && j < m) {
    if (expectedNorm[i] === typedNorm[j]) {
      expectedMatched[i] = true;
      typedMatched[j] = true;
      i++;
      j++;
    } else if (dp[i + 1][j] >= dp[i][j + 1]) {
      i++;
    } else {
      j++;
    }
  }

  return {
    expected: expectedDisplay.map((text, idx) => ({ text, matched: expectedMatched[idx] })),
    typed: typedDisplay.map((text, idx) => ({ text, matched: typedMatched[idx] })),
    exact: expectedMatched.every(Boolean) && typedMatched.every(Boolean),
  };
}

/** The Generator accepts small differences in a typed or dictated answer. */
export function isCloseEnough(expected: string, actual: string, lang: NumberLang): boolean {
  const a = normalizeText(expected, lang);
  const b = normalizeText(actual, lang);
  if (a === b) return true;

  const distance = Array.from({ length: a.length + 1 }, () => Array.from({ length: b.length + 1 }, () => 0));
  for (let i = 0; i <= a.length; i++) distance[i][0] = i;
  for (let j = 0; j <= b.length; j++) distance[0][j] = j;
  for (let i = 1; i <= a.length; i++) {
    for (let j = 1; j <= b.length; j++) {
      const substitution = a[i - 1] === b[j - 1] ? 0 : 1;
      distance[i][j] = Math.min(distance[i - 1][j] + 1, distance[i][j - 1] + 1, distance[i - 1][j - 1] + substitution);
    }
  }
  return 1 - distance[a.length][b.length] / Math.max(a.length, b.length) >= 0.9;
}

/** A model match allows number formatting and punctuation, while preserving the actual words. */
export function matchesModelAnswer(expected: string, actual: string, lang: NumberLang = 'de'): boolean {
  const answered = normalizeText(actual, lang);
  return answered.length > 0 && normalizeText(expected, lang) === answered;
}
