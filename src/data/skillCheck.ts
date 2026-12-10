import type { ResponseTask } from './extendedPractice';

export const skillCheckSteps = ['listen', 'read', 'write', 'speak'] as const;
export type SkillCheckStep = typeof skillCheckSteps[number];
export type SkillCheckLevel = 'a1' | 'a2';

export const skillCheckLabels = { listen: 'Listening', read: 'Reading', write: 'Writing', speak: 'Speaking' } as const;

export interface SkillCheckRun {
  results: Partial<Record<SkillCheckStep, boolean[]>>;
  finishedISO?: string;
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
  listen: ComprehensionSample;
  read: ComprehensionSample;
  write: ProductionSample;
  speak: ProductionSample;
}

const listeningLink = { label: 'Fresh listening', to: '/a1/practice/listen' };
const readingLink = { label: 'Read signs and notices', to: '/a1/practice/read' };
const writingLink = { label: 'Write a short message', to: '/a1/practice/write' };
const speakingLink = { label: 'Short conversations', to: '/a1/practice/talk' };

export const skillChecks: Record<SkillCheckLevel, SkillCheckSet> = {
  a1: {
    title: 'An appointment at the library',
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

export function nextSkillCheckStep(run?: SkillCheckRun) {
  return skillCheckSteps.find((step) => !run?.results[step]);
}

export function recordSkillCheck(run: SkillCheckRun | undefined, level: SkillCheckLevel, step: SkillCheckStep, result: boolean[], date: string): SkillCheckRun | undefined {
  const task = skillChecks[level][step];
  const size = 'questions' in task ? task.questions.length : task.goals.length;
  if (nextSkillCheckStep(run) !== step || result.length !== size || result.some((value) => typeof value !== 'boolean')) return run;
  const updated: SkillCheckRun = { results: { ...run?.results, [step]: result } };
  if (!nextSkillCheckStep(updated)) updated.finishedISO = date;
  return updated;
}

export const skillCheckAudio = Object.values(skillChecks).flatMap(({ listen, write, speak }) => [listen.german, write.model, speak.model]);
