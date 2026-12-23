import type { ConjugationSet, ExampleSentence } from './types';

export type Tense = 'present' | 'past';
type Person = keyof ConjugationSet;

const helpers = {
  haben: {ich:'habe', du:'hast', erSieEs:'hat', wir:'haben', ihr:'habt', sieSie:'haben'},
  sein: {ich:'bin', du:'bist', erSieEs:'ist', wir:'sind', ihr:'seid', sieSie:'sind'},
  wollen: {ich:'wollte', du:'wolltest', erSieEs:'wollte', wir:'wollten', ihr:'wolltet', sieSie:'wollten'},
} satisfies Record<string,ConjugationSet>;

export interface Past {
  helper: keyof typeof helpers;
  ending: string;
  example: ExampleSentence;
}

// One short main clause per card. The complete participle is always the last
// word, except for modal pairs and the polite möchten (see below).
function perfect(de:string, en:string, helper:'haben'|'sein', modal = false): Past {
  const ending = de.slice(0,-1).split(' ').slice(modal ? -2 : -1).join(' ');
  return {helper, ending, example:{de,en}};
}
const h = (de:string,en:string) => perfect(de,en,'haben');
const s = (de:string,en:string) => perfect(de,en,'sein');
const modal = (de:string,en:string) => perfect(de,en,'haben',true);

