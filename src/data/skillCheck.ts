import type { ResponseTask } from './extendedPractice';

export const skillCheckSteps = ['listen', 'read', 'grammar', 'vocabulary', 'write', 'speak'] as const;
export type SkillCheckStep = typeof skillCheckSteps[number];
export type SkillCheckLevel = 'a1' | 'a2';

export const skillCheckLabels = { listen: 'Listening', read: 'Reading', grammar: 'Grammar', vocabulary: 'Vocabulary', write: 'Writing', speak: 'Speaking' } as const;

export interface SkillCheckRun {
  version?: 0 | 1;
  choices?: Partial<Record<SkillCheckStep, number[]>>;
  previous?: Pick<SkillCheckRun, 'finishedISO' | 'results' | 'samples' | 'version'>;
  samples?: Partial<Record<'write' | 'speak', SampleResult>>;
  results: Partial<Record<SkillCheckStep, boolean[]>>;
  finishedISO?: string;
}

export interface SampleResult {
  matched: boolean;
  mode: 'typed' | 'mic' | 'self';
  revised?: boolean;
}

export function skillEvidence(run: SkillCheckRun, skill: SkillCheckStep) {
  const values = run.results[skill];
  if (!values?.length) return 'missing';
  if (!values.every(Boolean)) return 'practise';
  if (skill === 'write' || skill === 'speak') {
    const sample = run.samples?.[skill];
    if (!sample || sample.mode !== (skill === 'speak' ? 'mic' : 'typed')) return 'self';
    if (!sample.matched || sample.revised) return 'practise';
  }
  return 'clear';
}

// A recommendation needs evidence on two different days and both sets of tasks.
// This is deliberately separate from the existing A1 checkpoint and unlock.
export function checkAdvice(run: SkillCheckRun) {
  const focus = skillCheckSteps.filter(skill => skillEvidence(run,skill) !== 'clear');
  const prior = run.previous;
  const consistent = !!run.finishedISO && !focus.length && !!prior?.finishedISO &&
    prior.finishedISO < run.finishedISO && (prior.version ?? 0) !== (run.version ?? 0) &&
    skillCheckSteps.every(skill => skillEvidence(prior,skill) === 'clear');
  return { focus, consistent };
}

interface CheckQuestion {
  prompt: string;
  options: readonly string[];
  correct: number;
  feedback: string;
}

interface ComprehensionSample {
  german: string;
  questions: readonly CheckQuestion[];
  practice: { label: string; to: string };
}

type ProductionSample = ResponseTask & { practice: { label: string; to: string } };

interface SkillCheckSet {
  title: string;
  grammar: ComprehensionSample;
  vocabulary: ComprehensionSample;
  listen: ComprehensionSample;
  read: ComprehensionSample;
  write: ProductionSample;
  speak: ProductionSample;
}

const listeningLink = { label: 'Fresh listening', to: '/a1/practice/listen' };
const readingLink = { label: 'Read signs and notices', to: '/a1/practice/read' };
const writingLink = { label: 'Write a short message', to: '/a1/practice/write' };
const speakingLink = { label: 'Short conversations', to: '/a1/practice/talk' };
function quiz(kind: 'grammar' | 'vocabulary', ...questions: [string, string[], number, string][]): ComprehensionSample {
  return {
    german: '',
    questions: questions.map(([prompt, options, correct, feedback]) => ({ prompt, options, correct, feedback })),
    practice: kind === 'grammar' ? { label: 'Explore sentence patterns', to: '/patterns' } : { label: 'Browse words', to: '/woerter' },
  };
}

