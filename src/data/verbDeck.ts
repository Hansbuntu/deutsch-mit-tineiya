import type { Card, ConjugationSet, IconName, VerbCard } from './types';
import { pastByVerb, pastForm, type Tense } from './verbPast';

export const VERB_DECK = 'verben';
export const PERSONAL_VERBS = 'meine-verben';
export const persons = [
  ['ich','ich'], ['du','du'], ['erSieEs','er / sie / es'],
  ['wir','wir'], ['ihr','ihr'], ['sieSie','sie / Sie'],
] as const;

type Forms = Pick<VerbCard, 'conjugation' | 'stemChangeNote'>;
const entries = new Map<string, Forms & {icon: IconName}>();

function add(word: string, icon: IconName, forms: string, stemChangeNote?: string) {
  const [ich,du,erSieEs,wir,ihr,sieSie] = forms.split(' ');
  entries.set(word, {icon, conjugation: {ich,du,erSieEs,wir,ihr,sieSie}, stemChangeNote});
}

// Only use this helper for the explicitly listed regular stems.
function regular(word: string, icon: IconName, extraE = false) {
  const stem = word.slice(0,-2);
  const base = extraE ? stem + 'e' : stem;
  add(word, icon, [stem+'e',base+'st',base+'t',word,base+'t',word].join(' '),
    extraE ? 'Add an extra e before -st and -t to make the ending easier to say.' : undefined);
}
add('sein','category-person','bin bist ist sind seid sind','Sein has its own forms. Learn ich bin, du bist and er ist together.');
add('haben','category-family','habe hast hat haben habt haben','The b drops out with du and er/sie/es.');
add('werden','calendar','werde wirst wird werden werdet werden','Notice du wirst and er wird.');
const modal = 'The ich and er/sie/es forms are the same. The infinitive of the other verb goes last.';
add('können','puzzle','kann kannst kann können könnt können',modal);
add('müssen','category-work','muss musst muss müssen müsst müssen',modal);
add('wollen','category-travel','will willst will wollen wollt wollen',modal);
add('sollen','category-drink','soll sollst soll sollen sollt sollen',modal);
add('dürfen','window-open','darf darfst darf dürfen dürft dürfen',modal);
add('mögen','category-food','mag magst mag mögen mögt mögen','Use mag for ich and er/sie/es. The plural keeps ö.');
regular('machen','puzzle');
add('gehen','walk-together','gehe gehst geht gehen geht gehen');
regular('kommen','door-exit');
add('sehen','clapperboard','sehe siehst sieht sehen seht sehen','The e becomes ie with du and er/sie/es.');
add('wissen','category-question','weiß weißt weiß wissen wisst wissen','Use weiß for ich and er/sie/es, but weißt for du.');
regular('kennen','category-person');
regular('sagen','category-communication');
const ei = 'The e changes to i with du and er/sie/es.';
const umlaut = 'The a changes to ä with du and er/sie/es.';
add('geben','bag','gebe gibst gibt geben gebt geben',ei);
add('nehmen','bus-enter','nehme nimmst nimmt nehmen nehmt nehmen','The stem nehm- becomes nimm- with du and er/sie/es.');
regular('finden','key',true);
regular('arbeiten','category-work',true);
regular('spielen','puzzle');
regular('lernen','book');
regular('wohnen','house');
regular('brauchen','money');
regular('kaufen','shopping-bag');
add('essen','croissant','esse isst isst essen esst essen','Du and er/sie/es both take isst.');
regular('trinken','coffee-cup');
add('schlafen','bed','schlafe schläfst schläft schlafen schlaft schlafen',umlaut);
add('lesen','book','lese liest liest lesen lest lesen','Du and er/sie/es both take liest.');
regular('schreiben','newspaper');
regular('hören','category-music');
add('sprechen','category-communication','spreche sprichst spricht sprechen sprecht sprechen',ei);
regular('verstehen','category-question');
regular('fragen','category-question');
regular('antworten','phone-call',true);
add('helfen','walk-together','helfe hilfst hilft helfen helft helfen',ei);
regular('bringen','bag');
regular('bleiben','house');
add('fahren','car','fahre fährst fährt fahren fahrt fahren',umlaut);
add('laufen','category-action','laufe läufst läuft laufen lauft laufen','The au changes to äu with du and er/sie/es.');

