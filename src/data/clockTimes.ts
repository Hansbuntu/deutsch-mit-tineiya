import { numberToWords } from '../lib/numbers';

const german = (number: number) => numberToWords(number, 'de');
const onTheHour = (hour: number) => `${hour === 1 ? 'ein' : german(hour)} Uhr`;
const minuteCount = (minute: number) => minute === 1 ? 'eine Minute' : german(minute);

function everydayTime(hour: number, minute: number): string {
  const current = hour % 12 || 12;
  const next = (hour + 1) % 12 || 12;
  const thisHour = german(current);
  const nextHour = german(next);

  if (minute === 0) return onTheHour(current);
  if (minute === 15) return `Viertel nach ${thisHour}`;
  if (minute === 30) return `halb ${nextHour}`;
  if (minute === 45) return `Viertel vor ${nextHour}`;
  if (minute <= 20) return `${minuteCount(minute)} nach ${thisHour}`;
  if (minute < 30) return `${minuteCount(30 - minute)} vor halb ${nextHour}`;
  if (minute < 40) return `${minuteCount(minute - 30)} nach halb ${nextHour}`;
  return `${minuteCount(60 - minute)} vor ${nextHour}`;
}

/** A local 24-hour clock value from a time input. Independent of answer grading. */
export function readClockTime(value: string) {
  const match = /^(\d{2}):(\d{2})$/u.exec(value);
  if (!match) return null;
  const hour = Number(match[1]);
  const minute = Number(match[2]);
  if (hour > 23 || minute > 59) return null;

  return {
    hour,
    minute,
    schedule: minute === 0 ? onTheHour(hour) : `${onTheHour(hour)} ${german(minute)}`,
    everyday: everydayTime(hour, minute),
  };
}

export type ClockReading = NonNullable<ReturnType<typeof readClockTime>>;

export const timeExamples = ['07:00', '07:15', '07:30', '07:45', '19:30'];
export const timePractice = ['08:30', '16:15', '10:45', '14:25', '18:35', '01:00'];

export const timePhrases = [
  ['Wie spät ist es?', 'What time is it?'],
  ['Es ist halb acht.', 'It’s 7:30.'],
  ['Um wie viel Uhr fährt der Zug?', 'What time does the train leave?'],
  ['Der Zug fährt um neunzehn Uhr dreißig ab.', 'The train leaves at 19:30.'],
] as const;

export const timeAudioTexts = new Set([
  ...timePhrases.map(([text]) => text),
  ...[...timeExamples, ...timePractice].flatMap((value) => {
    const time = readClockTime(value);
    return time ? [time.schedule, time.everyday] : [];
  }),
]);
