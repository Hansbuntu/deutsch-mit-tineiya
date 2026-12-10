import type { PracticeChoice } from './a1Practice';

export interface ResponseTask {
  title: string;
  prompt: string;
  model: string;
  goals: readonly string[];
  tip: string;
}

export const messageTasks: ResponseTask[] = [
  {
    title: 'Confirm an appointment',
    prompt: 'Write two or three sentences to a doctor’s office. Confirm Tuesday at ten and ask where the office is.',
    model: 'Guten Tag, ich komme am Dienstag um zehn Uhr. Wo ist Ihre Praxis? Vielen Dank!',
    goals: ['I confirmed Tuesday at ten.', 'I asked where the office is.', 'I used a polite greeting or closing.'],
    tip: 'Use am for the day and um for the exact time. Use Ihre when addressing the office politely.',
  },
  {
    title: 'Change a plan',
    prompt: 'Write a short message to a friend. Say you can’t come on Friday, give a reason, and suggest Saturday.',
    model: 'Hallo Lina, am Freitag kann ich nicht kommen, weil ich arbeiten muss. Hast du am Samstag Zeit?',
    goals: ['I said Friday doesn’t work.', 'I gave a reason.', 'I suggested Saturday.'],
    tip: 'With Am Freitag first, kann stays in second position. After weil, the conjugated verb muss goes last.',
  },
  {
    title: 'Invite a friend',
    prompt: 'Invite a friend for coffee. Suggest Sunday at four at Café Leo and ask if they have time.',
    model: 'Hallo Alex, hast du am Sonntag um vier Uhr Zeit? Wir können uns im Café Leo treffen.',
    goals: ['I invited my friend for coffee or a meeting.', 'I named Sunday, four o’clock, and Café Leo.', 'I asked whether they have time.'],
    tip: 'A yes/no question starts with the conjugated verb. In Wir können uns treffen, the infinitive goes at the end.',
  },
];

export const practicalReading: (PracticeChoice & { source: string })[] = [
  { source: 'Parcel counter', german: 'Paketabholung\nMo.–Fr. 9–18 Uhr\nSamstags nur bis 12 Uhr\nBitte Ausweis mitbringen.',
    prompt: 'Can you collect a parcel on Saturday at 13:00?', options: ['Yes, until 18:00', 'No, it closes at noon', 'No, it opens at 13:00'], correct: 1,
    reason: 'Nur bis zwölf means only until noon. The weekday hours are on a separate line.' },
  { source: 'Bus timetable', german: 'Linie 4 → Bahnhof\n8:10 · 8:40 · 9:10\nDer Bus um 8:10 fährt nur werktags.',
    prompt: 'On Sunday, what is the first bus listed that you can take?', options: ['8:10', '9:10', '8:40'], correct: 2,
    reason: 'Nur werktags limits the 8:10 bus to working days. The 8:40 bus is the next one listed.' },
  { source: 'Library notice', german: 'Heute geschlossen.\nAb Mittwoch wieder geöffnet.\nBücher können Sie am Eingang zurückgeben.',
    prompt: 'When does the library open again?', options: ['From Wednesday', 'On Tuesday', 'Today'], correct: 0,
    reason: 'Ab Mittwoch gives the first day it is open again.' },
  { source: 'Café sign', german: 'Mittagsmenü\nMo.–Fr. von 12 bis 15 Uhr\nAußer an Feiertagen',
    prompt: 'Can you get the lunch menu on a Friday public holiday?', options: ['Yes, at any time', 'No, public holidays are excluded', 'Yes, between noon and three'], correct: 1,
    reason: 'Außer an Feiertagen means that public holidays are excluded, even when one falls on a weekday.' },
  { source: 'Swimming pool notice', german: 'Das Schwimmbad öffnet am Sonntag um 10 Uhr.\nLetzter Einlass um 17:30 Uhr.\nUm 18 Uhr schließen wir.',
    prompt: 'Can you enter at 17:45?', options: ['Yes, it closes at 18:00', 'Yes, entry starts at 17:30', 'No, last entry is at 17:30'], correct: 2,
    reason: 'Letzter Einlass is the last time you can enter. It comes before closing time.' },
];