// Remaining high-frequency verbs. The ordinary weather senses only use es.
regular('denken','category-question');
regular('glauben','category-emotion');
regular('leben','house');
regular('lieben','category-emotion');
regular('verkaufen','shopping-bag');
regular('holen','bag');
regular('fliegen','category-travel');
add('sitzen','table','sitze sitzt sitzt sitzen sitzt sitzen');
regular('stehen','category-person');
regular('liegen','bed');
regular('warten','clock',true);
regular('suchen','key');
regular('öffnen','window-open',true);
add('schließen','door-closed','schließe schließt schließt schließen schließt schließen');
regular('beginnen','sunrise');
regular('zeigen','category-place');
regular('erzählen','category-communication');
add('treffen','walk-together','treffe triffst trifft treffen trefft treffen',ei);
regular('besuchen','house');
regular('kochen','category-food');
add('putzen','category-home','putze putzt putzt putzen putzt putzen');
add('waschen','category-clothing','wasche wäschst wäscht waschen wascht waschen',umlaut);
regular('duschen','category-body');
add('tragen','category-clothing','trage trägst trägt tragen tragt tragen',umlaut);
regular('lachen','category-emotion');
regular('zahlen','money');
regular('kosten','bill',true);
regular('schicken','phone');
regular('bekommen','bag');
regular('verlieren','key');
regular('gewinnen','puzzle');
add('reisen','category-travel','reise reist reist reisen reist reisen');
add('vergessen','category-question','vergesse vergisst vergisst vergessen vergesst vergessen',ei);
add('sich erinnern','calendar','erinnere erinnerst erinnert erinnern erinnert erinnern','Use mich with ich, dich with du and sich with er/sie/es.');
regular('hoffen','category-emotion');
regular('danken','category-communication');
regular('schmecken','category-food');
regular('fühlen','category-emotion');
regular('schwimmen','category-action');
regular('stellen','table');
regular('passieren','category-action');
regular('entscheiden','category-question',true);
const weather = 'For the weather, use es with the third-person singular.';
add('regnen','category-weather','regne regnest regnet regnen regnet regnen',weather);
add('schneien','category-weather','schneie schneist schneit schneien schneit schneien',weather);
regular('scheinen','sun');
add('sich freuen','category-emotion','freue freust freut freuen freut freuen','Use uns with wir, euch with ihr and sich with sie/Sie.');
const prefixes: Record<string,string> = {
  fernsehen:'fern', zuhören:'zu', aufhören:'auf', aufräumen:'auf', einladen:'ein',
  ankommen:'an', vorstellen:'vor', anziehen:'an', ausziehen:'aus', aufnehmen:'auf', hochladen:'hoch',
};
add('fernsehen','clapperboard','sehe siehst sieht sehen seht sehen','The e becomes ie. Put fern at the end.');
add('zuhören','category-music','höre hörst hört hören hört hören');
add('aufhören','clock','höre hörst hört hören hört hören');
add('aufräumen','category-home','räume räumst räumt räumen räumt räumen');
add('einladen','category-family','lade lädst lädt laden ladet laden',umlaut);
add('ankommen','train','komme kommst kommt kommen kommt kommen');
add('vorstellen','category-person','stelle stellst stellt stellen stellt stellen');
add('anziehen','category-clothing','ziehe ziehst zieht ziehen zieht ziehen');
add('ausziehen','category-clothing','ziehe ziehst zieht ziehen zieht ziehen');
add('heißen','category-person','heiße heißt heißt heißen heißt heißen');
add('möchten','menu','möchte möchtest möchte möchten möchtet möchten','This polite form of mögen is used to say “would like”.');
add('lassen','door-exit','lasse lässt lässt lassen lasst lassen',umlaut);
add('tun','category-action','tue tust tut tun tut tun');
regular('schauen','clapperboard');

const personalIds = new Set(['fruehstuecken','versuchen','malen-zuhause','fotografieren-zuhause','verbringen-zuhause','teilen']);
regular('frühstücken','croissant');
regular('versuchen','puzzle');
regular('malen','category-color');
regular('fotografieren','category-nature');
regular('verbringen','clock');
regular('teilen','phone');

export function impersonalVerb(card: VerbCard) {
  return ['regnen','schneien','passieren'].includes(card.infinitive);
}

