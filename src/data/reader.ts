import type { Card } from './types';
import { passages } from './passages';
import { numberToWords } from '../lib/numbers';

export const stories = [
  { id: 'breakfast', title: 'Ein Morgen in Accra', level: 'a1',
    paragraphs: ['Ich wohne in Accra. Heute stehe ich um acht Uhr auf. Ich esse Brot und Käse. Ich trinke Wasser.', 'Danach fahre ich mit dem Bus zur Arbeit. Am Abend höre ich Musik.'],
    question: 'Wie fahre ich zur Arbeit?', options: ['Mit dem Bus', 'Mit dem Auto', 'Mit dem Fahrrad'], answer: 0 },
  { id: 'studio', title: 'Mein kleiner Tisch', level: 'a1',
    paragraphs: ['In meinem Zimmer ist ein kleiner Tisch. Auf dem Tisch sind meine Kamera und meine Bücher.', 'Ich sitze hier und male. Manchmal schreibe ich auch.'],
    question: 'Wo ist die Kamera?', options: ['Im Bus', 'Auf dem Tisch', 'Im Badezimmer'], answer: 1 },
  { id: 'gallery', title: 'Bilder für morgen', level: 'a2',
    paragraphs: ['Morgen möchte ich meine Bilder zeigen. Heute habe ich viel Zeit in meinem Zimmer verbracht, weil ich noch ein Bild malen wollte.', 'Jetzt ist das Bild fertig. Ich freue mich, weil meine Schwester morgen kommt.'],
    question: 'Warum freue ich mich?', options: ['Ich fahre nach Berlin.', 'Ich habe eine Kamera.', 'Meine Schwester kommt.'], answer: 2 },
  { id: 'trip', title: 'Ein neuer Plan', level: 'a2',
    paragraphs: ['Eigentlich wollte ich heute mit dem Bus nach Hause fahren. Aber der Bus hatte Verspätung. Deshalb bin ich zu Fuß nach Hause gegangen.', 'Auf dem Weg habe ich viele Fotos gemacht. Jetzt habe ich eine neue Idee für ein Bild.'],
    question: 'Warum bin ich zu Fuß gegangen?', options: ['Der Bus war zu spät.', 'Ich hatte keine Kamera.', 'Ich wollte Musik hören.'], answer: 0 },
];

