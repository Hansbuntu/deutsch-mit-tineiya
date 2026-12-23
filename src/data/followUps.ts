import type { StageId } from './course';
import type { Reply } from './patterns';

function follow(stage: StageId, question: string, meaning: string, direction: string, en: string, model: string, other: string, closing: string, tip: string) {
  const reply: Reply = [direction,en,model,other];
  return { stage,question,meaning,reply,closing,tip };
}

// Order matches dialogues. Alternate the extra turn when the learner repeats a conversation.
export const followUps = [
  [
    follow('sounds','Eine Frage noch. Wie heißen Sie?', 'One more question. What’s your name?', 'Give your surname as Braun.', 'My name is Braun.', 'Ich heiße Braun.', 'Mein Name ist Braun.', 'Danke. Dann bis Dienstag!',
      'Use ich heiße with a name. You can also say Mein Name ist …'),
    follow('time','Brauchen Sie eine Erinnerung?', 'Do you need a reminder?', 'Ask for a reminder on Monday.', 'Yes, on Monday, please.', 'Ja, am Montag, bitte.', 'Ja, bitte am Montag.', 'Gut, wir melden uns am Montag.',
      'Use am with a day of the week.'),
  ],
  [
    follow('transport','Kommst du zu Fuß?', 'Are you coming on foot?', 'Say no and mention the bus.', 'No, I’m coming by bus.', 'Nein, ich komme mit dem Bus.', 'Nein, ich fahre mit dem Bus.', 'Gut, die Haltestelle ist gleich neben dem Kino.',
      'Mit takes the dative. Der Bus becomes dem Bus.'),
    follow('plans','Soll ich einen Tisch reservieren?', 'Should I reserve a table?', 'Accept for two people.', 'Yes, for two, please.', 'Ja, für zwei, bitte.', 'Ja, bitte für zwei Personen.', 'Super, ich rufe gleich an.',
      'Für zwei is enough when the other person already knows you mean people.'),
  ],
  [
    follow('negative','Ja, das geht. Brauchen Sie eine Tüte?', 'Yes, you can. Do you need a bag?', 'Decline politely.', 'No, thank you.', 'Nein, danke.', 'Nein, vielen Dank.', 'Alles klar. Einen schönen Tag noch!',
      'Nein answers a yes/no question. Danke makes the refusal polite.'),
    follow('object','Ja, natürlich. Darf es noch etwas sein?', 'Yes, of course. Anything else?', 'Add a coffee.', 'A coffee, please.', 'Einen Kaffee, bitte.', 'Ich möchte noch einen Kaffee, bitte.', 'Gerne. Jetzt sind es vier Euro.',
      'Kaffee is masculine. Ordering it as the object of möchte gives einen Kaffee, even when you leave out the verb.'),
  ],
  [
    follow('basics','Ich auch! Woher kommst du?', 'Me too! Where are you from?', 'Say that you are from Ghana.', 'I come from Ghana.', 'Ich komme aus Ghana.', 'Aus Ghana.', 'Ach, wie schön! Bis morgen, Lina!',
      'Use aus for where you come from. Ghana usually takes no article.'),
    follow('present','Ich wohne auch in Accra. Was lernst du hier?', 'I also live in Accra. What are you studying here?', 'Mention German.', 'I’m learning German.', 'Ich lerne Deutsch.', 'Ich lerne hier Deutsch.', 'Dann können wir zusammen üben!',
      'With ich, lernen becomes lerne. Use Deutsch without an article for the language.'),
  ],
  [
    follow('negative','Haben Sie schon eine Fahrkarte?', 'Do you already have a ticket?', 'Say you don’t have one yet.', 'No, not yet.', 'Nein, noch nicht.', 'Nein, ich habe noch keine Fahrkarte.', 'Der Automat ist gleich dort.',
      'Noch nicht means not yet. Before a noun, try noch keine Fahrkarte.'),
    follow('plans','Brauchen Sie noch Hilfe?', 'Do you need any more help?', 'Ask where the exit is.', 'Where is the exit?', 'Wo ist der Ausgang?', 'Wo ist bitte der Ausgang?', 'Geradeaus und dann rechts.',
      'Start with wo for location, then put the verb ist before the subject.'),
  ],
  [
    follow('endings','Möchten Sie die Jacke wieder in Schwarz?', 'Would you like the jacket in black again?', 'Ask for the blue one instead.', 'I’d like the blue jacket.', 'Ich möchte die blaue Jacke.', 'Ich hätte gern die blaue Jacke.', 'In Ordnung, ich lege die blaue für Sie zurück.',
      'With die Jacke as the direct object, blau ends in -e after die.'),
    follow('cases','Wem soll ich die Jacke morgen geben?', 'Who should I give the jacket to tomorrow?', 'Say your sister is collecting it.', 'My sister is coming tomorrow.', 'Meine Schwester kommt morgen.', 'Morgen kommt meine Schwester.', 'Gut, ich gebe sie dann Ihrer Schwester.',
      'Meine Schwester is the subject. Use the singular verb kommt.'),
  ],
  [
    follow('clauses','Hast du schon eine Karte?', 'Have you already got a ticket?', 'Explain that you still need one.', 'No, I still need a ticket.', 'Nein, ich brauche noch eine Karte.', 'Nein, ich brauche noch ein Ticket.', 'Dann kaufe ich zwei Karten.',
      'Brauchen takes a direct object. Use eine Karte or ein Ticket.'),
    follow('links','Der Film ist fast ausverkauft. Soll ich schon Karten kaufen?', 'The film is nearly sold out. Should I buy tickets now?', 'Ask for two tickets.', 'Yes, buy two tickets, please.', 'Ja, kauf bitte zwei Karten.', 'Ja, bitte kauf zwei Karten.', 'Mache ich. Bis gleich!',
      'For a request to a friend, start with kauf and add bitte.'),
  ],
  [
    follow('perfect','Und hast du gestern auch ein Video gemacht?', 'Did you also make a video yesterday?', 'Answer with the Perfekt.', 'Yes, I made a video.', 'Ja, ich habe ein Video gemacht.', 'Ja, ich habe gestern ein Video gemacht.', 'Zeig es mir morgen!',
      'Put habe after ich and the participle gemacht at the end.'),
    follow('infinitive','Was möchtest du morgen fotografieren?', 'What would you like to photograph tomorrow?', 'Say you want to photograph the flowers.', 'I’d like to photograph the flowers.', 'Ich möchte die Blumen fotografieren.', 'Ich möchte morgen die Blumen fotografieren.', 'Gute Idee. Im Park blühen die Rosen.',
      'Use möchte with the infinitive fotografieren at the end, without zu.'),
  ],
];
export const followUpAudio = followUps.flat().flatMap(f => [f.question,f.reply[2],f.closing]);
