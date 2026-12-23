import type { IconName } from './types';
import type { Level } from './course';
import { verbs } from './verbs';

export interface Picture {
  icon: IconName;
  question: string;
  answer: string;
  wrong: [string, string];
  hint: string;
  follow: string;
  model: string;
}
function picture(icon: IconName, question: string, answer: string, other: string, last: string, hint: string, follow: string, model: string): Picture {
  return { icon, question, answer, wrong: [other, last], hint, follow, model };
}
export const pictures: Record<Level, Picture[]> = {
  a1: [
    picture('coffee-cup','Was trinkst du?', 'Ich trinke Kaffee.', 'Ich esse Brot.', 'Ich lese ein Buch.', 'What are you drinking?', 'Was trinkst du morgens?', 'Morgens trinke ich Wasser.'),
    picture('train','Womit fährst du?', 'Ich fahre mit dem Zug.', 'Ich fahre mit dem Auto.', 'Ich gehe zu Fuß.', 'What are you travelling by?', 'Wie kommst du zur Arbeit?', 'Ich fahre mit dem Bus zur Arbeit.'),
    picture('book','Was hast du in der Hand?', 'Ich habe ein Buch.', 'Ich habe einen Schlüssel.', 'Ich habe eine Tasche.', 'What are you holding?', 'Was liest du gern?', 'Ich lese gern Geschichten.'),
    picture('key','Was brauchst du für die Tür?', 'Ich brauche den Schlüssel.', 'Ich brauche das Bett.', 'Ich brauche den Tisch.', 'What do you need for the door?', 'Wo ist dein Schlüssel?', 'Er ist in meiner Tasche.'),
    picture('alarm-clock','Was klingelt morgens?', 'Der Wecker klingelt.', 'Der Stuhl ist klein.', 'Die Tür ist offen.', 'What rings in the morning?', 'Wann stehst du auf?', 'Um sieben Uhr stehe ich auf.'),
    picture('bed','Was machst du hier?', 'Ich schlafe.', 'Ich fahre Auto.', 'Ich kaufe ein.', 'What do you do here?', 'Wann gehst du ins Bett?', 'Ich gehe um zehn Uhr ins Bett.'),
    picture('phone-call','Was machst du gerade?', 'Ich telefoniere.', 'Ich koche.', 'Ich schlafe.', 'What are you doing right now?', 'Wen rufst du oft an?', 'Ich rufe oft meine Mutter an.'),
    picture('sun','Wie ist das Wetter?', 'Die Sonne scheint.', 'Es regnet.', 'Es schneit.', 'What is the weather like?', 'Was machst du bei gutem Wetter?', 'Ich gehe in den Park.'),
  ],
  a2: [
    picture('shopping-bag','Was hast du gestern gemacht?', 'Ich habe eingekauft.', 'Ich kaufe morgen ein.', 'Ich möchte schlafen.', 'What did you do yesterday?', 'Was hast du zuletzt gekauft?', 'Ich habe gestern eine Jacke gekauft.'),
    picture('train','Dein Zug kommt später. Was schreibst du?', 'Ich komme später, weil mein Zug Verspätung hat.', 'Ich bin schon bei dir.', 'Mein Zug ist zu früh.', 'Your train is delayed. What do you write?', 'Was machst du, wenn du warten musst?', 'Wenn ich warten muss, höre ich Musik.'),
    picture('window-open','Dir ist zu warm. Was fragst du?', 'Darf ich das Fenster öffnen?', 'Kann ich die Heizung anmachen?', 'Hast du einen Mantel für mich?', 'You feel too warm. What would you ask?', 'Warum öffnest du das Fenster?', 'Ich öffne es, weil mir warm ist.'),
    picture('clock','Du hast morgen keine Zeit. Was sagst du?', 'Können wir den Termin verschieben?', 'Morgen passt mir gut.', 'Ich komme morgen auf jeden Fall.', 'You are busy tomorrow. What do you say?', 'Wann hast du stattdessen Zeit?', 'Am Freitag hätte ich Zeit.'),
    picture('coffee-cup','Du möchtest höflich bestellen. Was sagst du?', 'Ich hätte gern einen Kaffee, bitte.', 'Gib mir sofort Kaffee!', 'Ich möchte nichts trinken.', 'How do you order politely?', 'Was möchtest du dazu essen?', 'Ich hätte gern ein Stück Kuchen.'),
    picture('phone-call','Du hast den Namen nicht verstanden. Was fragst du?', 'Könnten Sie den Namen bitte wiederholen?', 'Wie spät ist es?', 'Was kostet das?', 'You missed a name on a call. What do you ask?', 'Wie buchstabierst du deinen Namen?', 'Mein Name ist Mia. M, I, A.'),
    picture('house','Du suchst eine Wohnung. Was fragst du?', 'Wie hoch ist die Miete?', 'Wann fährt der Bus ab?', 'Haben Sie eine Speisekarte?', 'You are looking for a flat. What do you ask?', 'Wie sieht deine Wohnung aus?', 'Meine Wohnung hat zwei helle Zimmer.'),
    picture('category-music','Warum hast du Kopfhörer auf?', 'Weil ich Musik höre.', 'Damit ich besser sehe.', 'Weil ich Durst habe.', 'Why are you wearing headphones?', 'Wann hörst du gern Musik?', 'Ich höre gern Musik, wenn ich male.'),
  ],
};