export const retellScenes = [
  { title: 'Mein Tag · Yesterday', cues: ['Get up early', 'Take the bus to work', 'Cook in the evening'],
    model: ['Gestern bin ich früh aufgestanden.', 'Dann bin ich mit dem Bus zur Arbeit gefahren.', 'Am Abend habe ich gekocht.'] },
  { title: 'A Saturday out', cues: ['Go to the market', 'Buy fruit', 'Drink coffee at home'],
    model: ['Am Samstag bin ich auf den Markt gegangen.', 'Dort habe ich Obst gekauft.', 'Danach habe ich zu Hause Kaffee getrunken.'] },
  { title: 'A creative afternoon', cues: ['Draw a picture', 'Take a photo', 'Send the photo to a friend'],
    model: ['Am Nachmittag habe ich ein Bild gemalt.', 'Dann habe ich ein Foto gemacht.', 'Danach habe ich das Foto an eine Freundin geschickt.'] },
];

export const connectorPractice: PracticeChoice[] = [
  { prompt: 'Give a reason using weil.', options: ['Ich komme später, weil ich arbeiten muss.', 'Ich komme später, weil muss ich arbeiten.', 'Ich komme später, weil ich muss arbeiten.'], correct: 0, reason: 'Weil introduces a subordinate clause. The conjugated verb muss goes to the end.' },
  { prompt: 'Give the result using deshalb.', options: ['Deshalb ich komme später.', 'Deshalb komme ich später.', 'Deshalb ich später komme.'], correct: 1, reason: 'Deshalb fills the first position of a main clause. The conjugated verb komme comes second.' },
  { prompt: 'Join these ideas with aber.', options: ['Ich habe Zeit, aber krank ich bin.', 'Ich habe Zeit, aber ich krank bin.', 'Ich habe Zeit, aber ich bin krank.'], correct: 2, reason: 'Aber links two main clauses. In the second clause, ich takes the first position and bin the second.' },
  { prompt: 'Say what you think using dass.', options: ['Ich glaube, dass der Bus um acht fährt.', 'Ich glaube, dass fährt der Bus um acht.', 'Ich glaube, dass der Bus fährt um acht.'], correct: 0, reason: 'Dass introduces a subordinate clause, so fährt goes at the end.' },
  { prompt: 'Give a reason using denn.', options: ['Ich gehe nach Hause, denn müde bin ich.', 'Ich gehe nach Hause, denn ich bin müde.', 'Ich gehe nach Hause, denn ich müde bin.'], correct: 1, reason: 'Denn links main clauses. The second clause keeps normal verb-second order.' },
  { prompt: 'Put the reason first using weil.', options: ['Weil ich bin krank, bleibe ich zu Hause.', 'Weil ich krank bin, ich bleibe zu Hause.', 'Weil ich krank bin, bleibe ich zu Hause.'], correct: 2, reason: 'Bin closes the weil clause. The entire reason fills the first position, so bleibe opens the main clause after the comma.' },
];

export const connectorResponse: ResponseTask = {
  title: 'Give your own reason',
  prompt: 'Write a message to say you’ll arrive late because your bus is late. Ask whether your friend can wait.',
  model: 'Ich komme später, weil mein Bus Verspätung hat. Kannst du kurz warten?',
  goals: ['I said I would arrive late.', 'I joined the reason with weil and put the conjugated verb at the end.', 'I asked my friend to wait.'],
  tip: 'Weil mein Bus Verspätung hat ends with hat. The yes/no question starts with Kannst.',
};

export const extendedPracticeAudio = [
  connectorResponse.model,
  ...messageTasks.map(({ model }) => model),
  ...retellScenes.flatMap(({ model }) => model),
];
