import type { A1UnitId } from './a1Course';
import type { A2LessonId } from './a2Lessons';

export type PatternId = A1UnitId | A2LessonId;
type Part = [german: string, role: string, focus?: true];
type Example = [english: string, ...parts: Part[]];
export type Term = [german: string, english: string, usage: string];
type Contrast = [gap: string, meaning: string, answer: string, ...mistakes: [option: string, hint: string][]];
export type Reply = [situation: string, english: string, model: string, ...alternatives: string[]];

export interface Pattern {
  title: string;
  rule: string;
  examples: [Example, Example];
  terms: [Term, Term, Term];
  contrast: Contrast;
  replies: [Reply, Reply];
}

export const exampleText = ([, ...parts]: Example) => parts.map(([de]) => de).join(' ');

export const patterns: Record<PatternId, Pattern> = {
  hello: {
    title: 'Names with heißen',
    rule: 'The verb changes with the person. Use heiße for ich and heißt for du, er, sie (she) or ihr. In a question with wie, the verb comes right after wie.',
    examples: [
      ['My name is Anna.', ['Ich', 'who'], ['heiße', 'verb', true], ['Anna.', 'name']],
      ['What’s your name?', ['Wie', 'question'], ['heißt', 'verb', true], ['du?', 'who']],
    ],
    terms: [['heißen', 'to be called', 'ich heiße · du heißt'], ['der Name', 'name', 'die Namen'], ['wie', 'how', 'Wie bitte?']],
    contrast: ['Wie ___ dein Bruder?', 'What’s your brother’s name?', 'heißt',
      ['heiße', 'Heiße goes with ich. Your brother is one other person, like er.'],
      ['heißen', 'Heißen fits several people here. For one brother, use the form for er.']],
    replies: [
      ['You meet two classmates. Ask their names together using ihr. The verb form is the same as with du.', 'What are your names?', 'Wie heißt ihr?'],
      ['Your friend introduces a sister. Ask her name using sie.', 'What’s her name?', 'Wie heißt sie?'],
    ],
  },
  'about-me': {
    title: 'Where you live and where you’re from',
    rule: 'Use wo for a place and woher for an origin. Pair wohnen with in and kommen with aus. With du, both verbs end in -st.',
    examples: [
      ['Where do you live?', ['Wo', 'place', true], ['wohnst', 'verb'], ['du?', 'who']],
      ['Where are you from?', ['Woher', 'origin', true], ['kommst', 'verb'], ['du?', 'who']],
    ],
    terms: [['wohnen', 'to live somewhere', 'ich wohne · du wohnst'], ['aus', 'from', 'aus Ghana'], ['kommen', 'to come', 'ich komme · du kommst']],
    contrast: ['Ich komme ___ Accra.', 'I’m from Accra.', 'aus',
      ['in', 'In tells you where someone lives. The speaker is giving their origin.'],
      ['nach', 'Ich komme nach Accra means I’m coming to Accra. That’s a destination.']],
    replies: [
      ['You’re getting to know a new friend. Use du to ask about their home.', 'Where do you live?', 'Wo wohnst du?'],
      ['Ask a new classmate about their origin. Use du and kommen.', 'Where are you from?', 'Woher kommst du?', 'Wo kommst du her?'],
    ],
  },
  'numbers-time': {
    title: 'Clock time and appointments',
    rule: 'Use Es ist to tell the time now. Add um before a clock time to say when something happens. The whole time phrase can go first, followed by the verb.',
    examples: [
      ['It’s eight o’clock.', ['Es', 'subject'], ['ist', 'verb'], ['acht Uhr.', 'time now', true]],
      ['The course starts at eight.', ['Um acht Uhr', 'start time', true], ['beginnt', 'verb'], ['der Kurs.', 'subject']],
    ],
    terms: [['die Uhr', 'clock or watch', 'die Uhren · acht Uhr'], ['der Kurs', 'course', 'die Kurse'], ['beginnen', 'to begin', 'der Kurs beginnt']],
    contrast: ['Der Kurs beginnt ___ neun Uhr.', 'The course starts at nine.', 'um',
      ['am', 'Am works with days such as am Mittwoch. Neun Uhr is a clock time.'],
      ['im', 'Im works with months such as im Mai. Here you need an exact time.']],
    replies: [
      ['A classmate asks when the course starts. Begin with Der Kurs.', 'The course starts at ten o’clock.', 'Der Kurs beginnt um zehn Uhr.', 'Der Kurs fängt um zehn Uhr an.'],
      ['Confirm the start time. Put the time first.', 'At eleven o’clock the course begins.', 'Um elf Uhr beginnt der Kurs.', 'Um elf Uhr fängt der Kurs an.'],
    ],
  },
  'daily-life': {
    title: 'Time first, verb second',
    rule: 'A whole time phrase counts as one position. Start with it and the subject moves behind the verb. In a statement, aufstehen splits and auf closes the sentence.',
    examples: [
      ['I get up at seven.', ['Ich', 'who'], ['stehe', 'verb', true], ['um sieben Uhr', 'when'], ['auf.', 'prefix', true]],
      ['At seven I get up.', ['Um sieben Uhr', 'when'], ['stehe', 'verb', true], ['ich', 'who'], ['auf.', 'prefix', true]],
    ],
    terms: [['aufstehen', 'to get up', 'ich stehe auf'], ['jeden Morgen', 'every morning', 'jeden Morgen um sieben'], ['früh', 'early', 'sehr früh']],
    contrast: ['Jeden Morgen ___ früh auf.', 'Every morning I get up early.', 'stehe ich',
      ['ich stehe', 'Jeden Morgen already fills position one. Put the verb directly after it.'],
      ['steht ich', 'The position is right. Check the ending for ich.']],
    replies: [
      ['Tell a friend your routine. Start with Jeden Morgen.', 'Every morning I get up at six.', 'Jeden Morgen stehe ich um sechs auf.', 'Jeden Morgen stehe ich um sechs Uhr auf.'],
      ['Your alarm is set. Begin with Um acht Uhr.', 'At eight o’clock I get up.', 'Um acht Uhr stehe ich auf.'],
    ],
  },
  'food-shopping': {
    title: 'Ordering with ein or einen',
    rule: 'The thing you order is the direct object (accusative). For masculine nouns ein becomes einen. Feminine eine and neuter ein stay the same.',
    examples: [
      ['I’d like a tea.', ['Ich', 'who'], ['möchte', 'polite wish'], ['einen Tee.', 'masculine', true]],
      ['I’d like a bread roll.', ['Ich', 'who'], ['möchte', 'polite wish'], ['ein Brötchen.', 'neuter', true]],
    ],
    terms: [['der Tee', 'tea', 'die Tees · einen Tee'], ['das Brötchen', 'bread roll', 'die Brötchen'], ['die Suppe', 'soup', 'die Suppen · eine Suppe']],
    contrast: ['Ich möchte ___ Suppe.', 'I’d like a soup.', 'eine',
      ['einen', 'Einen goes with a masculine direct object. Remember die Suppe.'],
      ['ein', 'Ein works with das Brötchen. Suppe is feminine.']],
    replies: [
      ['Order at a café. Use möchte and end with bitte.', 'I’d like a tea, please.', 'Ich möchte einen Tee, bitte.'],
      ['At the bakery, order two things using möchte.', 'I’d like a bread roll and a tea.', 'Ich möchte ein Brötchen und einen Tee.', 'Ich möchte einen Tee und ein Brötchen.'],
    ],
  },
  'getting-around': {
    title: 'Transport with mit',
    rule: 'After mit, use the dative. Der and das become dem. Die becomes der for one feminine noun. Learn the vehicle with its article.',
    examples: [
      ['I’m going by bus.', ['Ich', 'who'], ['fahre', 'verb'], ['mit dem Bus.', 'der → dem', true]],
      ['I’m going by tram.', ['Ich', 'who'], ['fahre', 'verb'], ['mit der Straßenbahn.', 'die → der', true]],
    ],
    terms: [['der Bus', 'bus', 'die Busse'], ['die Straßenbahn', 'tram', 'die Straßenbahnen'], ['das Fahrrad', 'bicycle', 'die Fahrräder']],
    contrast: ['Wir fahren mit ___ Fahrrad.', 'We’re going by bike.', 'dem',
      ['das', 'Das Fahrrad is the dictionary form. Mit changes the article.'],
      ['der', 'Mit der fits a feminine noun. Fahrrad is neuter.']],
    replies: [
      ['Tell a friend how you get to work. Use fahren.', 'I’m going by bike.', 'Ich fahre mit dem Fahrrad.', 'Ich fahre mit dem Rad.'],
      ['You and a friend choose public transport. Use wir.', 'We’re going by tram.', 'Wir fahren mit der Straßenbahn.', 'Wir fahren mit der Tram.'],
    ],
  },
  'home-family': {
    title: 'My family with mein and meine',
    rule: 'For the subject, choose the ending from the noun that follows. Mein goes with der or das. Meine goes with die, including plurals. A plural subject also changes the verb.',
    examples: [
      ['My brother lives here.', ['Mein Bruder', 'masculine', true], ['wohnt', 'one person'], ['hier.', 'where']],
      ['My parents live here.', ['Meine Eltern', 'plural', true], ['wohnen', 'two people'], ['hier.', 'where']],
    ],
    terms: [['der Bruder', 'brother', 'die Brüder'], ['die Schwester', 'sister', 'die Schwestern'], ['die Eltern', 'parents', 'meine Eltern wohnen']],
    contrast: ['___ Schwester wohnt in Köln.', 'My sister lives in Cologne.', 'Meine',
      ['Mein', 'Mein works with Bruder. Schwester is feminine.'],
      ['Meinen', 'Meinen can mark a masculine direct object. The sister is the subject.']],
    replies: [
      ['Tell your neighbour who lives here. Begin with my sister.', 'My sister lives here.', 'Meine Schwester wohnt hier.'],
      ['Tell a friend where both parents live. Start with my parents.', 'My parents live in Ghana.', 'Meine Eltern wohnen in Ghana.', 'Meine Eltern leben in Ghana.'],
    ],
  },
  messages: {
    title: 'Saying you can’t come',
    rule: 'Kann changes with the person. Keep the second verb in its basic form at the end. Put nicht before that final verb to turn down a plan.',
    examples: [
      ['I can come today.', ['Ich', 'who'], ['kann', 'modal', true], ['heute', 'when'], ['kommen.', 'infinitive', true]],
      ['I can’t come today.', ['Ich', 'who'], ['kann', 'modal', true], ['heute', 'when'], ['nicht', 'negative', true], ['kommen.', 'infinitive', true]],
    ],
    terms: [['können', 'to be able to', 'ich kann · wir können'], ['heute', 'today', 'heute Abend'], ['anrufen', 'to call', 'ich rufe an · ich kann anrufen']],
    contrast: ['Wir können heute nicht ___.', 'We can’t call today.', 'anrufen',
      ['rufen an', 'Anrufen splits when it is the main conjugated verb. Können already does that job.'],
      ['anruft', 'Können agrees with wir. The second verb stays in its dictionary form.']],
    replies: [
      ['Decline a call today. Start with Ich.', 'I can’t call today.', 'Ich kann heute nicht anrufen.'],
      ['Cancel a visit for both of you. Begin with Wir.', 'We can’t come on Monday.', 'Wir können am Montag nicht kommen.', 'Wir können Montag nicht kommen.'],
    ],
  },
  'making-plans': {
    title: 'Meeting up with sich treffen',
    rule: 'For “we meet up”, use wir treffen uns. Uns means each other here. To suggest a plan as a yes/no question, move the verb to the front.',
    examples: [
      ['We’re meeting at the entrance.', ['Wir', 'who'], ['treffen', 'verb', true], ['uns', 'each other', true], ['am Eingang.', 'where']],
      ['Shall we meet at the entrance?', ['Treffen', 'verb first', true], ['wir', 'who'], ['uns', 'each other', true], ['am Eingang?', 'where']],
    ],
    terms: [['sich treffen', 'to meet up', 'wir treffen uns'], ['der Eingang', 'entrance', 'die Eingänge · am Eingang'], ['der Bahnhof', 'train station', 'die Bahnhöfe · am Bahnhof']],
    contrast: ['Treffen wir ___ um fünf?', 'Shall we meet up at five?', 'uns',
      ['sich', 'Sich goes with er, sie or third-person plural. The subject is wir.'],
      ['euch', 'Euch means you (plural). Here the two people meeting are wir.']],
    replies: [
      ['Suggest a spot to a friend. Start with Treffen.', 'Shall we meet at the train station?', 'Treffen wir uns am Bahnhof?'],
      ['Confirm a plan. Start with Wir and use am Eingang.', 'We’re meeting at the entrance at six.', 'Wir treffen uns um sechs am Eingang.', 'Wir treffen uns am Eingang um sechs.', 'Wir treffen uns um sechs Uhr am Eingang.'],
    ],
  },
  'making-plans-again': {
    title: 'Changing plans with deshalb',
    rule: 'Deshalb introduces a result. It fills the first position in the new statement, so put the conjugated verb next and then the subject.',
    examples: [
      ['We’re going to the park.', ['Wir', 'who'], ['gehen', 'verb', true], ['in den Park.', 'where to']],
      ['That’s why we’re going to the park.', ['Deshalb', 'result', true], ['gehen', 'verb', true], ['wir', 'who'], ['in den Park.', 'where to']],
    ],
    terms: [['deshalb', 'that’s why', 'deshalb gehen wir'], ['geschlossen', 'closed', 'Das Café ist geschlossen.'], ['der Park', 'park', 'die Parks · in den Park']],
    contrast: ['Es regnet. Deshalb ___ zu Hause.', 'It’s raining. That’s why we’re staying home.', 'bleiben wir',
      ['wir bleiben', 'Deshalb has taken the first position. Which part has to be second?'],
      ['bleibt wir', 'The order works, but wir needs the plural verb ending -en.']],
    replies: [
      ['The café is closed. Explain the result with Deshalb.', 'That’s why we’re going home.', 'Deshalb gehen wir nach Hause.'],
      ['The bus is late. Start with Deshalb and use kommen.', 'That’s why I’m coming later.', 'Deshalb komme ich später.'],
    ],
  },
  'booking-an-appointment': {
    title: 'Polite requests with könnten',
    rule: 'Könnten Sie …? softens a request to someone you address formally. Start with könnten and put the action at the end. Mir identifies who receives the help.',
    examples: [
      ['Can you help me?', ['Können', 'direct', true], ['Sie', 'formal you'], ['mir', 'to me'], ['helfen?', 'action']],
      ['Could you help me?', ['Könnten', 'softer', true], ['Sie', 'formal you'], ['mir', 'to me'], ['helfen?', 'action']],
    ],
    terms: [['der Termin', 'appointment', 'die Termine · den Termin'], ['verschieben', 'to reschedule', 'den Termin verschieben'], ['bestätigen', 'to confirm', 'den Termin bestätigen']],
    contrast: ['___ Sie den Termin verschieben?', 'Could you reschedule the appointment?', 'Könnten',
      ['Könntest', 'Könntest pairs with informal du. This request uses formal Sie.'],
      ['Könnte', 'Könnte fits ich or er. Formal Sie takes the -en ending.']],
    replies: [
      ['Call the reception desk. Use Könnten Sie and den Termin.', 'Could you confirm the appointment?', 'Könnten Sie den Termin bestätigen?'],
      ['Ask the receptionist politely using könnten.', 'Could you move the appointment to Friday?', 'Könnten Sie den Termin auf Freitag verschieben?', 'Könnten Sie bitte den Termin auf Freitag verschieben?'],
    ],
  },
  'asking-for-directions': {
    title: 'Asking where something is',
    rule: 'A direct question starts with wo and the verb. Inside Können Sie mir sagen, … the wo part is an indirect question. Its conjugated verb goes last.',
    examples: [
      ['Where is the stop?', ['Wo', 'question'], ['ist', 'verb', true], ['die Haltestelle?', 'subject']],
      ['Can you tell me where the stop is?', ['Können Sie mir sagen,', 'polite opening'], ['wo', 'question'], ['die Haltestelle', 'subject'], ['ist?', 'verb last', true]],
    ],
    terms: [['die Haltestelle', 'stop', 'die Haltestellen'], ['die Post', 'post office', 'bei der Post'], ['der Ausgang', 'exit', 'die Ausgänge']],
    contrast: ['Wissen Sie, ___?', 'Do you know where the post office is?', 'wo die Post ist',
      ['wo ist die Post', 'That order works for a direct question. Here Wissen Sie introduces it.'],
      ['die Post wo ist', 'Keep wo at the beginning of the indirect question.']],
    replies: [
      ['Ask someone for directions. Begin with Wissen Sie.', 'Do you know where the exit is?', 'Wissen Sie, wo der Ausgang ist?'],
      ['Ask politely. Use Können Sie mir sagen.', 'Can you tell me where the post office is?', 'Können Sie mir sagen, wo die Post ist?'],
    ],
  },
  'exchanging-a-purchase': {
    title: 'Asking for a different size',
    rule: 'Add -er to compare sizes. Groß becomes größer and klein becomes kleiner. Before a feminine noun after eine, the adjective also needs -e. That gives größere or kleinere.',
    examples: [
      ['The jacket is bigger.', ['Die Jacke', 'subject'], ['ist', 'verb'], ['größer.', 'comparison', true]],
      ['I need a bigger jacket.', ['Ich', 'who'], ['brauche', 'verb'], ['eine', 'article'], ['größere', 'before noun', true], ['Jacke.', 'what']],
    ],
    terms: [['die Jacke', 'jacket', 'die Jacken'], ['die Größe', 'size', 'die Größen'], ['kleiner', 'smaller', 'eine kleinere Größe']],
    contrast: ['Haben Sie eine ___ Jacke?', 'Do you have a smaller jacket?', 'kleinere',
      ['kleine', 'Kleine means small. The customer wants a comparison with the first jacket.'],
      ['kleiner', 'Kleiner is the comparison. Before Jacke it needs the feminine ending too.']],
    replies: [
      ['Ask a shop assistant for another jacket. Start with Haben Sie.', 'Do you have a bigger jacket?', 'Haben Sie eine größere Jacke?'],
      ['Tell the assistant what you need. Use brauchen.', 'I need a smaller jacket.', 'Ich brauche eine kleinere Jacke.'],
    ],
  },
  'after-mein-tag': {
    title: 'Yesterday with haben and sein',
    rule: 'In the spoken past (Perfekt), the helper verb comes second and the past participle goes last. Use sein for getting up or travelling somewhere. Use haben for activities like cooking.',
    examples: [
      ['Yesterday I got up early.', ['Gestern', 'when'], ['bin', 'sein', true], ['ich', 'who'], ['früh', 'when'], ['aufgestanden.', 'participle', true]],
      ['Yesterday I cooked.', ['Gestern', 'when'], ['habe', 'haben', true], ['ich', 'who'], ['gekocht.', 'participle', true]],
    ],
    terms: [['gestern', 'yesterday', 'gestern Abend'], ['aufstehen', 'to get up', 'ich bin aufgestanden'], ['kochen', 'to cook', 'ich habe gekocht']],
    contrast: ['Gestern ___ ich um sieben aufgestanden.', 'Yesterday I got up at seven.', 'bin',
      ['habe', 'Aufstehen describes a change of state. It uses a form of sein.'],
      ['ist', 'Sein is the right helper. Use the form for ich.']],
    replies: [
      ['Retell your day in the Perfekt. Start with Gestern Abend.', 'Yesterday evening I cooked.', 'Gestern Abend habe ich gekocht.'],
      ['Describe your morning in the Perfekt. Begin with Gestern.', 'Yesterday I got up at eight.', 'Gestern bin ich um acht aufgestanden.', 'Gestern bin ich um acht Uhr aufgestanden.'],
    ],
  },
  'after-mein-zuhause': {
    title: 'Where it is or where it goes',
    rule: 'With auf, use the dative for location (wo?) and the accusative for a destination (wohin?). Liegen describes where a book is. Legen describes putting it somewhere.',
    examples: [
      ['The book is lying on the table.', ['Das Buch', 'subject'], ['liegt', 'position'], ['auf dem Tisch.', 'location', true]],
      ['I put the book on the table.', ['Ich', 'who'], ['lege', 'action'], ['das Buch', 'object'], ['auf den Tisch.', 'destination', true]],
    ],
    terms: [['der Tisch', 'table', 'die Tische'], ['liegen', 'to lie or be situated', 'das Buch liegt'], ['legen', 'to lay or put down', 'ich lege das Buch']],
    contrast: ['Ich lege mein Handy auf ___ Tisch.', 'I put my phone on the table.', 'den',
      ['dem', 'Dem describes a position. Here the table is the destination of the phone.'],
      ['der', 'Der Tisch is the subject form. Auf with a destination needs the accusative.']],
    replies: [
      ['Describe your room. Start with Mein Handy and use liegen.', 'My phone is lying on the table.', 'Mein Handy liegt auf dem Tisch.'],
      ['Tidy your room. Use Ich lege and das Buch.', 'I put the book on the bed.', 'Ich lege das Buch auf das Bett.', 'Ich lege das Buch aufs Bett.'],
    ],
  },
  'after-ueber-mich': {
    title: 'Giving a reason with weil',
    rule: 'Weil introduces a reason. Move the conjugated verb to the end of that clause. With two verbs, the infinitive comes just before the conjugated verb.',
    examples: [
      ['I want to travel.', ['Ich', 'who'], ['möchte', 'verb', true], ['reisen.', 'action']],
      ['I’m learning German because I want to travel.', ['Ich lerne Deutsch,', 'statement'], ['weil', 'reason'], ['ich', 'who'], ['reisen', 'action'], ['möchte.', 'verb last', true]],
    ],
    terms: [['weil', 'because', 'weil ich Zeit habe'], ['reisen', 'to travel', 'nach Berlin reisen'], ['verstehen', 'to understand', 'Deutsch verstehen']],
    contrast: ['Ich lerne Deutsch, weil ___.', 'I’m learning German because I want to understand films.', 'ich Filme verstehen möchte',
      ['ich möchte Filme verstehen', 'This is the order in a standalone statement. Weil sends möchte to the end.'],
      ['ich Filme möchte verstehen', 'The two verbs belong together, with the conjugated one last.']],
    replies: [
      ['A friend asks why you’re saving. Use Ich spare and weil.', 'I’m saving because I want to travel.', 'Ich spare, weil ich reisen möchte.', 'Ich spare, weil ich reisen will.'],
      ['Explain your motivation with Ich lerne Deutsch and weil.', 'I’m learning German because I want to live in Berlin.', 'Ich lerne Deutsch, weil ich in Berlin leben möchte.', 'Ich lerne Deutsch, weil ich in Berlin wohnen möchte.', 'Ich lerne Deutsch, weil ich in Berlin leben will.'],
    ],
  },
  'after-mein-leben': {
    title: 'Goals with zu or a modal verb',
    rule: 'After versuchen, use zu with the infinitive. With a separable verb like anfangen, tuck zu between an and fangen. After a modal form like möchte, leave zu out.',
    examples: [
      ['I’m trying to start early.', ['Ich', 'who'], ['versuche,', 'verb'], ['früh', 'when'], ['anzufangen.', 'an + zu + fangen', true]],
      ['I’d like to start early.', ['Ich', 'who'], ['möchte', 'modal'], ['früh', 'when'], ['anfangen.', 'no zu', true]],
    ],
    terms: [['versuchen', 'to try', 'ich versuche'], ['anfangen', 'to start', 'ich fange an · anzufangen'], ['üben', 'to practise', 'jeden Tag üben']],
    contrast: ['Ich versuche, jeden Tag ___.', 'I’m trying to practise every day.', 'zu üben',
      ['üben', 'The bare infinitive would fit möchte. Versuchen needs zu here.'],
      ['zuüben', 'Üben has no separable prefix. Write zu as its own word before üben.']],
    replies: [
      ['Describe your study habit. Start with Ich versuche.', 'I’m trying to start earlier.', 'Ich versuche, früher anzufangen.'],
      ['Share a goal using Ich möchte.', 'I’d like to practise every day.', 'Ich möchte jeden Tag üben.', 'Ich möchte täglich üben.'],
    ],
  },
};

export const patternAudio = Object.values(patterns).flatMap((pattern) => [
  ...pattern.examples.map(exampleText),
  ...pattern.terms.map(([de]) => de),
  ...pattern.replies.map(([, , model]) => model),
]);
