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
export const whichOptions = ['welcher', 'welchen', 'welchem'] as const;

const whichForms = {
  'which-welcher': { name: 'Masculine subject', form: 'welcher', extra: 'Welcher Zug fährt früher?' },
  'which-welchen': { name: 'Masculine direct object', form: 'welchen', extra: 'Welchen Apfel möchtest du?' },
  'which-welchem': { name: 'Masculine dative', form: 'welchem', extra: 'Mit welchem Stift schreibst du?' },
  'which-welche': { name: 'Feminine or plural', form: 'welche', extra: 'Welche Schuhe passen dir?' },
  'which-welches': { name: 'Neuter', form: 'welches', extra: 'Welches Fahrrad ist deins?' },
} as const;

export const grammarSkills = { ...articleCases, ...whichForms };
export type GrammarSkill = keyof typeof grammarSkills;
export const grammarSkillIds = Object.keys(grammarSkills) as GrammarSkill[];

export function isWhichSkill(skill: GrammarSkill): boolean {
  return Object.hasOwn(whichForms, skill);
}

export function grammarReviewTitle(skill: GrammarSkill) {
  const { form, name } = grammarSkills[skill];
  return `Review ${isWhichSkill(skill) ? form : name}`;
}

export interface GrammarExercise {
  id: string;
  skill: GrammarSkill;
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

export const whichExamples = [
  { label: 'Subject · nominative', before: '', form: 'Welcher', after: 'Bus fährt zum Bahnhof?', english: 'Which bus goes to the station?', reason: 'The bus is doing the action. “der Bus” → “welcher Bus”.' },
  { label: 'Direct object · accusative', before: '', form: 'Welchen', after: 'Bus nimmst du?', english: 'Which bus are you taking?', reason: 'The bus is the thing you take. “den Bus” → “welchen Bus”.' },
  { label: 'After mit · dative', before: 'Mit ', form: 'welchem', after: 'Bus fährst du?', english: 'Which bus are you travelling on?', reason: 'Mit takes the dative. “mit dem Bus” → “mit welchem Bus”.' },
  { label: 'Feminine · accusative', before: '', form: 'Welche', after: 'Jacke möchtest du?', english: 'Which jacket would you like?', reason: 'Jacke is feminine. The form is welche in the nominative and accusative.' },
  { label: 'Neuter · accusative', before: '', form: 'Welches', after: 'Buch liest du?', english: 'Which book are you reading?', reason: 'Buch is neuter. The form is welches in the nominative and accusative.' },
] as const;

export const guidedWhich: GrammarExercise[] = [
  { id: 'which-guide-bus-subject', skill: 'which-welcher', before: '', after: 'Bus hält am Museum?', english: 'Which bus stops at the museum?',
    hint: 'The bus does the stopping. Bus is masculine.', explanation: 'Bus is the subject, so use welcher Bus.' },
  { id: 'which-guide-bus-object', skill: 'which-welchen', before: '', after: 'Bus siehst du?', english: 'Which bus do you see?',
    hint: 'Sehen takes an accusative object.', explanation: 'Bus is the masculine object of sehen, so use welchen Bus.' },
  { id: 'which-guide-bus-dative', skill: 'which-welchem', before: 'Mit', after: 'Bus kommt sie zur Arbeit?', english: 'Which bus does she take to work?',
    hint: 'Mit takes the dative.', explanation: 'After mit, dem Bus becomes welchem Bus.' },
];

export const typedWhich: GrammarExercise[] = [
  { id: 'which-type-train', skill: 'which-welcher', before: '', after: 'Zug kommt zuerst?', english: 'Which train arrives first?',
    hint: 'Der Zug is masculine and is doing the arriving.', explanation: 'Zug is the masculine subject, so use welcher Zug.' },
  { id: 'which-type-film', skill: 'which-welchen', before: '', after: 'Film möchtest du sehen?', english: 'Which film would you like to watch?',
    hint: 'Der Film is masculine. It is what you want to watch.', explanation: 'Film is the accusative object of sehen, so use welchen Film.' },
  { id: 'which-type-key', skill: 'which-welchem', before: 'Mit', after: 'Schlüssel öffnest du die Tür?', english: 'Which key do you open the door with?',
    hint: 'Der Schlüssel is masculine, and mit takes the dative.', explanation: 'Mit dem Schlüssel becomes mit welchem Schlüssel.' },
  { id: 'which-type-bag', skill: 'which-welche', before: '', after: 'Tasche kaufst du?', english: 'Which bag are you buying?',
    hint: 'Tasche is feminine and is what you are buying.', explanation: 'The feminine accusative form is welche, so use welche Tasche.' },
  { id: 'which-type-picture', skill: 'which-welches', before: '', after: 'Bild magst du?', english: 'Which picture do you like?',
    hint: 'Bild is neuter and is the object of magst.', explanation: 'The neuter accusative form is welches, so use welches Bild.' },
];

export const whichReviews: GrammarExercise[] = [
  { id: 'which-review-shop', skill: 'which-welcher', before: '', after: 'Laden öffnet um neun?', english: 'Which shop opens at nine?',
    hint: 'Der Laden is the subject.', explanation: 'The shop is opening, so use welcher Laden.' },
  { id: 'which-review-friend', skill: 'which-welcher', before: '', after: 'Freund kommt morgen?', english: 'Which friend is coming tomorrow?',
    hint: 'Der Freund is the subject.', explanation: 'Freund is the masculine subject, so use welcher Freund.' },
  { id: 'which-review-coat', skill: 'which-welchen', before: '', after: 'Mantel trägst du heute?', english: 'Which coat are you wearing today?',
    hint: 'Der Mantel is the thing you wear.', explanation: 'Mantel takes the accusative here, so use welchen Mantel.' },
  { id: 'which-review-cheese', skill: 'which-welchen', before: '', after: 'Käse möchtest du?', english: 'Which cheese would you like?',
    hint: 'Der Käse is masculine and is the object of möchtest.', explanation: 'Use welchen Käse for a masculine direct object.' },
  { id: 'which-review-train', skill: 'which-welchem', before: 'Mit', after: 'Zug fährst du nach Köln?', english: 'Which train are you taking to Cologne?',
    hint: 'Der Zug is masculine. Mit takes the dative.', explanation: 'Mit dem Zug becomes mit welchem Zug.' },
  { id: 'which-review-colleague', skill: 'which-welchem', before: 'Mit', after: 'Kollegen sprichst du?', english: 'Which colleague are you talking to?',
    hint: 'Mit takes the dative. This question is about one male colleague.', explanation: 'Mit dem Kollegen becomes mit welchem Kollegen.' },
  { id: 'which-review-music', skill: 'which-welche', before: '', after: 'Musik hörst du gern?', english: 'Which music do you like listening to?',
    hint: 'Musik is feminine and is what you listen to.', explanation: 'Use welche Musik for the feminine accusative.' },
  { id: 'which-review-photos', skill: 'which-welche', before: '', after: 'Fotos möchtest du sehen?', english: 'Which photos would you like to see?',
    hint: 'Fotos is plural and is what you want to see.', explanation: 'Use welche Fotos in the plural accusative, just as you use welche with a feminine noun here.' },
  { id: 'which-review-room', skill: 'which-welches', before: '', after: 'Zimmer möchtest du buchen?', english: 'Which room would you like to book?',
    hint: 'Zimmer is neuter and is what you want to book.', explanation: 'Use welches Zimmer for a neuter direct object.' },
  { id: 'which-review-car', skill: 'which-welches', before: '', after: 'Auto gehört dir?', english: 'Which car belongs to you?',
    hint: 'Auto is neuter and is the subject.', explanation: 'Use welches Auto for the neuter nominative.' },
];
