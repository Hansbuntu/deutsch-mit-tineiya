import type { Dialogue } from './a1Practice';

// Keep the situations independent of the conversation UI so both paths can reuse them.
export const roleplays: Dialogue[] = [
  {
    title: 'Meet a classmate', goal: 'Introduce yourself as Lina, say you live in Accra and ask about your classmate.',
    turns: {
      start: { de: 'Hallo, ich bin Ben. Wie heißt du?', en: 'Hi, I’m Ben. What’s your name?', replies: [
        { de: 'Ich wohne in Accra.', hint: 'Wie heißt du asks for a name. Wohnen is about your home.' },
        { de: 'Hallo, ich heiße Lina.', next: 'home' },
        { de: 'Wie bitte?', next: 'repeat' },
      ] },
      repeat: { de: 'Wie ist dein Name?', en: 'What’s your name?', replies: [
        { de: 'Mein Name ist Lina.', next: 'home' }, { de: 'Danke, gut.', hint: 'Give your name first.' },
      ] },
      home: { de: 'Und wo wohnst du?', en: 'And where do you live?', replies: [
        { de: 'Ich wohne in Accra. Und du?', next: 'done' },
        { de: 'Ich komme aus Berlin.', hint: 'Wo asks where you live now. Woher asks about your origin.' },
      ] },
      done: { de: 'Ich wohne auch in Accra. Bis morgen!', en: 'I live in Accra too. See you tomorrow!' },
    },
  },
  {
    title: 'Find your train', goal: 'Ask where the train for Bonn leaves, check the time and thank the assistant.',
    turns: {
      start: { de: 'Guten Tag. Wie kann ich Ihnen helfen?', en: 'Hello. How can I help?', replies: [
        { de: 'Wo fährt der Zug nach Bonn ab?', next: 'platform' },
        { de: 'Ich komme aus Bonn.', hint: 'Aus Bonn gives your origin. Ask about the train to Bonn.' },
      ] },
      platform: { de: 'Heute von Gleis drei.', en: 'From platform three today.', replies: [
        { de: 'Wie viel kostet das?', hint: 'Ask when it departs, using wann.' },
        { de: 'Und wann fährt er ab?', next: 'time' },
        { de: 'Gleis drei, richtig?', next: 'confirm' },
      ] },
      confirm: { de: 'Genau, Gleis drei.', en: 'Exactly, platform three.', replies: [
        { de: 'Wann fährt der Zug ab?', next: 'time' }, { de: 'Wie heißt der Zug?', hint: 'Ask for the departure time.' },
      ] },
      time: { de: 'Um halb zwölf.', en: 'At eleven thirty.', replies: [
        { de: 'Also um zwölf Uhr dreißig. Danke!', hint: 'Halb zwölf is halfway to twelve.' },
        { de: 'Gut, um elf Uhr dreißig. Vielen Dank!', next: 'done' },
      ] },
      done: { de: 'Gerne. Gute Fahrt!', en: 'You’re welcome. Have a good trip!' },
    },
  },
  {
    title: 'Exchange a jacket', goal: 'The jacket is too small. Ask for a larger one and arrange to collect it tomorrow.',
    turns: {
      start: { de: 'Guten Tag. Was stimmt mit der Jacke nicht?', en: 'Hello. What’s wrong with the jacket?', replies: [
        { de: 'Sie ist zu klein. Haben Sie eine größere?', next: 'size' },
        { de: 'Sie ist zu groß. Ich brauche eine kleinere.', hint: 'That asks for a smaller one. You need a bigger size.' },
        { de: 'Kann ich die Jacke umtauschen?', next: 'why' },
      ] },
      why: { de: 'Ja, warum möchten Sie sie umtauschen?', en: 'Yes, why would you like to exchange it?', replies: [
        { de: 'Weil sie mir zu klein ist.', next: 'size' },
        { de: 'Weil sie mir gut passt.', hint: 'Gut passen means it fits well. Explain the problem.' },
      ] },
      size: { de: 'Die größere Jacke kommt erst morgen. Soll ich sie für Sie reservieren?', en: 'The larger jacket won’t arrive until tomorrow. Shall I reserve it?', replies: [
        { de: 'Nein, ich nehme sie jetzt mit.', hint: 'Erst morgen means you can’t take it now.' },
        { de: 'Ja, bitte. Wann kann ich sie abholen?', next: 'collect' },
      ] },
      collect: { de: 'Ab vierzehn Uhr. Bitte bringen Sie den Kassenbon mit.', en: 'From two in the afternoon. Please bring the receipt.', replies: [
        { de: 'Dann komme ich um drei und bringe den Bon mit.', next: 'done' },
        { de: 'Ich komme um zwölf ohne Kassenbon.', hint: 'Arrive after two and bring your receipt.' },
      ] },
      done: { de: 'Alles klar. Bis morgen!', en: 'All right. See you tomorrow!' },
    },
  },
  {
    title: 'Explain a delay', goal: 'Your bus is late. Move a meeting to six and agree on a place.',
    turns: {
      start: { de: 'Bist du schon am Kino? Der Film beginnt gleich.', en: 'Are you at the cinema yet? The film starts any minute.', replies: [
        { de: 'Ja, ich bin schon da.', hint: 'Schon da means already there. Explain why you are late.' },
        { de: 'Nein, ich komme später, weil mein Bus Verspätung hat.', next: 'next' },
      ] },
      next: { de: 'Dann sehen wir uns den nächsten Film an. Wann kannst du da sein?', en: 'Then we’ll see the next film. When can you be here?', replies: [
        { de: 'Um sechs. Passt dir das?', next: 'place' },
        { de: 'Um halb sechs.', hint: 'Halb sechs is 5:30. Suggest six o’clock.' },
      ] },
      place: { de: 'Ja. Wollen wir uns vor dem Eingang treffen?', en: 'Yes. Shall we meet outside the entrance?', replies: [
        { de: 'Ja, bis sechs vor dem Eingang!', next: 'done' },
        { de: 'Wo genau ist der Eingang?', next: 'clarify' },
        { de: 'Nein, ich bleibe zu Hause.', hint: 'You want to accept the plan or clarify where to go.' },
      ] },
      clarify: { de: 'Direkt neben dem Café.', en: 'Right next to the café.', replies: [
        { de: 'Also hinter dem Kino?', hint: 'Neben means beside.' },
        { de: 'Gut, dann bis sechs am Eingang!', next: 'done' },
      ] },
      done: { de: 'Bis gleich! Ich kaufe schon mal die Karten.', en: 'See you soon. I’ll go ahead and buy the tickets.' },
    },
  },
  {
    title: 'Tell a friend about yesterday', goal: 'Explain that you took photos yesterday and suggest going to the park together tomorrow.',
    turns: {
      start: { de: 'Was hast du gestern gemacht?', en: 'What did you do yesterday?', replies: [
        { de: 'Ich habe im Park Fotos gemacht.', next: 'reason' },
        { de: 'Morgen mache ich Fotos.', hint: 'Yesterday needs a past form. Try habe … gemacht.' },
      ] },
      reason: { de: 'Warum bist du in den Park gegangen?', en: 'Why did you go to the park?', replies: [
        { de: 'Um acht Uhr.', hint: 'Warum asks for a reason, not a time.' },
        { de: 'Weil das Licht dort so schön war.', next: 'plan' },
      ] },
      plan: { de: 'Ich fotografiere auch gern.', en: 'I like taking photos too.', replies: [
        { de: 'Wollen wir morgen zusammen in den Park gehen?', next: 'time' },
        { de: 'Gestern waren wir im Park.', hint: 'Make a suggestion for tomorrow.' },
      ] },
      time: { de: 'Gern. Passt dir der Nachmittag?', en: 'Gladly. Does the afternoon work for you?', replies: [
        { de: 'Ja, um neun Uhr morgens.', hint: 'Morgens is in the morning. Choose an afternoon time.' },
        { de: 'Ja, treffen wir uns um drei am Eingang?', next: 'done' },
      ] },
      done: { de: 'Perfekt, ich bringe meine Kamera mit.', en: 'Perfect, I’ll bring my camera.' },
    },
  },
];
