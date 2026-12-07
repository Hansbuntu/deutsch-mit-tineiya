export const articleCases = {
  nominative: {
    name: 'Nominativ',
    form: 'der',
    question: 'Wer oder was?',
    rule: 'The subject takes the nominative. The masculine definite article is der.',
    example: ['Der Mann', 'arbeitet.'],
    roles: ['Subject · nominative', 'Conjugated verb'],
    extra: 'Der Lehrer erklärt die Aufgabe.',
  },
  accusative: {
    name: 'Akkusativ',
    form: 'den',
    question: 'Wen oder was?',
    rule: 'Sehen takes an accusative object. For masculine nouns, der becomes den.',
    example: ['Ich', 'sehe', 'den Mann.'],
    roles: ['Subject · nominative', 'Conjugated verb', 'Object · accusative'],
    extra: 'Wir sehen den Bus.',
  },
  dative: {
    name: 'Dativ',
    form: 'dem',
    question: 'Wem?',
    rule: 'Helfen takes a dative object. For masculine nouns, der becomes dem.',
    example: ['Ich', 'helfe', 'dem Mann.'],
    roles: ['Subject · nominative', 'Conjugated verb', 'Object · dative'],
    extra: 'Sie hilft dem Nachbarn.',
  },
} as const;

export type ArticleCase = keyof typeof articleCases;
export const articleCaseIds = Object.keys(articleCases) as ArticleCase[];
export const articleOptions = ['der', 'den', 'dem'] as const;

export interface GrammarExercise {
  id: string;
  skill: ArticleCase;
  before: string;
  after: string;
  english: string;
  hint: string;
  explanation: string;
}

export const guidedArticles: GrammarExercise[] = [
  { id: 'guide-cook', skill: 'nominative', before: '', after: 'Koch arbeitet.', english: 'The cook is working.',
    hint: 'Who is working? The cook is the subject.', explanation: 'Koch is the subject of arbeitet, so der Koch is nominative.' },
  { id: 'guide-teacher', skill: 'accusative', before: 'Wir sehen', after: 'Lehrer.', english: 'We see the teacher.',
    hint: 'Whom do we see? Sehen takes an accusative object.', explanation: 'Lehrer is the object of sehen, so den Lehrer is accusative.' },
  { id: 'guide-boy', skill: 'dative', before: 'Sie hilft', after: 'Jungen.', english: 'She helps the boy.',
    hint: 'Helfen takes a dative object.', explanation: 'Jungen is the object of hilft, so dem Jungen is dative.' },
];

export const typedArticles: GrammarExercise[] = [
  { id: 'type-train', skill: 'nominative', before: 'Heute kommt', after: 'Zug später.', english: 'The train is arriving later today.',
    hint: 'What is arriving? The subject can come after the verb.', explanation: 'Zug is the subject of kommt, even though Heute comes first. Use der Zug.' },
  { id: 'type-coat', skill: 'accusative', before: 'Ich kaufe', after: 'Mantel.', english: 'I’m buying the coat.',
    hint: 'What am I buying? The coat is the object of kaufen.', explanation: 'Mantel is the object of kaufen, so use den Mantel.' },
  { id: 'type-driver', skill: 'dative', before: 'Wir danken', after: 'Fahrer.', english: 'We thank the driver.',
    hint: 'Danken takes a dative object, just like helfen.', explanation: 'Fahrer is the object of danken, so use dem Fahrer.' },
];

export const articleReviews: GrammarExercise[] = [
  { id: 'review-dog', skill: 'nominative', before: 'Im Garten schläft', after: 'Hund.', english: 'The dog is sleeping in the garden.',
    hint: 'Who is sleeping? Look for the subject.', explanation: 'Hund is the subject of schläft, so use der Hund.' },
  { id: 'review-bus', skill: 'nominative', before: 'Um acht Uhr fährt', after: 'Bus ab.', english: 'The bus leaves at eight.',
    hint: 'What is leaving? Look for the subject.', explanation: 'Bus is the subject of fährt ab, so use der Bus.' },
  { id: 'review-key', skill: 'accusative', before: 'Hast du', after: 'Schlüssel?', english: 'Do you have the key?',
    hint: 'What do you have? The key is the object of haben.', explanation: 'Schlüssel is the object of haben, so use den Schlüssel.' },
  { id: 'review-film', skill: 'accusative', before: 'Morgen sehen wir', after: 'Film.', english: 'We’re watching the film tomorrow.',
    hint: 'What are we watching? The film is the object of sehen.', explanation: 'Film is the object of sehen, so use den Film.' },
  { id: 'review-neighbor', skill: 'dative', before: 'Morgen helfe ich', after: 'Nachbarn.', english: 'Tomorrow I’m helping the neighbour.',
    hint: 'Helfen takes a dative object.', explanation: 'Nachbarn is the object of helfen, so use dem Nachbarn.' },
  { id: 'review-colleague', skill: 'dative', before: 'Ich danke', after: 'Kollegen.', english: 'I’m thanking the colleague.',
    hint: 'Danken takes a dative object.', explanation: 'Kollegen is the object of danken, so use dem Kollegen.' },
];
