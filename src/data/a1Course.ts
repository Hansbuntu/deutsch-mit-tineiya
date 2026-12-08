/** Original beginner scenarios for the guided A1 path. */
interface ChoiceQuestion {
  prompt: string;
  options: string[];
  correct: number;
  feedback: string;
}

export type A1Question =
  | (ChoiceQuestion & ({ kind: 'listen'; context: string } | { kind: 'read'; context?: string; germanOptions?: boolean }))
  | { kind: 'write'; prompt: string; answers: string[]; feedback: string };

interface A1Unit {
  title: string;
  goal: string;
  tip: string;
  phrases: { de: string; en: string }[];
  questions: A1Question[];
}

export const A1_UNITS = {
  "hello": {
    title: "Say hello",
    goal: "Greet someone, give your name, and recognise a few German letters.",
    tip: "Use Hallo with anyone in a casual setting. Guten Tag is a safe polite greeting. In a name, Ä, Ö, Ü and ß each count as one letter.",
    phrases: [
      { de: "Guten Morgen!", en: "Good morning!" },
      { de: "Ich heiße Anna.", en: "My name is Anna." },
      { de: "Wie schreibt man das?", en: "How do you spell that?" },
    ],
    questions: [
      { kind: "listen", prompt: "When would you use this greeting?", context: "Guten Morgen!", options: ["In the evening","In the morning","When leaving"], correct: 1, feedback: "Guten Morgen is the morning greeting." },
      { kind: "read", prompt: "What is Kim doing?", context: "Hallo! Ich heiße Kim.", options: ["Saying goodbye","Asking for a name","Introducing themself"], correct: 2, feedback: "Ich heiße Kim gives the speaker’s name." },
      { kind: "write", prompt: "Complete the phrase for “My name is Sam”: Ich ___ Sam.", answers: ["heiße","heisse"], feedback: "Ich heiße introduces your name. On a keyboard without ß, ss is accepted here." },
    ],
  },
  "about-me": {
    title: "Talk about yourself",
    goal: "Ask and answer where someone lives and comes from.",
    tip: "Komme aus says where you come from. Wohne in says where you live now. Both forms end in -e with ich.",
    phrases: [
      { de: "Woher kommst du?", en: "Where are you from?" },
      { de: "Ich komme aus Stuttgart.", en: "I’m from Stuttgart." },
      { de: "Ich wohne in Berlin.", en: "I live in Berlin." },
    ],
    questions: [
      { kind: "listen", prompt: "Where does the speaker live now?", context: "Ich komme aus Ghana. Ich wohne in Berlin.", options: ["Berlin","Ghana","Hamburg"], correct: 0, feedback: "Ich wohne in Berlin tells you the current home." },
      { kind: "read", prompt: "Which question asks where you live?", germanOptions: true, options: ["Woher kommst du?","Wo wohnst du?","Wie heißt du?"], correct: 1, feedback: "Wo wohnst du? asks about your current home." },
      { kind: "write", prompt: "Complete “I live in Bonn”: Ich ___ in Bonn.", answers: ["wohne"], feedback: "Use wohne with ich." },
    ],
  },
  "numbers-time": {
    title: "Numbers and time",
    goal: "Understand a price, a meeting time, and common numbers.",
    tip: "Wie viel? asks how much or how many. Um comes before a time, as in um acht Uhr. Use a time with Uhr for a clear full answer.",
    phrases: [
      { de: "Wie spät ist es?", en: "What time is it?" },
      { de: "Es ist acht Uhr.", en: "It’s eight o’clock." },
      { de: "Das kostet zwölf Euro.", en: "That costs twelve euros." },
    ],
    questions: [
      { kind: "listen", prompt: "What time is the meeting?", context: "Der Termin ist um neun Uhr.", options: ["8:00","10:00","9:00"], correct: 2, feedback: "Neun Uhr is nine o’clock." },
      { kind: "read", prompt: "How much is one ticket?", context: "Eine Fahrkarte kostet 13 Euro.", options: ["€13","€30","€3"], correct: 0, feedback: "The price after kostet is 13 euros." },
      { kind: "write", prompt: "Write the number word for 16 in German.", answers: ["sechzehn"], feedback: "16 is sechzehn." },
    ],
  },
  "daily-life": {
    title: "My day",
    goal: "Describe a routine with present-tense verbs and time expressions.",
    tip: "The conjugated verb is in the second position of a main clause. If a time phrase comes first, put the verb next: Heute arbeite ich. In Ich stehe um sieben Uhr auf, the separable auf comes at the end.",
    phrases: [
      { de: "Ich stehe um sieben Uhr auf.", en: "I get up at seven o’clock." },
      { de: "Heute arbeite ich zu Hause.", en: "Today I work at home." },
      { de: "Ich lerne Deutsch.", en: "I’m learning German." },
    ],
    questions: [
      { kind: "listen", prompt: "What does the speaker do in the evening?", context: "Am Abend koche ich und höre Musik.", options: ["They cook and listen to music.","They go to work.","They go shopping."], correct: 0, feedback: "Koche and höre Musik tell you the two activities." },
      { kind: "read", prompt: "Which is the correct way to say “Today I’m learning German”?", germanOptions: true, options: ["Heute ich Deutsch lerne.","Heute lerne ich Deutsch.","Heute ich lerne Deutsch."], correct: 1, feedback: "Heute takes the first position and lerne comes second." },
      { kind: "write", prompt: "Complete the separable verb aufstehen: Ich stehe um acht Uhr ___.", answers: ["auf"], feedback: "The separated prefix auf goes at the end." },
    ],
  },
  "food-shopping": {
    title: "Food and shopping",
    goal: "Order something, ask the price, and say what you’re out of.",
    tip: "Learn a noun with its article. In Ich möchte einen Kaffee, der Kaffee becomes einen Kaffee as the thing you want. Use kein or keine to say you have none.",
    phrases: [
      { de: "Ich möchte einen Kaffee, bitte.", en: "I’d like a coffee, please." },
      { de: "Was kostet das?", en: "How much does that cost?" },
      { de: "Wir haben keine Milch.", en: "We have no milk." },
    ],
    questions: [
      { kind: "listen", prompt: "What does the customer order?", context: "Für mich einen Tee und ein Stück Kuchen, bitte.", options: ["Coffee and bread","Tea and bread","Tea and a piece of cake"], correct: 2, feedback: "Tee and ein Stück Kuchen are the order." },
      { kind: "read", prompt: "What is unavailable?", context: "Wir haben heute keine Tomaten. Brot haben wir.", options: ["Tomatoes","Bread","Both"], correct: 0, feedback: "Keine Tomaten means no tomatoes." },
      { kind: "write", prompt: "Fill in the article: Ich möchte ___ Kaffee. (a coffee)", answers: ["einen"], feedback: "Kaffee is masculine and is the direct object here, so use einen." },
    ],
  },
  "getting-around": {
    title: "Find your way",
    goal: "Ask for a location and understand simple directions and transport signs.",
    tip: "Wo ist …? asks where something is. You can use geradeaus, links and rechts to give directions. Mit dem Bus means by bus.",
    phrases: [
      { de: "Wo ist der Bahnhof?", en: "Where is the train station?" },
      { de: "Gehen Sie nach links.", en: "Turn left." },
      { de: "Ich fahre mit dem Bus.", en: "I’m going by bus." },
    ],
    questions: [
      { kind: "listen", prompt: "Which direction should you go first?", context: "Gehen Sie zuerst geradeaus und dann rechts.", options: ["Straight ahead","Left","Right"], correct: 0, feedback: "Zuerst geradeaus means straight ahead first." },
      { kind: "read", prompt: "Where do you catch the train to Bonn?", context: "Zug nach Bonn · Gleis 4", options: ["Platform 2","Platform 4","Platform 6"], correct: 1, feedback: "Gleis 4 means platform 4." },
      { kind: "write", prompt: "Complete “I’m travelling by bus”: Ich fahre mit ___ Bus.", answers: ["dem"], feedback: "Mit takes the dative. Der Bus becomes dem Bus." },
    ],
  },
  "home-family": {
    title: "Home and family",
    goal: "Describe people and objects using everyday nouns and possessives.",
    tip: "Mein goes with masculine and neuter nouns in these subject examples. Meine goes with feminine nouns and plural nouns: meine Schwester, meine Eltern.",
    phrases: [
      { de: "Das ist meine Schwester.", en: "This is my sister." },
      { de: "Mein Zimmer ist klein.", en: "My room is small." },
      { de: "Meine Eltern wohnen in Ghana.", en: "My parents live in Ghana." },
    ],
    questions: [
      { kind: "listen", prompt: "What is next to the bed?", context: "Neben dem Bett steht ein kleiner Tisch.", options: ["A lamp","A small table","A chair"], correct: 1, feedback: "Ein kleiner Tisch is a small table." },
      { kind: "read", prompt: "Who lives in Hamburg?", context: "Meine Schwester wohnt in Hamburg. Mein Bruder wohnt in Köln.", options: ["The brother","Both of them","The sister"], correct: 2, feedback: "Meine Schwester is the sister, who lives in Hamburg." },
      { kind: "write", prompt: "Complete “my sister”: ___ Schwester.", answers: ["meine"], feedback: "Schwester is feminine, so use meine here." },
    ],
  },
  "messages": {
    title: "Messages and appointments",
    goal: "Read a short message, confirm a date, and make a polite request.",
    tip: "Use am with a day and um with a time: am Montag, um zehn Uhr. Ich kann nicht … says you can’t do something. Können Sie mir helfen? is a polite request.",
    phrases: [
      { de: "Ich kann am Montag nicht kommen.", en: "I can’t come on Monday." },
      { de: "Am Dienstag habe ich Zeit.", en: "I’m free on Tuesday." },
      { de: "Können Sie mir helfen?", en: "Can you help me?" },
    ],
    questions: [
      { kind: "listen", prompt: "When is the new appointment?", context: "Ihr Termin ist jetzt am Freitag um elf Uhr.", options: ["Monday at eleven","Friday at eleven","Friday at ten"], correct: 1, feedback: "Am Freitag um elf Uhr is Friday at eleven." },
      { kind: "read", prompt: "What does Mia need to do?", context: "Hallo Mia, ich bin krank. Kannst du mich heute anrufen? Danke, Lea.", options: ["Visit Lea today","Call Lea tomorrow","Call Lea today"], correct: 2, feedback: "Heute anrufen means call today." },
      { kind: "write", prompt: "Complete “The appointment is on Monday at ten”: Der Termin ist ___ Montag um zehn Uhr.", answers: ["am"], feedback: "Use am for a day of the week." },
    ],
  },
} satisfies Record<string, A1Unit>;

