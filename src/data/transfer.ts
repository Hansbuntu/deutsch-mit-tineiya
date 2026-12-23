import type { StageId } from './course';
import type { Reply } from './patterns';

export type Situation = {
  message: string;
  question: string;
  correct: string;
  others: string[];
  clue: string;
  reply: Reply;
};

function task(message: string, question: string, correct: string, a: string, b: string, clue: string, ...reply: Reply): Situation {
  return { message, question, correct, others: [a,b], clue, reply };
}

// Held back from the course, flashcards and generator. Each tests one familiar pattern in a new situation.
export const situations: Record<StageId, Situation> = {
  sounds: task('Hallo! Ich heiße Nina. Und du?', 'What does Nina want to know?', 'Your name','Your age','Your address',
    'Ich heiße introduces a name. Und du returns the question.', 'Introduce yourself as Tom. Use heißen.', 'My name is Tom.', 'Ich heiße Tom.'),
  time: task('Am Freitag beginnt der Film um acht. Kommst du?', 'When does the film start?', 'Friday at eight','Thursday at eight','Friday at seven',
    'Am Freitag gives the day. Um acht gives the time.', 'Confirm the time. Start with Ich.', 'I’m coming at eight.', 'Ich komme um acht.', 'Ich komme um acht Uhr.'),
  basics: task('Wir sind im Garten. Hast du Zeit?', 'Where are your friends?', 'In the garden','In the kitchen','At school',
    'Im Garten means in the garden.', 'Use haben to say you are free today.', 'I have time today.', 'Ich habe heute Zeit.', 'Heute habe ich Zeit.'),
  present: task('Wir lernen jetzt Spanisch. Was lernst du?', 'What are the others learning?', 'Spanish','German','English',
    'Spanisch is Spanish. Lernst du asks about you.', 'Answer with lernen.', 'I’m learning Italian.', 'Ich lerne Italienisch.'),
  order: task('Heute spiele ich Fußball. Und du?', 'What is happening today?', 'A game of football','A swim','A concert',
    'Fußball spielen means to play football.', 'Begin with Heute.', 'Today I’m playing tennis.', 'Heute spiele ich Tennis.'),
  nouns: task('Die Kinder sind schon hier. Wo sind die Eltern?', 'Who is already here?', 'The children','The parents','The neighbours',
    'Die Kinder is plural. Schon hier means already here.', 'Use die Eltern and kommen.', 'The parents are coming tomorrow.', 'Die Eltern kommen morgen.', 'Morgen kommen die Eltern.'),
  possession: task('Mein Vater wohnt jetzt in Berlin. Und deine Mutter?', 'Who lives in Berlin now?', 'The speaker’s father','The speaker’s mother','Your mother',
    'Mein Vater means my father.', 'Begin with Meine and use wohnen.', 'My mother lives in Hamburg.', 'Meine Mutter wohnt in Hamburg.'),
  object: task('Der Saft kostet drei Euro. Möchten Sie etwas trinken?', 'How much is the juice?', 'Three euros','Two euros','Four euros',
    'Drei Euro is three euros.', 'Order a juice with möchte.', 'I would like a juice, please.', 'Ich möchte einen Saft, bitte.', 'Ich möchte bitte einen Saft.'),
  negative: task('Für den Eintritt brauchen Sie ein Ticket. Haben Sie eins?', 'What do you need?', 'A ticket','An umbrella','A passport',
    'Ein Ticket is a ticket. Eins refers back to it.', 'Use kein with Ticket.', 'I don’t have a ticket.', 'Ich habe kein Ticket.'),
  modal: task('Wir kochen heute Abend zusammen. Kannst du kommen?', 'What are they doing this evening?', 'Cooking together','Working late','Eating out',
    'Zusammen means together. Kochen is to cook.', 'Use müssen and arbeiten.', 'I have to work today.', 'Ich muss heute arbeiten.', 'Heute muss ich arbeiten.'),
  split: task('Der Markt macht um neun auf. Wann kaufst du ein?', 'When does the market open?', 'At nine','At noon','At ten',
    'Macht … auf means opens. Um neun is at nine.', 'Start with Ich. Use einkaufen.', 'I’m shopping at ten.', 'Ich kaufe um zehn ein.', 'Ich kaufe um zehn Uhr ein.'),
  transport: task('Die Straße ist gesperrt. Wie kommst du zum Museum?', 'Where are you going?', 'To the museum','To the cinema','To the office',
    'Zum Museum means to the museum.', 'Use kommen and mit.', 'I’m coming by train.', 'Ich komme mit dem Zug.', 'Mit dem Zug komme ich.'),
  plans: task('Ich bin bis vier im Büro. Brauchst du Hilfe?', 'When does the person leave the office?', 'At four','At two','At five',
    'Bis vier means until four.', 'Ask a friend with können.', 'Can you help me tomorrow?', 'Kannst du mir morgen helfen?', 'Kannst du morgen helfen?'),
  cases: task('Der Hausmeister wartet unten. Wer bringt ihm den Brief?', 'Who is waiting downstairs?', 'The caretaker','The postman','The tenant',
    'Der Hausmeister is the subject. Ihm refers back to him.', 'Use bringen and both nouns.', 'I’ll bring the caretaker the letter.', 'Ich bringe dem Hausmeister den Brief.'),
  pronouns: task('Ich habe deine Nummer verloren. Rufst du mich bitte an?', 'What does the caller want?', 'A phone call','A new phone','Your email address',
    'Rufst du mich an asks you to call.', 'Use anrufen and dich.', 'I’ll call you later.', 'Ich rufe dich später an.', 'Später rufe ich dich an.'),
  location: task('Ich finde die Rechnung nicht. Liegt sie noch auf dem Tisch?', 'What is missing?', 'The bill','The table','The menu',
    'Die Rechnung is the bill. Sie refers to it.', 'Use liegen and in.', 'The bill is in the bag.', 'Die Rechnung liegt in der Tasche.'),
  perfect: task('Das Fahrrad ist wieder da! Wer hat es gestern abgeholt?', 'What happened yesterday?', 'Someone picked up the bike','Someone bought a bike','Someone repaired the car',
    'Abgeholt is the past participle of abholen.', 'Use abholen in the Perfekt.', 'I picked it up yesterday.', 'Ich habe es gestern abgeholt.', 'Gestern habe ich es abgeholt.'),
  past: task('Wir waren am Samstag am See. Warum warst du nicht da?', 'Where were your friends?', 'At the lake','At the pool','By the sea',
    'Am See means at the lake.', 'Use the simple past of müssen.', 'I had to work on Saturday.', 'Ich musste am Samstag arbeiten.', 'Am Samstag musste ich arbeiten.'),
  reflexive: task('Der Unterricht beginnt gleich. Beeilst du dich?', 'Why hurry?', 'Class is about to start','The train is late','A shop is closing',
    'Beginnt gleich means starts very soon.', 'Use sich beeilen and schon.', 'I am already hurrying.', 'Ich beeile mich schon.'),
  endings: task('Wir haben den Pullover nur noch in Blau. Was suchen Sie?', 'What colour is still available?', 'Blue','Grey','Green',
    'Nur noch in Blau means only in blue now.', 'Use suchen and Pullover.', 'I’m looking for a green sweater.', 'Ich suche einen grünen Pullover.'),
  comparisons: task('Das kleine Zimmer kostet weniger. Welches Zimmer nehmen Sie?', 'Which room costs less?', 'The small room','The large room','They cost the same',
    'Kostet weniger means costs less.', 'Compare using günstig.', 'The small room is cheaper.', 'Das kleine Zimmer ist günstiger.'),
  clauses: task('Du fehlst heute beim Training. Ist alles in Ordnung?', 'What did you miss?', 'Training','A train','An exam',
    'Beim Training means at practice. Fehlen means to be absent.', 'Give a reason with weil.', 'I’m staying home because I’m sick.', 'Ich bleibe zu Hause, weil ich krank bin.', 'Ich bleibe zuhause, weil ich krank bin.'),
  links: task('Die Bahn fährt nicht. Kommst du trotzdem zur Arbeit?', 'What is the problem?', 'The train isn’t running','The office is closed','The bus is full',
    'Fährt nicht means the service is not running.', 'Begin with Deshalb.', 'That’s why I’m taking the bus.', 'Deshalb nehme ich den Bus.', 'Deshalb fahre ich mit dem Bus.'),
  infinitive: task('Im Juli gibt es einen Schwimmkurs für Erwachsene. Was möchtest du lernen?', 'Who is the course for?', 'Adults','Children','Teachers only',
    'Für Erwachsene means for adults.', 'Use versuchen with zu.', 'I’m trying to learn to swim.', 'Ich versuche, schwimmen zu lernen.'),
  indirect: task('Die nächste Führung ist um zwei. Sie können am Eingang warten.', 'Where can visitors wait?', 'At the entrance','By the lift','Inside the café',
    'Am Eingang means at the entrance.', 'Ask politely, starting with Wissen Sie.', 'Do you know where the entrance is?', 'Wissen Sie, wo der Eingang ist?'),
  story: task('Erst waren wir im Zoo, danach haben wir Eis gegessen. Und ihr?', 'What came first?', 'The visit to the zoo','The ice cream','A meal at home',
    'Erst signals the first event. Danach means afterwards.', 'Begin with Danach. Use the Perfekt.', 'Afterwards we went to the cinema.', 'Danach sind wir ins Kino gegangen.'),
};

export const weeklyAudio = Object.values(situations).flatMap(t => [t.message, t.reply[2]]);
