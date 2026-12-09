import { numberToWords } from '../lib/numbers';

interface SpokenExample {
  label: string;
  display: string;
  spoken: string;
}

export interface NumberQuestion extends SpokenExample {
  kind: 'contact' | 'price';
}

function sayDigits(value: string) {
  return value.split(' ').map((group) =>
    [...group].map((digit) => numberToWords(Number(digit), 'de')).join(' '),
  ).join(', ');
}

// The example phone numbers are from the Bundesnetzagentur's reserved media ranges.
const contact = (label: string, display: string, spoken = sayDigits(display)): NumberQuestion =>
  ({ kind: 'contact', label, display, spoken });

export const contactExamples = [
  contact('Phone number', '030 23125 047'),
  contact('Postcode', '04109'),
  contact('House number', '17', 'siebzehn'),
];

export const contactQuestions = [
  contact('Postcode', '01067'),
  contact('Phone number', '040 66969 318'),
  contact('House number', '42', 'zweiundvierzig'),
  contact('Postcode', '50667'),
  contact('Phone number', '069 90009 506'),
];

const euro = new Intl.NumberFormat('de-DE', { style: 'currency', currency: 'EUR' });

function price(label: string, amountInCents: number): NumberQuestion {
  const euros = Math.floor(amountInCents / 100);
  const cents = amountInCents % 100;
  const amount = (n: number) => n === 1 ? 'ein' : numberToWords(n, 'de');
  const remainder = cents === 0 ? '' : cents < 10 ? ` und ${amount(cents)} Cent` : ` ${amount(cents)}`;
  const spoken = euros === 0 ? `${amount(cents)} Cent`
    : `${amount(euros)} Euro${remainder}`;
  return { kind: 'price', label, display: euro.format(amountInCents / 100), spoken };
}

export const priceExamples = [price('Cents only', 50), price('Whole euros', 100), price('Euros and cents', 350)];
export const priceQuestions = [
  price('Price', 275), price('Price', 490), price('Price', 85),
  price('Price', 1205), price('Price', 1800),
];

export const paymentPhrases: SpokenExample[] = [
  { label: 'How much does that cost?', display: 'Was kostet das?', spoken: 'Was kostet das?' },
  { label: 'Can I pay by card?', display: 'Kann ich mit Karte zahlen?', spoken: 'Kann ich mit Karte zahlen?' },
  { label: 'I’ll pay cash.', display: 'Ich zahle bar.', spoken: 'Ich zahle bar.' },
];

function asCents(value: string) {
  const match = /^(\d{1,5})(?:[.,](\d{1,2}))?$/u.exec(value.trim().replace(/^€\s*|\s*€$/gu, ''));
  return match ? Number(match[1]) * 100 + Number((match[2] ?? '').padEnd(2, '0')) : null;
}

export function isNumberAnswerCorrect(question: NumberQuestion, value: string): boolean {
  if (question.kind === 'price') {
    const cents = asCents(value);
    return cents !== null && cents === asCents(question.display);
  }
  const digits = (text: string) => text.replace(/[\s()\-–]/gu, '');
  return digits(value) === digits(question.display);
}

export const everydayNumberAudio = [
  ...contactExamples, ...contactQuestions, ...priceExamples, ...priceQuestions, ...paymentPhrases,
].map(({ spoken }) => spoken);
