import type { UiIconName } from '../components/Icon';
import { everydayScenarios, scriptScenarios } from './a2Scenarios';

export const A2_STEPS = [
  { id: 'listen', label: 'Listen', kind: 'listening', icon: 'volume', heading: 'Listen to the message' },
  { id: 'read', label: 'Read', kind: 'reading', icon: 'book-open', heading: 'Read the message' },
  { id: 'speak', label: 'Speak', kind: 'speaking', icon: 'mic', heading: 'Say it in your own words' },
  { id: 'write', label: 'Write', kind: 'writing', icon: 'pencil', heading: 'Write a short reply' },
] as const satisfies readonly { id: string; label: string; kind: string; icon: UiIconName; heading: string }[];

export type A2Skill = (typeof A2_STEPS)[number]['id'];

export type A2StepResult = 'independent' | 'self-checked' | 'with-help' | 'typed-instead';

export interface A2LessonProgress {
  // Keep the original array positions so earlier saves still work.
  steps: (A2StepResult | null)[];
  opened?: A2Skill[];
  planningFirstTurn?: A2StepResult;
  finishedISO?: string;
}

export interface ChoiceTask {
  german: string;
  question: string;
  options: [string, string, string];
  correct: 0 | 1 | 2;
  explanation: string;
}

export interface ResponseTask {
  context: string;
  instruction: string;
  hint: string;
  model: string;
  checklist: [string, string];
}

export interface A2Lesson {
  title: string;
  goal: string;
  topicId?: string;
  listen: ChoiceTask;
  read: ChoiceTask;
  speak: ResponseTask;
  write: ResponseTask;
}

export const FIRST_A2_LESSON = 'making-plans';
export const A2_FOLLOW_UP = 'making-plans-again';

export const makingPlansReply = {
  german: 'Um fünf kann ich leider nicht. Geht es um sechs Uhr vor dem Eingang?',
  task: {
    context: '',
    instruction: 'Agree to the new time and confirm where you’ll meet.',
    hint: 'Try “Sechs Uhr passt” and “Wir treffen uns vor dem Eingang.”',
    model: 'Ja, sechs Uhr passt. Wir treffen uns vor dem Eingang.',
    checklist: ['I agreed to 6 p.m.', 'I confirmed where to meet.'],
  } satisfies ResponseTask,
};

const planningLessons = {
  [FIRST_A2_LESSON]: {
    title: 'Making plans',
    goal: 'Suggest a time and agree on where to meet.',
    listen: {
      german: 'Hallo! Hast du am Samstag Zeit? Wollen wir uns nachmittags um drei Uhr vor dem Kunstmuseum treffen?',
      question: 'What time does your friend suggest?',
      options: ['2 p.m.', '3 p.m.', '4 p.m.'],
      correct: 1,
      explanation: 'Your friend says “um drei Uhr” and is suggesting an afternoon meetup.',
    },
    read: {
      german: 'Hallo! Das Museum öffnet am Samstag erst um vier Uhr. Treffen wir uns lieber um halb fünf vor dem Eingang?',
      question: 'When is the new meeting time?',
      options: ['4:30 p.m.', '4 p.m.', '5:30 p.m.'],
      correct: 0,
      explanation: '“Halb fünf” means half an hour before five, so the new time is 4:30.',
    },
    speak: {
      context: 'Your friend suggested 4:30 p.m. at the museum, but you’re busy then.',
      instruction: 'Say you can’t meet at 4:30 and suggest 5 p.m. in German.',
      hint: 'Start with “Um halb fünf kann ich leider nicht.” To make a suggestion, try “Geht es …?”',
      model: 'Um halb fünf kann ich leider nicht. Geht es um fünf Uhr?',
      checklist: ['I said I couldn’t meet at 4:30.', 'I suggested 5 p.m.'],
    },
    write: {
      context: 'You and your friend agreed to meet at 6 p.m. outside the museum entrance.',
      instruction: 'Write a short message confirming the time and saying where you’ll meet.',
      hint: 'Use “um” before the time and “vor dem Eingang” for “outside the entrance.”',
      model: 'Super, sechs Uhr passt! Wir treffen uns vor dem Eingang.',
      checklist: ['I confirmed 6 p.m.', 'I said we’d meet outside the entrance.'],
    },
  },
  [A2_FOLLOW_UP]: {
    title: 'Making plans again',
    goal: 'Set a different time and place for a café meetup.',
    listen: {
      german: 'Hi! Wollen wir am Sonntag zusammen Kaffee trinken? Wir können uns am Nachmittag um zwei Uhr im Café treffen.',
      question: 'What time does your friend suggest?',
      options: ['12 p.m.', '1 p.m.', '2 p.m.'],
      correct: 2,
      explanation: '“Am Nachmittag um zwei Uhr” means two in the afternoon.',
    },
    read: {
      german: 'Das Café am Bahnhof ist am Sonntag geschlossen. Wollen wir uns stattdessen um halb drei im Café am Markt treffen?',
      question: 'Where does your friend want to meet now?',
      options: ['At the café by the station', 'At the café by the market', 'Inside the station'],
      correct: 1,
      explanation: '“Stattdessen” means “instead.” The new place is “im Café am Markt.”',
    },
    speak: {
      context: 'The café by the market works for you, but you can’t be there at 2:30 p.m.',
      instruction: 'Say the place works for you and suggest 3 p.m. instead, in German.',
      hint: '“Das Café am Markt passt.” Follow up with “Können wir uns um … treffen?”',
      model: 'Das Café am Markt passt. Können wir uns um drei Uhr treffen?',
      checklist: ['I agreed to meet at the café by the market.', 'I suggested 3 p.m.'],
    },
    write: {
      context: 'Your friend agrees to 3 p.m. and asks which day you’re meeting.',
      instruction: 'Write a short reply confirming the day and time.',
      hint: 'Use “am” for the day and “um” for the time.',
      model: 'Wir treffen uns am Sonntag um drei Uhr. Bis dann!',
      checklist: ['I confirmed Sunday.', 'I confirmed 3 p.m.'],
    },
  },
} satisfies Record<string, A2Lesson>;

export const a2Lessons = { ...planningLessons, ...everydayScenarios, ...scriptScenarios };
export type A2LessonId = keyof typeof a2Lessons;
export type A2Progress = Partial<Record<A2LessonId, A2LessonProgress>>;
export const A2_EVERYDAY_IDS = [FIRST_A2_LESSON, ...(Object.keys(everydayScenarios) as (keyof typeof everydayScenarios)[]), A2_FOLLOW_UP] as const;
export const A2_SCRIPT_IDS = Object.keys(scriptScenarios) as (keyof typeof scriptScenarios)[];
export const A2_LESSON_IDS = [...A2_EVERYDAY_IDS, ...A2_SCRIPT_IDS] as const;

export function a2StepsDone(progress?: A2LessonProgress) {
  return progress?.steps.filter(Boolean).length ?? 0;
}

export function isA2LessonId(id: string): id is A2LessonId {
  return Object.hasOwn(a2Lessons, id);
}

export const a2LessonPath = (id: A2LessonId, skill?: A2Skill) => `/a2/${id}${skill ? `?skill=${skill}` : ''}`;