export const pastByVerb: Record<string,Past> = {
  sein: s('Ich bin gestern sehr müde gewesen.', 'I was very tired yesterday.'),
  haben: h('Ich habe gestern Besuch gehabt.', 'I had guests yesterday.'),
  werden: s('Ich bin im Juni dreißig geworden.', 'I turned thirty in June.'),
  können: modal('Ich habe nicht kommen können.', 'I couldn’t come.'),
  müssen: modal('Ich habe gestern arbeiten müssen.', 'I had to work yesterday.'),
  wollen: modal('Wir haben ins Kino gehen wollen.', 'We wanted to go to the cinema.'),
  sollen: modal('Ich habe zu Hause bleiben sollen.', 'I was supposed to stay home.'),
  dürfen: modal('Wir haben länger bleiben dürfen.', 'We were allowed to stay longer.'),
  mögen: h('Ich habe den Film sehr gemocht.', 'I really liked the film.'),
  machen: h('Ich habe ein Foto gemacht.', 'I took a photo.'),
  gehen: s('Ich bin nach Hause gegangen.', 'I went home.'),
  kommen: s('Du bist früh gekommen.', 'You came early.'),
  sehen: h('Wir haben einen Film gesehen.', 'We watched a film.'),
  wissen: h('Ich habe die Antwort gewusst.', 'I knew the answer.'),
  kennen: h('Ich habe deinen Bruder gut gekannt.', 'I knew your brother well.'),
  sagen: h('Sie hat nichts gesagt.', 'She didn’t say anything.'),
  geben: h('Ich habe ihm das Buch gegeben.', 'I gave him the book.'),
  nehmen: h('Wir haben den Bus genommen.', 'We took the bus.'),
  finden: h('Ich habe meinen Schlüssel gefunden.', 'I found my key.'),
  denken: h('Ich habe an dich gedacht.', 'I thought of you.'),
  glauben: h('Ich habe dir geglaubt.', 'I believed you.'),
  arbeiten: h('Ich habe heute viel gearbeitet.', 'I worked a lot today.'),
  spielen: h('Die Kinder haben draußen gespielt.', 'The children played outside.'),
  lernen: h('Ich habe gestern Deutsch gelernt.', 'I studied German yesterday.'),
  wohnen: h('Ich habe in Accra gewohnt.', 'I lived in Accra.'),
  leben: h('Wir haben lange in Ghana gelebt.', 'We lived in Ghana for a long time.'),
  lieben: h('Ich habe dieses Lied geliebt.', 'I loved this song.'),
  brauchen: h('Wir haben Hilfe gebraucht.', 'We needed help.'),
  kaufen: h('Ich habe Brot gekauft.', 'I bought bread.'),
  verkaufen: h('Ich habe ein Bild verkauft.', 'I sold a painting.'),
  essen: h('Wir haben zusammen gegessen.', 'We ate together.'),
  trinken: h('Ich habe Kaffee getrunken.', 'I drank coffee.'),
  schlafen: h('Du hast gut geschlafen.', 'You slept well.'),
  lesen: h('Ich habe deine Nachricht gelesen.', 'I read your message.'),
  schreiben: h('Ich habe einen Text geschrieben.', 'I wrote a text.'),
  hören: h('Am Abend habe ich Musik gehört.', 'I listened to music in the evening.'),
  sprechen: h('Ich habe mit meiner Mutter gesprochen.', 'I spoke to my mother.'),
  verstehen: h('Ich habe die Frage verstanden.', 'I understood the question.'),
  fragen: h('Ich habe nach dem Preis gefragt.', 'I asked about the price.'),
  antworten: h('Er hat sofort geantwortet.', 'He replied immediately.'),
  helfen: h('Du hast mir sehr geholfen.', 'You helped me a lot.'),
  bringen: h('Sie hat mir Wasser gebracht.', 'She brought me water.'),
  holen: h('Ich habe meine Kamera geholt.', 'I fetched my camera.'),
  bleiben: s('Wir sind zu Hause geblieben.', 'We stayed home.'),
  fahren: s('Ich bin mit dem Bus zur Arbeit gefahren.', 'I went to work by bus.'),
  fliegen: s('Wir sind nach Berlin geflogen.', 'We flew to Berlin.'),
  laufen: s('Ich bin zum Bahnhof gelaufen.', 'I ran to the station.'),
  sitzen: h('Wir haben im Café gesessen.', 'We sat in the café.'),
  stehen: h('Das Auto hat vor dem Haus gestanden.', 'The car was parked in front of the house.'),
  liegen: h('Das Buch hat auf dem Tisch gelegen.', 'The book was lying on the table.'),
  warten: h('Ich habe auf den Bus gewartet.', 'I waited for the bus.'),
  suchen: h('Ich habe eine Wohnung gesucht.', 'I looked for an apartment.'),
  öffnen: h('Ich habe das Fenster geöffnet.', 'I opened the window.'),
  schließen: h('Du hast die Tür geschlossen.', 'You closed the door.'),
  beginnen: h('Der Film hat um acht begonnen.', 'The film started at eight.'),
  zeigen: h('Er hat mir den Weg gezeigt.', 'He showed me the way.'),
  erzählen: h('Sie hat eine Geschichte erzählt.', 'She told a story.'),
  treffen: h('Wir haben Freunde getroffen.', 'We met friends.'),
  besuchen: h('Ich habe meine Oma besucht.', 'I visited my grandma.'),
  kochen: h('Heute habe ich Suppe gekocht.', 'I made soup today.'),
  putzen: h('Ich habe die Wohnung geputzt.', 'I cleaned the apartment.'),
  waschen: h('Ich habe meine Kleidung gewaschen.', 'I washed my clothes.'),
  duschen: h('Ich habe heute Morgen geduscht.', 'I showered this morning.'),
  tragen: h('Sie hat ein rotes Kleid getragen.', 'She wore a red dress.'),
  lachen: h('Ihr habt viel gelacht.', 'You all laughed a lot.'),
  zahlen: h('Ich habe mit Karte gezahlt.', 'I paid by card.'),
  kosten: h('Das Essen hat zehn Euro gekostet.', 'The meal cost ten euros.'),
  schicken: h('Ich habe dir ein Foto geschickt.', 'I sent you a photo.'),
  bekommen: h('Ich habe eine E-Mail bekommen.', 'I received an email.'),
  verlieren: h('Ich habe meine Schlüssel verloren.', 'I lost my keys.'),
  gewinnen: h('Unsere Mannschaft hat gewonnen.', 'Our team won.'),
  reisen: s('Wir sind nach Deutschland gereist.', 'We travelled to Germany.'),
  vergessen: h('Ich habe deinen Namen vergessen.', 'I forgot your name.'),
  'sich erinnern': h('Ich habe mich an den Urlaub erinnert.', 'I remembered the holiday.'),
  hoffen: h('Ich habe auf gutes Wetter gehofft.', 'I hoped for good weather.'),
  danken: h('Ich habe ihr für die Hilfe gedankt.', 'I thanked her for the help.'),
  schmecken: h('Die Suppe hat gut geschmeckt.', 'The soup tasted good.'),
  fühlen: h('Ich habe mich gut gefühlt.', 'I felt good.'),
  schwimmen: s('Wir sind ans andere Ufer geschwommen.', 'We swam to the other shore.'),
  stellen: h('Ich habe die Flasche auf den Tisch gestellt.', 'I put the bottle on the table.'),
  passieren: s('Das ist gestern passiert.', 'That happened yesterday.'),
  entscheiden: h('Wir haben das zusammen entschieden.', 'We decided that together.'),
  regnen: h('Es hat den ganzen Tag geregnet.', 'It rained all day.'),
  schneien: h('Es hat heute Nacht geschneit.', 'It snowed last night.'),
  scheinen: h('Die Sonne hat den ganzen Tag geschienen.', 'The sun shone all day.'),
  'sich freuen': h('Wir haben uns auf das Wochenende gefreut.', 'We looked forward to the weekend.'),
  fernsehen: h('Am Abend habe ich ferngesehen.', 'I watched TV in the evening.'),
  zuhören: h('Du hast mir zugehört.', 'You listened to me.'),
  aufhören: h('Ich habe um fünf aufgehört.', 'I stopped at five.'),
  aufräumen: h('Ich habe mein Zimmer aufgeräumt.', 'I tidied my room.'),
  einladen: h('Wir haben unsere Freunde eingeladen.', 'We invited our friends.'),
  ankommen: s('Der Zug ist pünktlich angekommen.', 'The train arrived on time.'),
  vorstellen: h('Ich habe meine Schwester vorgestellt.', 'I introduced my sister.'),
  anziehen: h('Ich habe meine Jacke angezogen.', 'I put on my jacket.'),
  ausziehen: h('Ich habe die Schuhe ausgezogen.', 'I took off my shoes.'),
  heißen: h('Der Hund hat früher Max geheißen.', 'The dog used to be called Max.'),
  möchten: {helper:'wollen', ending:'', example:{de:'Ich wollte einen Kaffee.', en:'I wanted a coffee.'}},
  lassen: h('Ich habe die Tür offen gelassen.', 'I left the door open.'),
  tun: h('Was hast du gestern getan?', 'What did you do yesterday?'),
  schauen: h('Wir haben einen Film geschaut.', 'We watched a movie.'),
  aufstehen: s('Ich bin um sieben Uhr aufgestanden.', 'I got up at seven.'),
  aufwachen: s('Ich bin um sechs Uhr aufgewacht.', 'I woke up at six.'),
  anfangen: h('Der Film hat um acht angefangen.', 'The film started at eight.'),
  anrufen: h('Ich habe meine Mutter angerufen.', 'I called my mother.'),
  einkaufen: h('Ich habe heute eingekauft.', 'I went shopping today.'),
  ausgehen: s('Wir sind am Samstag ausgegangen.', 'We went out on Saturday.'),
  mitkommen: s('Du bist mitgekommen.', 'You came along.'),
  mitmachen: h('Ich habe beim Spiel mitgemacht.', 'I joined in the game.'),
  zumachen: h('Ich habe die Tür zugemacht.', 'I shut the door.'),
  aufmachen: h('Ich habe das Fenster aufgemacht.', 'I opened the window.'),
  abfahren: s('Der Zug ist um zehn Uhr abgefahren.', 'The train left at ten.'),
  einsteigen: s('Ich bin in den Bus eingestiegen.', 'I got on the bus.'),
  aussteigen: s('Ich bin an der nächsten Haltestelle ausgestiegen.', 'I got off at the next stop.'),
  zurückkommen: s('Ich bin gestern zurückgekommen.', 'I came back yesterday.'),
  abnehmen: h('Die Zahl hat abgenommen.', 'The number decreased.'),
  teilen: h('Wir haben eine Pizza geteilt.', 'We shared a pizza.'),
  frühstücken: h('Danach habe ich gefrühstückt.', 'Then I had breakfast.'),
  malen: h('Ich habe ein Bild gemalt.', 'I painted a picture.'),
  fotografieren: h('Ich habe die Blumen fotografiert.', 'I photographed the flowers.'),
  verbringen: h('Ich habe viel Zeit mit meiner Kunst verbracht.', 'I spent a lot of time on my art.'),
  versuchen: h('Ich habe es noch einmal versucht.', 'I tried again.'),
  fangen: h('Er hat den Ball gefangen.', 'He caught the ball.'),
  behalten: h('Du hast den Schlüssel behalten.', 'You kept the key.'),
  wachsen: s('Die Pflanze ist schnell gewachsen.', 'The plant grew quickly.'),
  überweisen: h('Ich habe die Miete überwiesen.', 'I transferred the rent.'),
  reservieren: h('Wir haben einen Tisch reserviert.', 'We reserved a table.'),
  tauschen: h('Wir haben die Plätze getauscht.', 'We swapped seats.'),
  baden: h('Wir haben im See gebadet.', 'We went swimming in the lake.'),
  retten: h('Sie hat eine Katze gerettet.', 'She rescued a cat.'),
  vermissen: h('Ich habe meine Familie vermisst.', 'I missed my family.'),
  liefern: h('Ihr habt das Paket geliefert.', 'You delivered the parcel.'),
  aufnehmen: h('Ich habe ein Video aufgenommen.', 'I recorded a video.'),
  bearbeiten: h('Ich habe meine Fotos bearbeitet.', 'I edited my photos.'),
  hochladen: h('Du hast das Video hochgeladen.', 'You uploaded the video.'),
  posten: h('Ich habe gestern ein Video gepostet.', 'I posted a video yesterday.'),
  nachdenken: h('Ich habe darüber nachgedacht.', 'I thought about it.'),
  rausgehen: s('Wir sind kurz rausgegangen.', 'We went outside briefly.'),
};

export function pastForm(past:Past, key:Person, reflexive?:string) {
  return [helpers[past.helper][key], reflexive, past.ending].filter(Boolean).join(' ');
}

export function pastTip(past:Past) {
  if (past.helper === 'wollen') return 'To say what you wanted, use the simple past of wollen. Ich möchte becomes ich wollte.';
  if (past.ending.includes(' ')) return 'With another verb, use haben and put both infinitives at the end.';
  return 'Use ' + past.helper + ' here. Put ' + past.ending + ' at the end of the clause.';
}
