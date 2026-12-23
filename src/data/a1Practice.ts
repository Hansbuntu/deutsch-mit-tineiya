import { roleplays } from './roleplays';

export const sentenceBuilds = [
  {
    cue: 'Say “Today I get up early.” Start with Heute.',
    tokens: ['Heute', 'stehe', 'ich', 'früh', 'auf'],
    rule: 'Heute fills the first position. The conjugated verb stehe comes second and auf closes the sentence.',
    change: 'Move the routine to tomorrow. Start with Morgen.',
    model: 'Morgen stehe ich früh auf.',
  },
  {
    cue: 'Say “At nine I call the doctor’s office.” Start with Um neun.',
    tokens: ['Um neun', 'rufe', 'ich', 'in der Praxis', 'an'],
    rule: 'Um neun is one time phrase. Rufe is in second position even though the time phrase contains two words.',
    change: 'Change the time to ten.',
    model: 'Um zehn rufe ich in der Praxis an.',
  },
  {
    cue: 'Ask “What time does the appointment start?”',
    tokens: ['Wann', 'beginnt', 'der Termin'],
    rule: 'In a W-question, the question word comes first, then the conjugated verb.',
    change: 'Ask when the class starts. Use der Kurs.',
    model: 'Wann beginnt der Kurs?',
  },
  {
    cue: 'Ask “Do you have time on Friday?” Use polite Sie.',
    tokens: ['Haben', 'Sie', 'am Freitag', 'Zeit'],
    rule: 'In a yes/no question, the conjugated verb opens the sentence.',
    change: 'Ask about Monday instead.',
    model: 'Haben Sie am Montag Zeit?',
  },
  {
    cue: 'Say “On Friday I have to work.” Start with Am Freitag.',
    tokens: ['Am Freitag', 'muss', 'ich', 'arbeiten'],
    rule: 'The conjugated modal muss follows the opening time phrase. The infinitive arbeiten goes at the end.',
    change: 'Say that you have to work on Saturday.',
    model: 'Am Samstag muss ich arbeiten.',
  },
];

export interface PracticeChoice {
  prompt: string;
  german?: string;
  options: readonly string[];
  correct: number;
  reason: string;
}

export const freshListening: (PracticeChoice & { context: string; audio: string; voice: 'kerstin' | 'thorsten' })[] = [
  { context: 'Voicemail from a doctor’s office', audio: 'Guten Tag, hier ist die Praxis. Ihr Termin ist am Mittwoch um halb zehn.', voice: 'kerstin',
    prompt: 'When is the appointment?', options: ['Wednesday at 10:30', 'Wednesday at 9:30', 'Thursday at 9:30'], correct: 1,
    reason: 'Am Mittwoch gives the day. Halb zehn is halfway to ten, so it means 9:30.' },
  { context: 'Announcement at the station', audio: 'Der Zug nach Bonn fährt heute erst um neun. Bitte warten Sie auf Gleis zwei.', voice: 'thorsten',
    prompt: 'When does the train leave?', options: ['At 2:00', 'Before 9:00', 'At 9:00'], correct: 2,
    reason: 'Erst um neun means the train won’t leave until nine. Gleis zwei is the platform.' },
  { context: 'A message from a friend', audio: 'Heute habe ich keine Zeit. Treffen wir uns morgen um sechs?', voice: 'kerstin',
    prompt: 'What does your friend suggest?', options: ['Meet tomorrow at six', 'Meet today at six', 'Call tomorrow at six'], correct: 0,
    reason: 'Keine Zeit rules out today. Morgen um sechs gives the new time.' },
  { context: 'At the bakery', audio: 'Brötchen haben wir noch. Kuchen gibt es erst ab elf Uhr.', voice: 'thorsten',
    prompt: 'When can you get cake?', options: ['Before eleven', 'From eleven onward', 'Only at eleven'], correct: 1,
    reason: 'Ab elf Uhr gives the starting time. Noch tells you the bread rolls are still available.' },
  { context: 'A recorded opening-hours message', audio: 'Am Freitag ist die Bibliothek bis siebzehn Uhr geöffnet. Am Samstag ist sie geschlossen.', voice: 'kerstin',
    prompt: 'When is the library open?', options: ['Saturday until five', 'Friday after five', 'Friday until five'], correct: 2,
    reason: 'Bis siebzehn Uhr means until 5 p.m. Geschlossen means closed.' },
  { context: 'At the checkout', audio: 'Das macht acht Euro fünfzig. Sie können bar oder mit Karte zahlen.', voice: 'thorsten',
    prompt: 'How much do you pay?', options: ['€8.50', '€8.15', '€18.50'], correct: 0,
    reason: 'Acht Euro fünfzig means eight euros and fifty cents.' },
];

