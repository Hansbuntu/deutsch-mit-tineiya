import type { Card } from './types';
import { verbs } from './verbs';
import { curatedCards } from './nouns';
import { frequencyWords } from './frequencyWords';
import { tiktokVocab } from './tiktokVocab';
import { coreSentences } from './coreSentences';
import { a1Sentences } from './a1Sentences';
import { passageSentences } from './passageSentences';
import { perfektSentences } from './perfekt';
import { extraVerbs, verbFor, VERB_DECK, PERSONAL_VERBS } from './verbDeck';
import { dailyPhrases, dailyWords } from './everyday';

export const allCards: Card[] = [
  ...verbs,
  ...curatedCards,
  ...frequencyWords,
  ...tiktokVocab,
  ...coreSentences,
  ...a1Sentences,
  ...passageSentences,
  ...perfektSentences,
  ...extraVerbs,
  ...dailyPhrases,
];

export const cardById = (id: string): Card | undefined => allCards.find((c) => c.id === id);

// Share progress with the word list while keeping its original meaning drills.
const flashcards = new Map<string, Card[]>([[VERB_DECK, []], [PERSONAL_VERBS, []]]);
for (const card of allCards) {
  const verb = verbFor(card);
  if (verb) for (const id of verb.topicIds) flashcards.get(id)?.push(verb);
}
for (const [id,words] of Object.entries(dailyWords)) {
  flashcards.set(id, frequencyWords.filter(c => words.includes(c.word)));
}
export const cardsForTopic = (topicId: string): Card[] =>
  flashcards.get(topicId) ?? allCards.filter(c => c.topicIds.includes(topicId));

export const FREQUENCY_LIST_TARGET = 1000;