export const skillChecks: Record<SkillCheckLevel, SkillCheckSet> = {
  a1: {
    title: 'An appointment at the library',
    grammar: quiz('grammar',
      ['Am Donnerstag ___ um zwei.', ['ich komme', 'komme ich', 'ich kommen'], 1, 'The day takes the first position. The verb follows it.'],
      ['Ich bringe ___ Ausweis mit.', ['mein', 'meinem', 'meinen'], 2, 'Der Ausweis is the direct object, so use meinen.']),
    vocabulary: quiz('vocabulary',
      ['What is a Bücherei?', ['Library', 'Bakery', 'Bookshop'], 0, 'Bücherei is another word for Bibliothek.'],
      ['What does ausleihen mean here?', ['Buy', 'Borrow', 'Write'], 1, 'Ein Buch ausleihen means to borrow a book.']),
    listen: {
      german: 'Guten Tag, hier ist die Bibliothek. Ihr Termin ist am Donnerstag um halb drei nachmittags. Bitte bringen Sie Ihren Ausweis mit.',
      questions: [
        { prompt: 'When is the appointment?', options: ['Thursday at 14:30', 'Thursday at 15:30', 'Friday at 14:30'], correct: 0, feedback: 'Am Donnerstag gives the day. Halb drei means halfway to three, so 14:30 in the afternoon.' },
        { prompt: 'What do you need to bring?', options: ['Your library book', 'Your ID', 'A photo'], correct: 1, feedback: 'Ausweis is identification. Mitbringen means to bring something with you.' },
      ],
      practice: listeningLink,
    },
    read: {
      german: 'Bibliothek am Park\nDi.–Fr. 10–18 Uhr\nSamstag 10–13 Uhr\nAm Eingang bitte klingeln.',
      questions: [
        { prompt: 'Is the library open on Saturday at 14:00?', options: ['Yes, until 18:00', 'Yes, it opens at 14:00', 'No, it closes at 13:00'], correct: 2, feedback: 'The Saturday row ends at 13 Uhr.' },
        { prompt: 'What should visitors do at the entrance?', options: ['Ring the bell', 'Show a ticket', 'Wait outside'], correct: 0, feedback: 'Klingeln means to ring the bell.' },
      ],
      practice: readingLink,
    },
    write: {
      title: 'Confirm your appointment',
      prompt: 'Write two or three sentences. Confirm Thursday at 14:30, say you will bring your ID, and thank the library.',
      model: 'Guten Tag, ich komme am Donnerstag um halb drei. Ich bringe meinen Ausweis mit. Vielen Dank!',
      goals: ['I confirmed Thursday at 14:30.', 'I said I would bring my ID.', 'I thanked the library.'],
      tip: 'Use am for the day and um for the time. Mitbringen separates: Ich bringe meinen Ausweis mit.',
      practice: writingLink,
    },
    speak: {
      title: 'Ask at the entrance',
      prompt: 'Say hello, give your appointment time, and ask where you should wait.',
      model: 'Guten Tag. Ich habe um halb drei einen Termin. Wo soll ich warten?',
      goals: ['I greeted the person.', 'I gave the appointment time.', 'I asked where I should wait.'],
      tip: 'Ask with Wo + the conjugated verb. In Wo soll ich warten, warten stays at the end.',
      practice: speakingLink,
    },
  },
  a2: {
    title: 'A change to your travel plans',
    grammar: quiz('grammar',
      ['Ich rufe an, weil ___.', ['ich komme später', 'ich später komme', 'komme ich später'], 1, 'Weil sends the conjugated verb to the end.'],
      ['Wir stehen vor ___ Hotel.', ['dem', 'das', 'den'], 0, 'A location with vor takes dative. Das becomes dem.']),
    vocabulary: quiz('vocabulary',
      ['Your train has Verspätung. What happened?', ['It changed platforms', 'It was cancelled', 'It is delayed'], 2, 'Verspätung means a delay.'],
      ['You need to umsteigen. What do you do?', ['Change trains', 'Buy a ticket', 'Wait outside'], 0, 'Umsteigen means to transfer to another service.']),
    listen: {
      german: 'Achtung, der Zug nach Bonn fährt heute nicht um siebzehn Uhr zehn, sondern erst um siebzehn Uhr vierzig. Er fährt von Gleis fünf ab.',
      questions: [
        { prompt: 'What is the new departure time?', options: ['17:10', '17:40', '15:40'], correct: 1, feedback: 'Nicht … sondern replaces the first time with the second one. Siebzehn Uhr vierzig is 17:40.' },
        { prompt: 'Where does the train depart from?', options: ['Platform 2', 'Platform 4', 'Platform 5'], correct: 2, feedback: 'Von Gleis fünf ab names platform five. Ab is the separable prefix of abfahren.' },
      ],
      practice: listeningLink,
    },
    read: {
      german: 'Nachricht vom Hotel\nDie Rezeption ist bis 18 Uhr geöffnet. Wenn Sie später ankommen, rufen Sie uns bitte vorher an. Den Schlüssel können Sie am Eingang im Schlüsselkasten abholen.',
      questions: [
        { prompt: 'Your train arrives after 18:00. What should you do?', options: ['Call ahead', 'Wait until the next morning', 'Send your ID by email'], correct: 0, feedback: 'Wenn introduces the condition. Rufen Sie uns bitte vorher an tells late arrivals to phone ahead.' },
        { prompt: 'Where can you get the key?', options: ['On the train', 'In a key box at the entrance', 'At the station office'], correct: 1, feedback: 'Im Schlüsselkasten means in the key box, and am Eingang tells you where it is.' },
      ],
      practice: readingLink,
    },
    write: {
      title: 'Tell the hotel you will arrive late',
      prompt: 'Write three or four sentences. Give your new arrival time (19:30), explain why you’re late, and ask whether you can collect the key.',
      model: 'Guten Tag, ich komme heute erst um 19:30 Uhr an, weil mein Zug später fährt. Kann ich den Schlüssel am Eingang abholen? Vielen Dank!',
      goals: ['I gave 19:30 as my arrival time.', 'I explained why I will be late.', 'I asked about getting the key.'],
      tip: 'After weil, the conjugated fahren form fährt goes at the end. Kann ich starts a yes/no question.',
      practice: writingLink,
    },
    speak: {
      title: 'Agree on a new meeting time',
      prompt: 'Tell a friend your train is late, suggest meeting at eight in front of the hotel, and ask if that works.',
      model: 'Mein Zug fährt später. Können wir uns um acht vor dem Hotel treffen? Passt dir das?',
      goals: ['I said my train is late.', 'I offered eight o’clock in front of the hotel.', 'I asked whether the plan works.'],
      tip: 'Use um for the time and vor dem Hotel for the location. With können, treffen comes last.',
      practice: speakingLink,
    },
  },
};