export type A1UnitId = keyof typeof A1_UNITS;
export const A1_UNIT_IDS = Object.keys(A1_UNITS) as A1UnitId[];

export type A1CheckpointQuestion = A1Question & { unit: A1UnitId };

export const A1_CHECKPOINTS: readonly A1CheckpointQuestion[][] = [
  [
    { unit: "hello", kind: "listen", prompt: "What is the speaker saying?", context: "Guten Abend! Schön, dass du da bist.", options: ["Good morning","Good evening","Goodbye"], correct: 1, feedback: "Guten Abend is an evening greeting." },
    { unit: "numbers-time", kind: "listen", prompt: "What time does the shop close?", context: "Das Geschäft schließt um fünf Uhr.", options: ["Four o’clock","Six o’clock","Five o’clock"], correct: 2, feedback: "Um fünf Uhr means at five." },
    { unit: "food-shopping", kind: "listen", prompt: "How much does the bread cost?", context: "Das Brot kostet drei Euro.", options: ["€3","€2","€4"], correct: 0, feedback: "Drei Euro is €3." },
    { unit: "getting-around", kind: "listen", prompt: "Where should you turn?", context: "Biegen Sie an der Ampel links ab.", options: ["At the station","At the traffic light","At the school"], correct: 1, feedback: "An der Ampel means at the traffic light." },
    { unit: "about-me", kind: "read", prompt: "Where is Leon from?", context: "Ich heiße Leon. Ich komme aus Österreich und wohne in Bremen.", options: ["Germany","Switzerland","Austria"], correct: 2, feedback: "Ich komme aus Österreich gives his country of origin." },
    { unit: "daily-life", kind: "read", prompt: "What does the writer do at 8 a.m.?", context: "Um sieben Uhr frühstücke ich. Um acht Uhr fahre ich zur Arbeit.", options: ["They travel to work.","They have breakfast.","They wake up."], correct: 0, feedback: "Um acht Uhr fahre ich zur Arbeit means going to work at eight." },
    { unit: "home-family", kind: "read", prompt: "Who does Nia live with?", context: "Ich wohne mit meiner Mutter. Mein Bruder wohnt in Bonn.", options: ["Her brother","Her mother","Her parents"], correct: 1, feedback: "Mit meiner Mutter means with her mother." },
    { unit: "messages", kind: "read", prompt: "What is the new day?", context: "Der Termin am Dienstag fällt aus. Bitte kommen Sie am Donnerstag.", options: ["Tuesday","Wednesday","Thursday"], correct: 2, feedback: "Bitte kommen Sie am Donnerstag gives the new day." },
    { unit: "hello", kind: "write", prompt: "Fill in “My name is Lina”: Ich ___ Lina.", answers: ["heiße","heisse"], feedback: "Ich heiße introduces a name." },
    { unit: "about-me", kind: "write", prompt: "Fill in “I’m from Ghana”: Ich komme ___ Ghana.", answers: ["aus"], feedback: "Use aus to name where you come from." },
    { unit: "food-shopping", kind: "write", prompt: "Fill in the article in “I’d like a tea”: Ich möchte ___ Tee.", answers: ["einen"], feedback: "Der Tee becomes einen Tee as a masculine direct object." },
    { unit: "messages", kind: "write", prompt: "Fill in “on Friday at nine”: Am Freitag ___ neun Uhr.", answers: ["um"], feedback: "Use um before an exact time." },
  ],
  [
    { unit: "hello", kind: "listen", prompt: "What does the speaker want?", context: "Hallo! Wie heißt du?", options: ["To know your name","To say good night","To ask the price"], correct: 0, feedback: "Wie heißt du? asks for your name." },
    { unit: "numbers-time", kind: "listen", prompt: "What time is the class?", context: "Der Kurs beginnt um elf Uhr.", options: ["Ten o’clock","Eleven o’clock","Twelve o’clock"], correct: 1, feedback: "Elf Uhr means eleven o’clock." },
    { unit: "food-shopping", kind: "listen", prompt: "What is the customer ordering?", context: "Einen Kaffee und ein Brötchen, bitte.", options: ["Tea and cake","Bread and tea","Coffee and a bread roll"], correct: 2, feedback: "Ein Brötchen is a bread roll." },
    { unit: "getting-around", kind: "listen", prompt: "Which way do you go at the bakery?", context: "Gehen Sie an der Bäckerei nach rechts.", options: ["Right","Left","Straight on"], correct: 0, feedback: "Nach rechts means to the right." },
    { unit: "about-me", kind: "read", prompt: "Where does Ela live now?", context: "Ich bin Ela. Ich komme aus der Türkei. Jetzt wohne ich in Dresden.", options: ["In Turkey","In Dresden","In Berlin"], correct: 1, feedback: "Jetzt wohne ich in Dresden describes her current home." },
    { unit: "daily-life", kind: "read", prompt: "What happens after breakfast?", context: "Ich frühstücke um sieben. Danach fahre ich mit dem Fahrrad zur Schule.", options: ["They go shopping.","They make lunch.","They cycle to school."], correct: 2, feedback: "Mit dem Fahrrad zur Schule means to school by bike." },
    { unit: "home-family", kind: "read", prompt: "Where is the book?", context: "Das Buch liegt auf dem Tisch. Die Tasche steht neben dem Stuhl.", options: ["On the table","Next to the chair","Inside the bag"], correct: 0, feedback: "Auf dem Tisch means on the table." },
    { unit: "messages", kind: "read", prompt: "When should Ben call?", context: "Hallo Ben, heute habe ich keine Zeit. Ruf mich bitte morgen an. Grüße, Pia", options: ["Today","Tomorrow","On Monday"], correct: 1, feedback: "Morgen means tomorrow." },
    { unit: "hello", kind: "write", prompt: "Complete “Good morning”: Guten ___.", answers: ["Morgen"], feedback: "Guten Morgen is the morning greeting." },
    { unit: "about-me", kind: "write", prompt: "Complete “I live in Berlin”: Ich ___ in Berlin.", answers: ["wohne"], feedback: "Use wohne with ich." },
    { unit: "food-shopping", kind: "write", prompt: "Complete “We have no milk”: Wir haben ___ Milch.", answers: ["keine"], feedback: "Milch is feminine. Use keine here." },
    { unit: "messages", kind: "write", prompt: "Complete “The appointment is on Tuesday”: Der Termin ist ___ Dienstag.", answers: ["am"], feedback: "Use am with a day of the week." },
  ],
];

export const a1AudioTexts = [
  ...Object.values(A1_UNITS).flatMap((unit) => [
    ...unit.phrases.map((phrase) => phrase.de),
    ...unit.questions.flatMap((question) => question.kind === 'listen' ? [question.context] : []),
  ]),
  ...A1_CHECKPOINTS.flatMap((version) => version.flatMap((question) =>
    question.kind === 'listen' ? [question.context] : [],
  )),
];