interface DialogueReply { de: string; next?: string; hint?: string }
interface DialogueTurn { de: string; en: string; replies?: DialogueReply[] }

export interface Dialogue {
  title: string;
  goal: string;
  turns: Record<string, DialogueTurn>;
}

export const dialogues: Dialogue[] = [
  {
    title: 'Change an appointment', goal: 'You can’t come on Monday. Ask for Tuesday, then confirm the new time.',
    turns: {
      start: { de: 'Guten Tag. Passt Ihnen Montag um zehn?', en: 'Hello. Does Monday at ten work for you?', replies: [
        { de: 'Montag kann ich nicht. Passt Ihnen Dienstag?', next: 'tuesday' },
        { de: 'Können Sie das bitte wiederholen?', next: 'repeat' },
        { de: 'Ja, Montag passt gut.', hint: 'Monday doesn’t work for you. Ask for Tuesday or ask to hear the offer again.' },
      ] },
      repeat: { de: 'Natürlich. Haben Sie am Montag um zehn Uhr Zeit?', en: 'Of course. Are you free on Monday at ten?', replies: [
        { de: 'Kann ich am Dienstag kommen?', next: 'tuesday' },
        { de: 'Am Montag habe ich Zeit.', hint: 'Keep the goal in mind. You need a Tuesday appointment.' },
      ] },
      tuesday: { de: 'Ja. Am Dienstag habe ich um halb zehn Zeit.', en: 'Yes. On Tuesday I am free at 9:30.', replies: [
        { de: 'Dienstag um halb zehn passt gut. Vielen Dank.', next: 'done' },
        { de: 'Gut, dann komme ich am Dienstag um halb elf.', hint: 'Halb zehn is 9:30. Halb elf is an hour later.' },
      ] },
      done: { de: 'Gut, dann bis Dienstag um halb zehn.', en: 'Good, see you Tuesday at 9:30.' },
    },
  },
  {
    title: 'Meet a friend', goal: 'You’re busy at six. Agree to meet at seven and confirm the place.',
    turns: {
      start: { de: 'Hast du um sechs Zeit? Wir können einen Kaffee trinken.', en: 'Are you free at six? We can have a coffee.', replies: [
        { de: 'Um sechs muss ich arbeiten. Geht es um sieben?', next: 'place' },
        { de: 'Um sechs passt es mir.', hint: 'You’re busy at six. Offer the later time.' },
      ] },
      place: { de: 'Ja, um sieben geht es. Treffen wir uns vor dem Kino?', en: 'Yes, seven works. Shall we meet in front of the cinema?', replies: [
        { de: 'Ja, vor dem Kino. Bis später!', next: 'done' },
        { de: 'Kannst du den Treffpunkt bitte wiederholen?', next: 'repeat' },
      ] },
      repeat: { de: 'Klar. Ich warte um sieben vor dem Kino.', en: 'Sure. I’ll wait outside the cinema at seven.', replies: [
        { de: 'Alles klar. Bis sieben!', next: 'done' },
        { de: 'Bis morgen!', hint: 'You’re making a plan for this evening. Confirm seven.' },
      ] },
      done: { de: 'Super, bis später!', en: 'Great, see you later!' },
    },
  },
  {
    title: 'Order at the bakery', goal: 'Ask for two rolls, then find out whether you can pay by card.',
    turns: {
      start: { de: 'Guten Morgen! Was möchten Sie?', en: 'Good morning. What would you like?', replies: [
        { de: 'Ich möchte zwei Brötchen, bitte.', next: 'payment' },
        { de: 'Ein Brot, bitte.', hint: 'Brötchen means bread rolls. Ask for two of them.' },
      ] },
      payment: { de: 'Gerne. Das macht zwei Euro vierzig.', en: 'Of course. That comes to €2.40.', replies: [
        { de: 'Kann ich mit Karte zahlen?', next: 'done' },
        { de: 'Ich zahle bar.', hint: 'Bar means cash. Ask whether card payment is possible.' },
      ] },
      done: { de: 'Ja, natürlich. Bitte halten Sie die Karte hier dran.', en: 'Yes, of course. Please hold your card here.' },
    },
  },
  ...roleplays,
];