export const people = ['ich','du','er / sie / es','wir','ihr','sie / Sie'];
type Forms = [string,string,string,string,string,string];
export interface VerbRow { verb: string; meaning: string; forms: Forms; tip: string }
function row(verb: string, meaning: string, forms: Forms, tip: string): VerbRow {
  return { verb, meaning, forms, tip };
}
export const verbRows: VerbRow[] = [
  row('sein','to be',['bin','bist','ist','sind','seid','sind'],'These forms are irregular. Learn them with the person. Use sein for identity and states.'),
  row('haben','to have',['habe','hast','hat','haben','habt','haben'],'Du and er drop the b. The other forms keep it.'),
  row('lernen','to learn',['lerne','lernst','lernt','lernen','lernt','lernen'],'Keep lern- and add the present endings -e, -st, -t, -en, -t, -en.'),
  row('arbeiten','to work',['arbeite','arbeitest','arbeitet','arbeiten','arbeitet','arbeiten'],'The stem ends in t. An extra e makes arbeitest and arbeitet easier to say.'),
  row('fahren','to travel',['fahre','fährst','fährt','fahren','fahrt','fahren'],'The vowel changes from a to ä for du and er/sie/es. Ihr keeps a.'),
  row('nehmen','to take',['nehme','nimmst','nimmt','nehmen','nehmt','nehmen'],'The stem changes to nimm- for du and er/sie/es.'),
  row('fangen','to catch',['fange','fängst','fängt','fangen','fangt','fangen'],'The vowel changes from a to ä for du and er/sie/es.'),
  row('sprechen','to speak',['spreche','sprichst','spricht','sprechen','sprecht','sprechen'],'The stem vowel changes from e to i for du and er/sie/es.'),
  row('können','can, to be able to',['kann','kannst','kann','können','könnt','können'],'Ich and er use the same form. A second verb stays in the infinitive at the end.'),
  row('müssen','to have to',['muss','musst','muss','müssen','müsst','müssen'],'The singular uses u. The plural keeps ü.'),
  row('dürfen','to be allowed to',['darf','darfst','darf','dürfen','dürft','dürfen'],'Use dürfen for permission. The singular has a.'),
  row('wollen','to want',['will','willst','will','wollen','wollt','wollen'],'The singular has i. The plural has o.'),
  ...verbs.map(v => row(v.infinitive, v.translation, Object.values(v.conjugation).map(form => form + ' ' + v.prefix) as Forms,
    (v.stemChangeNote ? v.stemChangeNote + '. ' : '') + 'In a main statement the prefix ' + v.prefix + ' goes to the end.')),
];