export function verbFor(card: Card): VerbCard | undefined {
  if (card.type === 'verb') return card.source === 'notebook'
    ? {...card, topicIds:[...card.topicIds,PERSONAL_VERBS]} : card;
  if (card.type !== 'vocab' || card.partOfSpeech !== 'verb' || (card.source !== 'frequency-list' && card.source !== 'tiktok')) return;
  const entry = entries.get(card.word);
  if (!entry) return;
  const {icon,...forms} = entry;
  const prefix = prefixes[card.word];
  const deck = personalIds.has(card.id) ? PERSONAL_VERBS : card.source === 'frequency-list' ? VERB_DECK : undefined;
  return {...card,...forms,type:'verb',partOfSpeech:'verb',infinitive:card.word,separable:!!prefix,prefix,
    image:{kind:'icon',icon},topicIds:deck ? [...card.topicIds,deck] : card.topicIds};
}

function extra(word:string, translation:string, icon:IconName, de:string, en:string, forms?:string, tip?:string): VerbCard {
  if (forms) add(word,icon,forms,tip);
  else regular(word,icon,word.endsWith('ten') || word.endsWith('den'));
  const {conjugation,stemChangeNote} = entries.get(word)!;
  return {id:'verb-'+word,topicIds:[PERSONAL_VERBS],source:'curated',level:'A2',type:'verb',partOfSpeech:'verb',
    infinitive:word,translation,image:{kind:'icon',icon},example:{de,en},separable:!!prefixes[word],prefix:prefixes[word],conjugation,stemChangeNote};
}

export const extraVerbs = [
  extra('fangen','to catch','category-action','Er fängt den Ball.','He catches the ball.','fange fängst fängt fangen fangt fangen',umlaut),
  extra('behalten','to keep','key','Du behältst den Schlüssel.','You keep the key.','behalte behältst behält behalten behaltet behalten',umlaut),
  extra('wachsen','to grow','category-nature','Die Pflanze wächst schnell.','The plant grows quickly.','wachse wächst wächst wachsen wachst wachsen',umlaut),
  extra('überweisen','to transfer money','money','Ich überweise die Miete.','I transfer the rent.','überweise überweist überweist überweisen überweist überweisen','Du and er/sie/es both take überweist.'),
  extra('reservieren','to reserve','table','Wir reservieren einen Tisch.','We reserve a table.'),
  extra('tauschen','to swap','return-arrow','Wir tauschen die Plätze.','We swap seats.'),
  extra('baden','to bathe','category-drink','Im Sommer baden wir im See.','In summer we swim in the lake.'),
  extra('retten','to rescue','category-animal','Sie rettet eine Katze.','She rescues a cat.'),
  extra('vermissen','to miss someone or something','category-family','Ich vermisse meine Familie.','I miss my family.','vermisse vermisst vermisst vermissen vermisst vermissen','The stem ends in ss. Add just -t for du.'),
  extra('liefern','to deliver','bag','Ihr liefert das Paket morgen.','You deliver the parcel tomorrow.','liefere lieferst liefert liefern liefert liefern','Wir and sie/Sie use liefern, with no extra e before the n.'),
  extra('aufnehmen','to record','clapperboard','Ich nehme heute ein Video auf.','I’m recording a video today.','nehme nimmst nimmt nehmen nehmt nehmen','The stem changes to nimm- with du and er/sie/es. Put auf last.'),
  extra('bearbeiten','to edit','category-work','Ich bearbeite meine Fotos am Computer.','I edit my photos on the computer.'),
  extra('hochladen','to upload','phone','Du lädst das Video morgen hoch.','You’re uploading the video tomorrow.','lade lädst lädt laden ladet laden',umlaut),
  extra('posten','to post online','phone','Jeden Freitag poste ich ein neues Video.','Every Friday I post a new video.'),
];

export function personForm(card: VerbCard, key: keyof ConjugationSet, tense: Tense = 'present') {
  const reflexive = card.infinitive.startsWith('sich ') || card.infinitive === 'fühlen'
    ? {ich:'mich',du:'dich',erSieEs:'sich',wir:'uns',ihr:'euch',sieSie:'sich'}[key] : undefined;
  if (tense === 'past') return pastForm(pastByVerb[card.infinitive], key, reflexive);
  return [card.conjugation[key],reflexive,card.prefix].filter(Boolean).join(' ');
}
