import type { Article, Card, Drill, DrillOption, NounCard, SentenceCard, VerbCard, VocabCard } from '../data/types';
import { allCards } from '../data/cards';
import { verbs as allVerbs } from '../data/verbs';
import { persons, personForm, impersonalVerb, VERB_DECK, PERSONAL_VERBS } from '../data/verbDeck';
import type { Tense } from '../data/verbPast';
import { grammarDrillsByCardId } from '../data/grammarDrills';
import { escapeRegExp, splitOnWord, shuffle } from './text';

function toOptions(labels: string[]): DrillOption[] {
  return labels.map((label) => ({ id: label, label }));
}

/** Fill-in-the-blank on the conjugated verb form, e.g. "Der Film ___ um 8 Uhr an." */
function buildConjugationDrill(card: VerbCard, tense: Tense = 'present'): Drill | null {
  if (tense === 'past' || card.topicIds.includes(VERB_DECK) || card.topicIds.includes(PERSONAL_VERBS)) {
    const [key, pronoun] = impersonalVerb(card)
      ? ['erSieEs','es'] as const : shuffle([...persons])[0];
    const answer = personForm(card,key,tense);
    const other = [...new Set(persons.map(([k])=>personForm(card,k,tense)))].filter(v => v !== answer);
    const wrong = shuffle(other).slice(0,2);
    if (tense === 'past') wrong[1] = personForm(card,key);
    return {
      id: tense + '-' + card.id + '-' + key, kind: 'conjugation', cardId: card.id,
      promptParts: [pronoun + ' ', ''], cue: (tense === 'past' ? 'Past · ' : '') + card.infinitive + ' · ' + card.translation,
      options: toOptions(shuffle([answer, ...wrong])), correctOptionId: answer,
    };
  }
  if (!card.example) return null;
  const entries = Object.entries(card.conjugation) as [string, string][];
  const uniqueValues = [...new Set(entries.map(([, v]) => v))];

  const correctValue = uniqueValues.find((v) => new RegExp(`\\b${escapeRegExp(v)}\\b`, 'i').test(card.example!.de));
  if (!correctValue) return null;

  const split = splitOnWord(card.example.de, correctValue);
  if (!split) return null;

  const distractors = shuffle(uniqueValues.filter((v) => v !== correctValue)).slice(0, 2);
  if (distractors.length < 2) return null;

  return {
    id: `conj-${card.id}`,
    kind: 'conjugation',
    cardId: card.id,
    promptParts: split,
    options: shuffle([correctValue, ...distractors]).map((label) => ({ id: label, label })),
    correctOptionId: correctValue,
    note: card.stemChangeNote,
  };
}

/** Fill-in-the-blank on the separable prefix at the end of the sentence. */
function buildSeparablePositionDrill(card: VerbCard, prefixPool: string[]): Drill | null {
  if (!card.example || !card.separable || !card.prefix) return null;
  const split = splitOnWord(card.example.de, card.prefix);
  if (!split) return null;

  const otherPrefixes = shuffle([...new Set(prefixPool)].filter((p) => p !== card.prefix)).slice(0, 2);
  if (otherPrefixes.length < 2) return null;

  return {
    id: `sep-${card.id}`,
    kind: 'separable-position',
    cardId: card.id,
    promptParts: split,
    options: shuffle([card.prefix, ...otherPrefixes]).map((label) => ({ id: label, label })),
    correctOptionId: card.prefix,
    cue: card.example.en,
    note: 'The separable prefix goes at the end of the sentence.',
  };
}

/** Fill-in-the-blank on the article, in a neutral nominative carrier sentence. */
function buildArticleDrill(card: NounCard): Drill {
  const others = (['der', 'die', 'das'] as Article[]).filter((a) => a !== card.article);
  return {
    id: `art-${card.id}`,
    kind: 'article',
    cardId: card.id,
    promptParts: ['', ` ${card.word} ist hier.`],
    options: toOptions(shuffle([card.article, ...others])),
    correctOptionId: card.article,
  };
}

const vocabCards = allCards.filter((c): c is VocabCard => c.type === 'vocab');

/**
 * "What does „schon“ mean?" — for words with no grammar to drill (adverbs,
 * adjectives, pronouns, …), so a learner can practise them directly.
 * Wrong options are meanings of other words of the same kind.
 */
function buildMeaningDrill(card: VocabCard): Drill | null {
  const others = vocabCards.filter((c) => c.id !== card.id && c.translation !== card.translation);
  const sameKind = others.filter((c) => c.partOfSpeech === card.partOfSpeech);
  const pool = [...new Set((sameKind.length >= 2 ? sameKind : others).map((c) => c.translation))];
  const distractors = shuffle(pool).slice(0, 2);
  if (distractors.length < 2) return null;
  return {
    id: `meaning-${card.id}`,
    kind: 'meaning',
    cardId: card.id,
    promptParts: [`What does „${card.word}“ mean?`, ''],
    options: toOptions(shuffle([card.translation, ...distractors])),
    correctOptionId: card.translation,
  };
}