export const switches = [
  ['Person','Change ich to du. Check the verb ending and watch for a vowel change.'],
  ['Time first','A time phrase can fill the entire first position. Keep the conjugated verb second.'],
  ['Negative','Kein negates an indefinite noun. Nicht negates an action or description in these examples.'],
  ['Question','In a yes/no question the conjugated verb moves to the front.'],
  ['Modal','The modal takes the conjugated position. The original verb returns to the infinitive at the end.'],
  ['Past','Use the helper in second position and put the past participle at the end.'],
  ['Reason','Weil introduces a reason. The conjugated verb in that clause goes last.'],
] as const;
type Version = [de: string, en: string, tip?: string];
interface Frame { title: string; base: Version; changes: [Version,Version,Version,Version,Version,Version,Version] }
export const frames: Frame[] = [
  { title:'Shopping', base:['Ich kaufe heute einen Apfel.', 'I’m buying an apple today.'], changes:[
    ['*Du kaufst* heute einen Apfel.', 'You’re buying an apple today.'],
    ['*Heute kaufe ich* einen Apfel.', 'Today I’m buying an apple.'],
    ['Ich kaufe heute *keinen* Apfel.', 'I’m not buying an apple today.', 'Apfel is masculine. The direct object einen Apfel becomes keinen Apfel.'],
    ['*Kaufst du* heute einen Apfel?', 'Are you buying an apple today?'],
    ['Ich *möchte* heute einen Apfel *kaufen*.', 'I’d like to buy an apple today.'],
    ['Ich *habe* heute einen Apfel *gekauft*.', 'I bought an apple today.'],
    ['Ich kaufe heute einen Apfel, *weil* ich Hunger *habe*.', 'I’m buying an apple today because I’m hungry.'],
  ]},
  { title:'Morning routine', base:['Ich stehe um sieben Uhr auf.', 'I get up at seven.'], changes:[
    ['*Du stehst* um sieben Uhr auf.', 'You get up at seven.'],
    ['*Um sieben Uhr stehe ich* auf.', 'At seven I get up.'],
    ['Ich stehe *nicht* um sieben Uhr auf.', 'I don’t get up at seven.', 'Nicht comes directly before the time because that is the detail being denied.'],
    ['*Stehst du* um sieben Uhr auf?', 'Do you get up at seven?'],
    ['Ich *muss* um sieben Uhr *aufstehen*.', 'I have to get up at seven.', 'The prefix joins its verb again to form the infinitive aufstehen.'],
    ['Ich *bin* um sieben Uhr *aufgestanden*.', 'I got up at seven.', 'Aufstehen uses sein. Insert ge between auf and standen.'],
    ['Ich stehe um sieben Uhr auf, *weil* ich arbeiten *muss*.', 'I get up at seven because I have to work.'],
  ]},
  { title:'Getting around', base:['Ich fahre morgen nach Berlin.', 'I’m travelling to Berlin tomorrow.'], changes:[
    ['*Du fährst* morgen nach Berlin.', 'You’re travelling to Berlin tomorrow.', 'Fahren changes a to ä with du and er/sie/es.'],
    ['*Morgen fahre ich* nach Berlin.', 'Tomorrow I’m travelling to Berlin.'],
    ['Ich fahre morgen *nicht* nach Berlin.', 'I’m not travelling to Berlin tomorrow.'],
    ['*Fährst du* morgen nach Berlin?', 'Are you travelling to Berlin tomorrow?'],
    ['Ich *kann* morgen nach Berlin *fahren*.', 'I can travel to Berlin tomorrow.'],
    ['Ich *bin gestern* nach Berlin *gefahren*.', 'I travelled to Berlin yesterday.', 'Travel to a destination uses sein. Morgen becomes gestern to fit the past.'],
    ['Ich fahre morgen nach Berlin, *weil* meine Schwester dort *wohnt*.', 'I’m travelling to Berlin tomorrow because my sister lives there.'],
  ]},
  { title:'Creative work', base:['Ich male heute ein Bild.', 'I’m painting a picture today.'], changes:[
    ['*Du malst* heute ein Bild.', 'You’re painting a picture today.'],
    ['*Heute male ich* ein Bild.', 'Today I’m painting a picture.'],
    ['Ich male heute *kein* Bild.', 'I’m not painting a picture today.', 'Bild is neuter. Ein Bild becomes kein Bild.'],
    ['*Malst du* heute ein Bild?', 'Are you painting a picture today?'],
    ['Ich *will* heute ein Bild *malen*.', 'I want to paint a picture today.'],
    ['Ich *habe* heute ein Bild *gemalt*.', 'I painted a picture today.'],
    ['Ich male heute ein Bild, *weil* ich Zeit *habe*.', 'I’m painting a picture today because I have time.'],
  ]},
];
export const unmark = (de:string) => de.replaceAll('*','');
export const labAudio = [
  ...frames.flatMap(frame => [frame.base,...frame.changes].map(([de])=>unmark(de))),
  ...verbRows.flatMap(row => row.forms.map((form,i) => ['ich','du','er','wir','ihr','sie'][i] + ' ' + form)),
  ...Object.values(pictures).flat().flatMap(p => [p.question,p.answer,p.follow,p.model]),
];