export const tokenPattern = /([\p{L}\p{M}\d]+(?:[-’'][\p{L}\p{M}\d]+)*)/gu;
export function readerWords(text: string) {
  return text.split(tokenPattern).filter((_, i) => i % 2 === 1);
}

export function sentences(text: string) {
  return text.split(/(?<=[.!?…])(?=\s)/u);
}

export const readerAudio = [...stories,...passages].flatMap(item => item.paragraphs.flatMap(text =>
  [...sentences(text).map(s => s.trim()), ...readerWords(text)]));
export type Entry = [base: string, meaning: string, role: string];

const entries = new Map<string, Entry>();
function add(form: string, base: string, en: string, role: string) {
  entries.set(form.toLowerCase(), [base, en, role]);
}

const nouns: [string, string, string?][] = [
  ['der Abend','evening'], ['die Arbeit','work'], ['das Badezimmer','bathroom'], ['das Bett','bed'],
  ['das Bild','picture','Bilder'], ['das Brot','bread'], ['der Bus','bus'], ['das Buch','book','Bücher'],
  ['das Ding','thing','Dinge'], ['der Film','film'], ['das Foto','photo','Fotos'], ['die Freizeit','free time'],
  ['das Gesicht','face'], ['das Handy','mobile phone'], ['das Haus','house','Häuser'], ['die Idee','idea','Ideen'],
  ['das Jahr','year','Jahre'], ['der Kaffee','coffee'], ['die Kamera','camera'], ['der Kollege','colleague','Kollegen'],
  ['die Kreativität','creativity'], ['die Kunst','art'], ['die Kunstsachen','art supplies'], ['der Käse','cheese'],
  ['der Künstler','artist'], ['das Leben','life'], ['der Mensch','person','Menschen'], ['der Mittag','midday'],
  ['der Moment','moment'], ['der Morgen','morning'], ['die Musik','music'], ['der Ort','place'], ['der Platz','space, spot'],
  ['die Sprache','language'], ['der Stuhl','chair'], ['der Tag','day'], ['der Teil','part'], ['der Tisch','table'],
  ['die Uhr','clock, o’clock'], ['das Wasser','water'], ['das Wort','word','Wörter'], ['das YouTube-Video','YouTube video','YouTube-Videos'],
  ['die Zeit','time'], ['das Ziel','goal'], ['das Zimmer','room'], ['das Zuhause','home'], ['die Zukunft','future'],
  ['der Zahn','tooth','Zähne'], ['die Schwester','sister'], ['der Fuß','foot'], ['der Weg','way'], ['die Verspätung','delay'],
];
for (const [base, meaning, plural] of nouns) {
  add(base.split(' ')[1], base, meaning, base === 'die Kunstsachen' ? 'Plural noun' : 'Noun · ' + ({der:'masculine',die:'feminine',das:'neuter'}[base.slice(0,3)]));
  if (plural) add(plural, base, meaning === 'person' ? 'people' : meaning === 'tooth' ? 'teeth' : meaning + 's', 'Plural noun · die ' + plural);
}
add('Bildern','das Bild','pictures','Dative plural after an. Bilder adds -n.');
add('Hause','das Haus','home','In nach Hause (homewards) and zu Hause (at home).');

const verbs: [string, string, string?][] = [
  ['arbeiten','to work','arbeite'], ['sich ausdrücken','to express oneself','ausdrücke'], ['essen','to eat','esse'],
  ['fahren','to travel, drive','fahre'], ['finden','to find','finde'], ['fotografieren','to take photos','fotografiere'],
  ['frühstücken','to have breakfast','frühstücke'], ['sich fühlen','to feel','fühle'], ['gehen','to go','gehe'],
  ['haben','to have','habe'], ['heißen','to be called','heiße'], ['hören','to listen to','höre'], ['kochen','to cook','koche'],
  ['kommen','to come','komme'], ['leben','to live'], ['lernen','to learn','lerne'], ['machen','to do, make','mache'],
  ['malen','to paint','male'], ['mögen','to like','mag'], ['putzen','to clean, brush','putze'], ['reisen','to travel'],
  ['schauen','to watch','schaue'], ['schlafen','to sleep','schlafe'], ['schreiben','to write','schreibe'],
  ['sehen','to see','sehe'], ['sein','to be','bin'], ['sitzen','to sit','sitze'], ['sprechen','to speak','spreche'],
  ['trinken','to drink','trinke'], ['verbringen','to spend time','verbringe'], ['verstehen','to understand'],
  ['versuchen','to try','versuche'], ['waschen','to wash','wasche'], ['wissen','to know','weiß'], ['wohnen','to live, reside','wohne'],
  ['zeigen','to show'], ['sich freuen','to be happy','freue'],
];
for (const [base, meaning, form] of verbs) {
  add(base, base, meaning, 'Verb · infinitive');
  if (form) add(form, base, meaning, 'Present tense · ich form');
}
const forms: Record<string, Entry> = {
  stehe:['aufstehen','to get up','Present tense · ich stehe … auf. The prefix closes the sentence.'],
  denke:['nachdenken','to think, reflect','Present tense · ich denke … nach.'],
  aussieht:['aussehen','to look, appear','In the indirect question the prefix stays attached to sieht.'],
  gibt:['geben','there is, there are','Es gibt introduces something in the accusative.'],
  ist:['sein','is','Present tense · er, sie, es'], sind:['sein','are','Plural present tense'],
  möchte:['mögen','would like','Polite wish · an accompanying infinitive goes at the end.'],
  kann:['können','can','Modal verb · the other verb stays in its basic form.'],
  gemalt:['malen','painted','Past participle · habe … gemalt'], gemacht:['machen','made, taken','Past participle · habe … gemacht'],
  verbracht:['verbringen','spent','Past participle · habe … verbracht'], gegangen:['gehen','gone, walked','Past participle · bin … gegangen'],
  kommt:['kommen','comes','Present tense · er, sie, es'], wollte:['wollen','wanted','Simple past · ich, er, sie, es'],
  hatte:['haben','had','Simple past · ich, er, sie, es'],
  ich:['ich','I','Subject pronoun · nominative'], mich:['ich','me, myself','Object or reflexive pronoun · accusative'],
  es:['es','it','Neuter pronoun'], mein:['mein','my','Possessive · masculine or neuter'],
  meine:['mein','my','Possessive · feminine or plural'], meinem:['mein','my','Possessive · dative masculine or neuter'],
  meinen:['mein','my','Possessive · dative plural in mit meinen Kollegen'],
  meiner:['mein','my','Possessive · dative feminine'], jeden:['jeder','every','Accusative masculine · a repeated time'],
  ein:['ein','a, an','Indefinite article · masculine or neuter'], einen:['ein','a, an','Indefinite article · masculine accusative'],
  eine:['ein','a, an','Indefinite article · feminine'], die:['die','the','Definite article · feminine or plural'],
  das:['das','the','Definite article · neuter'], der:['der','the','Definite article · masculine subject or feminine dative'],
  dem:['der / das','the','Definite article · dative masculine or neuter'],
  am:['an dem','at, on, in','Preposition + article · dative'], zur:['zu der','to the','Preposition + article · dative feminine'],
  im:['in dem','in the','Preposition + article · dative'], ins:['in das','into the','Preposition + article · accusative'],
  in:['in','in, into','Preposition · dative for location, accusative for destination'],
  bei:['bei','at, with','Preposition · dative'], mit:['mit','with, by','Preposition · dative'],
  an:['an','at, on','Preposition · arbeiten an takes the dative for a project.'],
  auf:['auf','on, onto','Preposition · location or destination'], aus:['aus','from','Preposition · dative'],
  für:['für','for','Preposition · accusative'], um:['um','at','Preposition before a clock time'],
  von:['von','from, of','Preposition · dative'], vor:['vor','in front of','Preposition · dative for a location'],
  neben:['neben','next to','Preposition · dative for a location'], nach:['nach','to, towards','Preposition before a destination'],
  zu:['zu','to','Preposition or infinitive marker'], raus:['rausgehen','out','Separable prefix · gehe … raus'],
  weil:['weil','because','Introduces a reason. The conjugated verb goes last.'],
  dass:['dass','that','Introduces a subordinate clause with the verb last.'],
  wie:['wie','how, what … like','Question word · the verb goes last in an indirect question.'],
  und:['und','and','Coordinating conjunction'], oder:['oder','or','Coordinating conjunction'],
  aber:['aber','but','Coordinating conjunction'], deutsch:['Deutsch','German','Name of a language'],
  einige:['einige','some','Indefinite determiner · plural'], etwas:['etwas','something','Indefinite pronoun'],
  viel:['viel','much, a lot of','Quantity with an uncountable noun'], viele:['viel','many','Plural quantity'],
  mehr:['viel','more','Comparative quantity'], besser:['gut','better','Comparative of gut'],
};
for (const [key, value] of Object.entries(forms)) entries.set(key, value);
for (const name of ['Ghana','Deutschland','Tineiya','Accra']) add(name, name, name === 'Deutschland' ? 'Germany' : name, 'Proper name');
for (const [key, en] of Object.entries({
  danach:'afterwards', dann:'then', auch:'also', dort:'there', gern:'gladly, like to', hier:'here', immer:'always',
  manchmal:'sometimes', nicht:'not', noch:'still, yet', oft:'often', sehr:'very', selbst:'myself, personally',
  weiter:'on, further', heute:'today', gestern:'yesterday', jetzt:'now', eigentlich:'actually, originally', deshalb:'that’s why',
})) add(key,key,en,'Adverb');
for (const [key, en] of Object.entries({
  alt:'old', einfach:'easy', gut:'good, well', interessant:'interesting', kreativ:'creative', müde:'tired', perfekt:'perfect',
  wichtig:'important', fertig:'finished, ready', kleiner:'small', wichtiger:'important', neue:'new', neuen:'new', neuer:'new', verschiedene:'different',
})) add(key, ({kleiner:'klein', wichtiger:'wichtig', neue:'neu', neuen:'neu', neuer:'neu', verschiedene:'verschieden'} as Record<string,string>)[key] ?? key, en, 'Adjective');
for (const key of ['sieben','acht','zehn']) add(key,key,({sieben:'seven',acht:'eight',zehn:'ten'} as Record<string,string>)[key], 'Number');

export function lookup(word: string, sentence: string, cards: Card[]): Entry | undefined {
  const key = word.toLowerCase();
  if (/^\d{1,6}$/.test(word)) return [numberToWords(Number(word),'de'), word, 'Number'];
  if (key === 'morgen' && !/\b(jeden|am|der|den|ein|guten) morgen\b/i.test(sentence)) return ['morgen','tomorrow','Time adverb'];
  if (key === 'gehe' && /\braus\b/i.test(sentence)) return ['rausgehen','to go out','Present tense · ich gehe … raus'];
  if (key === 'arbeite' && /\bweiter\b/i.test(sentence)) return ['weiterarbeiten','to keep working','Present tense · ich arbeite … weiter'];
  if (key === 'weiter' && /\barbeite\b/i.test(sentence)) return ['weiterarbeiten','to keep working','Separated prefix · arbeite … weiter'];
  if (key === 'auf' && /\bstehe\b/i.test(sentence)) return ['aufstehen','to get up','Separated prefix · stehe … auf'];
  if (key === 'nach' && /\bdenke\b/i.test(sentence)) return ['nachdenken','to reflect','Separated prefix · denke … nach'];
  if (word === 'Essen') return ['das Essen','food, meal','Neuter noun'];
  if (word === 'Leben') return ['das Leben','life','Neuter noun'];
  if (key === 'kollegen' && /mit meinen Kollegen/.test(sentence)) return ['der Kollege','colleagues','Dative plural after mit'];
  if (key === 'das' && /^Das (bin|ist)/.test(sentence)) return ['das','that, this','Demonstrative pronoun'];
  if (key === 'dem' && /Ort, an dem/.test(sentence)) return ['der','which','Relative pronoun · dative after an'];
  if (key === 'zu' && /zu (reisen|leben|sprechen|haben|machen)/.test(sentence)) return ['zu','to','Infinitive marker before a verb'];
  if (key === 'zu') return ['zu','at, on, to','Preposition · dative'];
  const match = (c: Card) => c.type !== 'sentence' && (c.type === 'verb' ? c.infinitive : c.word).toLowerCase() === key;
  const own = cards.find(c => c.source === 'tiktok' && c.id.includes('-w-') && match(c));
  if (!own && entries.has(key)) return entries.get(key);
  const card = own ?? cards.find(match);
  if (!card || card.type === 'sentence') return undefined;
  const base = card.type === 'verb' ? card.infinitive : card.type === 'noun' ? card.article + ' ' + card.word : card.word;
  return [base,card.translation,card.partOfSpeech === 'other' ? 'From your vocabulary' : card.partOfSpeech];
}
