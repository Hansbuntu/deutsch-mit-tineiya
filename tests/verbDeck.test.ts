import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { allCards, cardsForTopic } from '../src/data/cards';
import { topics } from '../src/data/topics';
import { VERB_DECK, PERSONAL_VERBS, persons, personForm, impersonalVerb } from '../src/data/verbDeck';
import { pastByVerb } from '../src/data/verbPast';
import { verbs } from '../src/data/verbs';
import { audioKeyForText, speakableText } from '../src/lib/text';
import { generateDrillForCard } from '../src/lib/drills';

const common = cardsForTopic(VERB_DECK);
const personal = cardsForTopic(PERSONAL_VERBS);
const deck = [...common,...personal];
test('the verb deck reuses word progress and gives six present forms and a valid quiz', () => {
  assert.equal(common.length,100);
  assert.equal(personal.length,35);
  assert.equal(new Set(deck.map(speakableText)).size,135);
  assert.deepEqual(common.map(c=>c.id),allCards.filter(c=>c.source==='frequency-list' && c.partOfSpeech==='verb')
    .sort((a,b)=>a.frequencyRank!-b.frequencyRank!).slice(0,100).map(c=>c.id));
  for(const card of deck) {
    assert.equal(allCards.filter(c=>c.id===card.id).length,1);
    assert.ok(card.type==='verb' && card.translation && card.example?.de && card.example.en);
    for(const [key] of persons) assert.ok(card.conjugation[key],card.infinitive);
    const quiz = generateDrillForCard(card,[],deck);
    assert.ok(quiz && quiz.kind==='conjugation');
    const person = impersonalVerb(card) ? persons[2] : persons.find(([,label]) => label===quiz.promptParts[0].trim());
    assert.ok(person);
    assert.equal(quiz.correctOptionId,personForm(card,person[0]));
    assert.equal(new Set(quiz.options.map(o=>o.label)).size,3);
    assert.ok(quiz.options.some(o=>o.id===quiz.correctOptionId));
  }
});
test('irregular, regular, separable and extended endings are displayed with their subject',()=>{
  for(const [verb, du] of Object.entries({'sich freuen':'freust dich',hochladen:'lädst hoch',aufnehmen:'nimmst auf',fahren:'fährst',sprechen:'sprichst',sein:'bist',antworten:'antwortest',
    liefern:'lieferst',nehmen:'nimmst',lernen:'lernst',aufstehen:'stehst auf',fangen:'fängst'})){
    const card = [...deck,...verbs].find(c=>c.type==='verb' && c.infinitive===verb);
    assert.ok(card?.type==='verb');
    assert.equal(personForm(card,'du'),du);
  }
});
test('all seven decks have audio, unique cards and usable quizzes',()=>{
  const cards = new Set<string>();
  const decks = topics.filter(t=>t.group==='flashcards');
  assert.equal(decks.length,7);
  for(const topic of decks){
    const items=cardsForTopic(topic.id);
    if(topic.id.startsWith('daily-')) assert.equal(items.length,20);
    for(const card of items){
      assert.ok(!cards.has(card.id),card.id);
      cards.add(card.id);
      const quiz = generateDrillForCard(card,[],items);
      assert.ok(quiz?.options.some(o=>o.id===quiz.correctOptionId),card.id);
      for(const text of [speakableText(card),card.example?.de]) if(text)
        assert.ok(existsSync('public/audio/'+audioKeyForText(text)+'.mp3'),text);
    }
  }
  assert.equal(cards.size,235);
});

test('past tense is available for every verb, with a recorded example and a matching quiz',()=>{
  for(const card of [...deck,...allCards.filter(c=>c.type==='verb')]){
    assert.ok(card.type==='verb');
    const past=pastByVerb[card.infinitive];
    assert.ok(past?.example.en,card.infinitive);
    assert.ok(existsSync('public/audio/'+audioKeyForText(past.example.de)+'.mp3'),past.example.de);
    assert.ok(past.example.de.includes(past.ending || 'wollte'));
    for (const [key] of persons) {
      const form=personForm(card,key,'past');
      assert.notEqual(form,personForm(card,key));
      assert.ok(form && !form.includes('undefined'));
    }
    const quiz=generateDrillForCard(card,[],deck,'past');
    assert.ok(quiz?.cue?.startsWith('Past · '));
    const person=impersonalVerb(card) ? persons[2] : persons.find(([,label]) => label===quiz.promptParts[0].trim());
    assert.ok(person);
    assert.equal(quiz.correctOptionId,personForm(card,person[0],'past'));
    assert.equal(new Set(quiz.options.map(o=>o.label)).size,3);
    assert.ok(quiz.options.some(o=>o.id===quiz.correctOptionId));
  }
});

test('past forms keep prefixes attached, pronouns in order and modal pairs together',()=>{
  const examples = {gehen:'bist gegangen',sein:'bist gewesen',sprechen:'hast gesprochen',
    'sich erinnern':'hast dich erinnert',hochladen:'hast hochgeladen',aufstehen:'bist aufgestanden',
    müssen:'hast arbeiten müssen',möchten:'wolltest',fotografieren:'hast fotografiert'};
  for (const [verb, du] of Object.entries(examples)){
    const card=deck.find(c=>c.type==='verb' && c.infinitive===verb);
    assert.ok(card?.type==='verb');
    assert.equal(personForm(card,'du','past'),du);
  }
});