export const casePractice: PracticeChoice[] = [
  { prompt: 'The kitchen is the subject.', german: '___ Küche ist klein.', options: ['Die', 'Der', 'Das'], correct: 0, reason: 'Küche is feminine. Its nominative article is die.' },
  { prompt: 'You see the child. The child is the direct object.', german: 'Ich sehe ___ Kind.', options: ['dem', 'das', 'den'], correct: 1, reason: 'Kind is neuter. Its accusative article stays das.' },
  { prompt: 'You are already in the kitchen. Answer Wo?', german: 'Ich bin in ___ Küche.', options: ['die', 'dem', 'der'], correct: 2, reason: 'In takes dative here because you’re describing a location. Die Küche becomes in der Küche.' },
  { prompt: 'You go into the kitchen. Answer Wohin?', german: 'Ich gehe in ___ Küche.', options: ['die', 'der', 'dem'], correct: 0, reason: 'In takes accusative when it introduces the destination. Use in die Küche.' },
  { prompt: 'You put the keys onto the table.', german: 'Ich lege die Schlüssel auf ___ Tisch.', options: ['dem', 'den', 'der'], correct: 1, reason: 'Onto the table is the destination. Auf takes accusative here and der Tisch becomes den Tisch.' },
  { prompt: 'The book is already on the table.', german: 'Das Buch liegt auf ___ Tisch.', options: ['den', 'der', 'dem'], correct: 2, reason: 'This is the book’s location. Auf takes dative here and der Tisch becomes dem Tisch.' },
  { prompt: 'You go to the park with the children.', german: 'Ich gehe mit ___ Kindern in den Park.', options: ['den', 'die', 'dem'], correct: 0, reason: 'Mit always takes dative. The plural article is den, and Kinder becomes Kindern.' },
  { prompt: 'The car is already in the garage. Choose the article for the car.', german: '___ Auto steht in der Garage.', options: ['Dem', 'Das', 'Den'], correct: 1, reason: 'The car is the subject. Auto is neuter, so use das.' },
  { prompt: 'The child is already in the room. Choose the article for the room.', german: 'Das Kind ist in ___ Zimmer.', options: ['den', 'das', 'dem'], correct: 2, reason: 'Zimmer is neuter. A location with in takes dative, so use in dem Zimmer or the contraction im Zimmer.' },
  { prompt: 'You buy the books. The books are the direct object.', german: 'Ich kaufe ___ Bücher.', options: ['die', 'den', 'das'], correct: 0, reason: 'Use die with an accusative plural noun.' },
];

export const modalPractice: PracticeChoice[] = [
  { prompt: 'Say that you have to work tomorrow.', options: ['Ich muss morgen arbeiten.', 'Ich arbeite morgen muss.', 'Ich muss morgen arbeite.'], correct: 0, reason: 'Conjugate müssen as muss. Put the infinitive arbeiten at the end.' },
  { prompt: 'Say that you aren’t able to come.', options: ['Ich kann kein kommen.', 'Ich kann nicht kommen.', 'Ich nicht kann kommen.'], correct: 1, reason: 'Use nicht to negate coming. Kann is the conjugated modal and kommen closes the sentence.' },
  { prompt: 'Say that you don’t have an appointment.', german: 'Ich habe ___ Termin.', options: ['nicht', 'keine', 'keinen'], correct: 2, reason: 'Use kein to negate a noun that would use ein. Termin is masculine and the direct object, so use keinen.' },
  { prompt: 'Tell a driver that parking here is prohibited. Use polite Sie.', german: 'Sie ___ hier nicht parken.', options: ['dürfen', 'wollen', 'müssen'], correct: 0, reason: 'Dürfen expresses permission. Nicht dürfen means that something is prohibited.' },
  { prompt: 'Say “I’d like a tea.”', options: ['Ich möchte ein Tee.', 'Ich möchte einen Tee.', 'Ich möchte einem Tee.'], correct: 1, reason: 'Möchte makes a polite request. Tee is masculine and the direct object, so use einen.' },
  { prompt: 'Say “We don’t have any milk.”', german: 'Wir haben ___ Milch.', options: ['kein', 'nicht', 'keine'], correct: 2, reason: 'Use kein with this noun. Milch is feminine, so use keine.' },
  { prompt: 'Say that the shop is not open today.', german: 'Das Geschäft ist heute ___ geöffnet.', options: ['nicht', 'kein', 'keine'], correct: 0, reason: 'Geöffnet describes a state. Use nicht to negate it.' },
];

export const a1PracticeAudio = new Map<string, 'kerstin' | 'thorsten'>([
  ...sentenceBuilds.map(({ model }) => [model, 'thorsten'] as const),
  ...freshListening.map(({ audio, voice }) => [audio, voice] as const),
  ...dialogues.flatMap(({ turns }, index) => Object.values(turns).flatMap(({ de, replies }) => [
    [de, index === 1 ? 'thorsten' : 'kerstin'] as const,
    ...(replies ?? []).map(({ de }) => [de, 'thorsten'] as const),
  ])),
]);