export const alternateChecks: Record<SkillCheckLevel, SkillCheckSet> = {
  a1: {
    title: 'Lunch with a friend',
    listen: { german: 'Hallo, hier ist Max. Treffen wir uns am Samstag um zwölf im Café am Park? Ich bringe meine Schwester mit.',
      questions: [
        { prompt: 'When is lunch?', options: ['Saturday at noon', 'Friday at noon', 'Saturday at two'], correct: 0, feedback: 'Am Samstag um zwölf means Saturday at twelve.' },
        { prompt: 'Who else is coming?', options: ['A neighbour', 'A brother', 'A sister'], correct: 2, feedback: 'Meine Schwester means my sister.' },
      ], practice: listeningLink },
    read: { german: 'Café am Park\nHeute gibt es Suppe mit Brot für sechs Euro.\nNur Barzahlung. Küche bis 14 Uhr.',
      questions: [
        { prompt: 'How can you pay?', options: ['Card only', 'Cash only', 'Cash or card'], correct: 1, feedback: 'Nur Barzahlung allows cash only.' },
        { prompt: 'What comes with the soup?', options: ['Bread', 'Tea', 'Cake'], correct: 0, feedback: 'Mit Brot means with bread.' },
      ], practice: readingLink },
    grammar: quiz('grammar',
      ['Ich möchte ___ Kaffee.', ['eine', 'einen', 'einem'], 1, 'Masculine direct object, so use einen.'],
      ['Meine Schwester ___ auch.', ['kommen', 'komme', 'kommt'], 2, 'Schwester is one person, so use kommt.']),
    vocabulary: quiz('vocabulary',
      ['What is die Rechnung?', ['Bill', 'Menu', 'Table'], 0, 'Ask for the bill with Die Rechnung, bitte.'],
      ['What does bezahlen mean?', ['Cook', 'Order', 'Pay'], 2, 'Bezahlen means to pay.']),
    write: { title: 'Reply to Max', prompt: 'Confirm Saturday, say you’ll arrive at twelve and ask for the address.',
      model: 'Samstag passt gut. Ich komme um zwölf. Wie ist die Adresse?', goals: ['I confirmed Saturday.', 'I gave my arrival time.', 'I asked for the address.'],
      tip: 'Use um for a clock time. Put ist directly after wie.', practice: writingLink },
    speak: { title: 'Order lunch', prompt: 'Greet the server, order soup and ask for water.',
      model: 'Guten Tag. Ich möchte eine Suppe und ein Wasser, bitte.', goals: ['I said hello.', 'I ordered soup.', 'I asked for water.'],
      tip: 'Use eine with Suppe and ein with Wasser.', practice: speakingLink },
  },
  a2: {
    title: 'A change to your evening course',
    listen: { german: 'Hallo, der Fotokurs fällt heute aus, weil die Lehrerin krank ist. Wir holen die Stunde am Mittwoch um achtzehn Uhr nach.',
      questions: [
        { prompt: 'Why is the class cancelled?', options: ['The room is closed', 'The teacher is ill', 'The camera broke'], correct: 1, feedback: 'Die Lehrerin ist krank means the teacher is ill.' },
        { prompt: 'When is the replacement class?', options: ['Tuesday at six', 'Wednesday at eight', 'Wednesday at six'], correct: 2, feedback: 'Mittwoch um achtzehn Uhr is Wednesday at 6 p.m.' },
      ], practice: listeningLink },
    read: { german: 'Kursraum 3 ist geschlossen. Der Kurs findet in Raum 8 neben der Treppe statt. Wer keine Kamera hat, kann am Empfang eine ausleihen.',
      questions: [
        { prompt: 'Where is the new room?', options: ['Next to the stairs', 'Opposite reception', 'Behind room 3'], correct: 0, feedback: 'Neben der Treppe means beside the stairs.' },
        { prompt: 'What is available at reception?', options: ['A refund', 'A camera to borrow', 'The timetable'], correct: 1, feedback: 'Eine refers back to Kamera. Ausleihen means to borrow.' },
      ], practice: readingLink },
    grammar: quiz('grammar',
      ['Wenn ich Zeit habe, ___ zum Kurs.', ['ich komme', 'ich kommen', 'komme ich'], 2, 'The whole wenn clause fills the first position. The main verb comes next.'],
      ['Gestern ___ ich Fotos gemacht.', ['habe', 'bin', 'hatte ich'], 0, 'Use habe with gemacht for the Perfekt.']),
    vocabulary: quiz('vocabulary',
      ['What does ausfallen mean for a class?', ['Be extended', 'Be cancelled', 'Start early'], 1, 'Der Kurs fällt aus means the class is cancelled.'],
      ['What does nachholen mean here?', ['Make up a missed class', 'Invite a friend', 'Leave early'], 0, 'Eine Stunde nachholen means to make up a lesson.']),
    write: { title: 'Contact the teacher', prompt: 'You cannot attend on Wednesday. Give a reason and ask about another date.',
      model: 'Am Mittwoch kann ich leider nicht kommen, weil ich arbeiten muss. Gibt es einen anderen Termin?', goals: ['I declined Wednesday.', 'I gave a reason.', 'I asked for a different date.'],
      tip: 'With weil and a modal, the modal goes last.', practice: writingLink },
    speak: { title: 'At reception', prompt: 'Explain that you forgot your camera, ask to borrow one and ask when to return it.',
      model: 'Ich habe meine Kamera vergessen. Kann ich eine ausleihen? Wann muss ich sie zurückbringen?', goals: ['I explained the problem.', 'I asked to borrow a camera.', 'I asked about returning it.'],
      tip: 'Use eine to refer back to die Kamera. Keep zurückbringen together after muss.', practice: speakingLink },
  },
};

export function checkSet(level: SkillCheckLevel, run?: SkillCheckRun) {
  return (run?.version ? alternateChecks : skillChecks)[level];
}

export function nextSkillCheckStep(run?: SkillCheckRun) {
  if (run?.finishedISO) return undefined;
  return skillCheckSteps.find((step) => !run?.results[step]);
}

export function recordSkillCheck(run: SkillCheckRun | undefined, level: SkillCheckLevel, step: SkillCheckStep, result: boolean[], date: string): SkillCheckRun | undefined {
  const task = checkSet(level, run)[step];
  const size = 'questions' in task ? task.questions.length : task.goals.length;
  if (nextSkillCheckStep(run) !== step || result.length !== size || result.some((value) => typeof value !== 'boolean')) return run;
  const updated: SkillCheckRun = { ...run, results: { ...run?.results, [step]: result } };
  if (!nextSkillCheckStep(updated)) updated.finishedISO = date;
  return updated;
}

export const skillCheckAudio = [skillChecks, alternateChecks].flatMap(set => Object.values(set).flatMap(({ listen, write, speak }) => [listen.german, write.model, speak.model]));
