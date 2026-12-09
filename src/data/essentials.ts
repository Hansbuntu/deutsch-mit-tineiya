import { numberToWords } from '../lib/numbers';

export function germanYearParts(year: number): string[] {
  if (!Number.isInteger(year) || year < 1 || year > 9999) return [];
  if (year >= 1100 && year < 2000) {
    const century = numberToWords(Math.floor(year / 100), 'de') + 'hundert';
    const rest = year % 100;
    return rest ? [century, numberToWords(rest, 'de')] : [century];
  }
  if (year >= 2000) {
    const thousands = numberToWords(Math.floor(year / 1000), 'de') + 'tausend';
    const rest = year % 1000;
    return rest ? [thousands, numberToWords(rest, 'de')] : [thousands];
  }
  return [numberToWords(year, 'de')];
}

export const numberGroups = [
  { title: '0–20', numbers: Array.from({ length: 21 }, (_, number) => number) },
  { title: 'Tens and round numbers', numbers: [30, 40, 50, 60, 70, 80, 90, 100, 1000] },
  { title: 'Build a number', numbers: [21, 38, 54, 88, 101, 245] },
];

// Spoken text has spelling suited to the voice. The visible label is the letter itself.
export const letters = [
  ['A a', 'Ah'], ['B b', 'Beh'], ['C c', 'Zeh'], ['D d', 'Deh'], ['E e', 'Eh'],
  ['F f', 'Eff'], ['G g', 'Geh'], ['H h', 'Hah'], ['I i', 'Ih'], ['J j', 'Jott'],
  ['K k', 'Kah'], ['L l', 'Ell'], ['M m', 'Emm'], ['N n', 'Enn'], ['O o', 'Oh'],
  ['P p', 'Peh'], ['Q q', 'Kuh'], ['R r', 'Err'], ['S s', 'Ess'], ['T t', 'Teh'],
  ['U u', 'Uh'], ['V v', 'Vau'], ['W w', 'Weh'], ['X x', 'Iks'], ['Y y', 'Ypsilon'], ['Z z', 'Zett'],
] as const;

export const extraLetters = [
  ['Ä ä', 'Äh'], ['Ö ö', 'Öh'], ['Ü ü', 'Üh'], ['ẞ ß', 'Eszett'],
] as const;

export const spellingPhrases = [
  ['Wie schreibt man das?', 'How do you spell that?'],
  ['Können Sie das bitte buchstabieren?', 'Could you please spell that?'],
] as const;

export const calendarGroups = [
  {
    title: 'Days of the week',
    note: 'Use am before a day, as in am Montag (on Monday).',
    words: [
      ['Montag', 'Monday'], ['Dienstag', 'Tuesday'], ['Mittwoch', 'Wednesday'],
      ['Donnerstag', 'Thursday'], ['Freitag', 'Friday'], ['Samstag', 'Saturday'], ['Sonntag', 'Sunday'],
    ],
  },
  {
    title: 'Months',
    note: 'Use im before a month, as in im März (in March).',
    words: [
      ['Januar', 'January'], ['Februar', 'February'], ['März', 'March'], ['April', 'April'],
      ['Mai', 'May'], ['Juni', 'June'], ['Juli', 'July'], ['August', 'August'],
      ['September', 'September'], ['Oktober', 'October'], ['November', 'November'], ['Dezember', 'December'],
    ],
  },
  {
    title: 'Seasons',
    note: 'Use im before a season too, as in im Winter (in winter).',
    words: [['Frühling', 'Spring'], ['Sommer', 'Summer'], ['Herbst', 'Autumn'], ['Winter', 'Winter']],
  },
] as const;

export const datePhrases = [
  ['am ersten Mai', 'on May 1 · 1.5.'],
  ['am dritten Oktober', 'on October 3 · 3.10.'],
  ['am vierundzwanzigsten Dezember', 'on December 24 · 24.12.'],
] as const;

export const sampleYears = [2000, 1954, 1738, 1888];
export const practiceYears = [1947, 2006, 1721, 1905, 2026, 1800];
export const bundledYears = [...sampleYears, ...practiceYears];

export const essentialsAudioTexts = [
  ...numberGroups.flatMap(({ numbers }) => numbers.map((number) => numberToWords(number, 'de'))),
  ...letters.map(([, speech]) => speech),
  ...extraLetters.map(([, speech]) => speech),
  ...spellingPhrases.map(([german]) => german),
  ...calendarGroups.flatMap(({ words }) => words.map(([german]) => german)),
  ...datePhrases.map(([german]) => german),
  ...bundledYears.map((year) => germanYearParts(year).join('')),
];