const wordsOf = (text: string) => text.match(/\p{L}[\p{L}-]*/gu) ?? [];

/**
 * "Fill the gap" for any sentence with no drill of its own (the A1 bank, script lines,
 * scripts added in the app): the longest word is blanked, and the wrong options are
 * words of a similar length from the same topic's other sentences.
 */
function buildMissingWordDrill(card: SentenceCard): Drill | null {
  const candidates = [...new Set(wordsOf(card.de))].filter((w) => w.length >= 4).sort((a, b) => b.length - a.length);
  for (const target of candidates) {
    const split = splitOnWord(card.de, target);
    if (!split) continue; // e.g. a word starting with an umlaut, which  can't bound
    const pool = new Set<string>();
    for (const other of allCards) {
      if (other.type !== 'sentence' || other.id === card.id) continue;
      if (!other.topicIds.some((t) => card.topicIds.includes(t))) continue;
      for (const w of wordsOf(other.de)) if (w.length >= 4 && w.toLowerCase() !== target.toLowerCase()) pool.add(w);
    }
    const distractors = shuffle([...pool])
      .sort((a, b) => Math.abs(a.length - target.length) - Math.abs(b.length - target.length))
      .slice(0, 2);
    if (distractors.length < 2) return null;
    return {
      id: `gap-${card.id}`,
      kind: 'missing-word',
      cardId: card.id,
      promptParts: split,
      options: toOptions(shuffle([target, ...distractors])),
      correctOptionId: target,
    };
  }
  return null;
}

const SEIN_RULE = 'Most verbs take haben. Verbs of movement or change of state — gehen, fahren, aufstehen, bleiben — take sein.';

/**
 * Perfekt drills, alternating: "Ich ___ nach Berlin gefahren." (haben or sein?) and
 * "Ich habe Wasser ___." (which participle?). The trap options are hand-written per sentence.
 */
function buildPerfektDrill(card: SentenceCard): Drill | null {
  const p = card.perfekt;
  if (!p) return null;
  const askAuxiliary = Math.random() < 0.5;
  if (askAuxiliary) {
    const split = splitOnWord(card.de, p.auxiliary);
    if (split) {
      return {
        id: `aux-${card.id}`,
        kind: 'auxiliary',
        cardId: card.id,
        promptParts: split,
        options: toOptions(shuffle([p.auxiliary, p.wrongAuxiliary])),
        correctOptionId: p.auxiliary,
        note: SEIN_RULE,
      };
    }
  }
  const split = splitOnWord(card.de, p.participle);
  if (!split) return null;
  return {
    id: `part-${card.id}`,
    kind: 'participle',
    cardId: card.id,
    promptParts: split,
    options: toOptions(shuffle([...new Set([p.participle, p.wrongParticiple, p.infinitive])])),
    correctOptionId: p.participle,
  };
}

/**
 * Build a recognition drill for a card, preferring distractors drawn from
 * verbs already seen earlier in the current session (falls back to the
 * full verb set when the session hasn't seen enough yet).
 */
export function generateDrillForCard(card: Card, sessionSeenVerbs: VerbCard[], deck?: Card[], tense: Tense = 'present'): Drill | null {
  if (card.type === 'verb' && tense === 'past') return buildConjugationDrill(card,tense);
  if (deck && (card.type === 'sentence' || card.type === 'vocab')) {
    const meaning = (c: Card) => c.type === 'sentence' ? c.en : c.translation;
    const correct = meaning(card);
    const others = [...new Set(deck.map(meaning))].filter(value => value !== correct);
    return {
      id: 'daily-' + card.id, kind: 'meaning', cardId: card.id,
      promptParts: [card.type === 'sentence' ? card.de : card.word, ''],
      options: toOptions(shuffle([correct,...shuffle(others).slice(0,2)])), correctOptionId: correct,
    };
  }
  if (deck && card.type === 'verb') return buildConjugationDrill(card);
  const handAuthored = grammarDrillsByCardId[card.id];
  if (handAuthored) return handAuthored;
  if (card.type === 'verb') {
    const prefixSource = sessionSeenVerbs.length >= 3 ? sessionSeenVerbs : allVerbs;
    const prefixPool = prefixSource.filter((v) => v.separable && v.prefix).map((v) => v.prefix!);
    // alternate between the two drill kinds so both get practiced
    const preferSeparable = Math.random() < 0.5;
    const separable = card.separable ? buildSeparablePositionDrill(card, prefixPool) : null;
    const conjugation = buildConjugationDrill(card);
    if (preferSeparable && separable) return separable;
    return conjugation ?? separable;
  }
  if (card.type === 'noun') {
    return buildArticleDrill(card);
  }
  if (card.type === 'vocab') {
    return buildMeaningDrill(card);
  }
  if (card.type === 'sentence' && card.perfekt) {
    return buildPerfektDrill(card);
  }
  if (card.type === 'sentence') {
    return buildMissingWordDrill(card);
  }
  return null;
}
