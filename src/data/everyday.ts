import type { IconName, SentenceCard } from './types';

// These short decks point to existing word records so progress follows the learner.
export const dailyWords: Record<string, string[]> = {
  'daily-nouns': [
    'Wohnung','Miete','Küche','Wasser','Brot','Preis','Geld','Karte','Fahrkarte','Bahnhof',
    'Bus','Apotheke','Termin','Arbeit','Kurs','Frage','Nachricht','Foto','Idee','Musik',
  ],
  'daily-adjectives': [
    'gut','schlecht','groß','klein','neu','alt','teuer','günstig','schnell','langsam',
    'leicht','schwer','wichtig','fertig','frei','besetzt','müde','hungrig','krank','gesund',
  ],
  'daily-time': [
    'jetzt','später','bald','gleich','sofort','gestern','zuerst','danach','schon','noch',
    'immer','oft','manchmal','selten','nie','hier','dort','links','rechts','draußen',
  ],
  'daily-links': [
    'und','oder','aber','weil','dass','wenn','deshalb','obwohl','bevor','nachdem',
    'mit','ohne','für','bei','seit','nach','aus','in','auf','um',
  ],
};

function phrase(id:string, icon:IconName, de:string, en:string, level:'A1'|'A2'='A1'): SentenceCard {
  return {id:'daily-'+id,type:'sentence',source:'curated',topicIds:['daily-phrases'],
    partOfSpeech:'phrase',image:{kind:'icon',icon},de,en,level};
}

export const dailyPhrases = [
  phrase('slow','category-communication','Können Sie bitte etwas langsamer sprechen?','Could you speak a little more slowly, please?'),
  phrase('repeat','category-question','Kannst du das noch einmal sagen?','Can you say that again?'),
  phrase('word','book','Wie sagt man das auf Deutsch?','How do you say that in German?'),
  phrase('write','newspaper','Können Sie das bitte aufschreiben?','Could you write that down, please?'),
  phrase('learn','category-communication','Ich lerne noch Deutsch.','I’m still learning German.'),
  phrase('cost','money','Wie viel macht das zusammen?','How much is that altogether?'),
  phrase('receipt','bill','Kann ich bitte den Kassenbon haben?','Could I have the receipt, please?'),
  phrase('takeaway','coffee-cup','Zum Mitnehmen, bitte.','To go, please.'),
  phrase('size','category-clothing','Haben Sie das eine Nummer größer?','Do you have this one size larger?','A2'),
  phrase('checkout','shopping-bag','Wo kann ich bezahlen?','Where can I pay?'),
  phrase('bus','bus-enter','Fährt dieser Bus zum Bahnhof?','Does this bus go to the station?'),
  phrase('change','train','Wo muss ich umsteigen?','Where do I have to change?'),
  phrase('late','clock','Ich komme zehn Minuten später.','I’ll be ten minutes late.'),
  phrase('meet','walk-together','Treffen wir uns vor dem Eingang?','Shall we meet in front of the entrance?'),
  phrase('appointment','calendar','Ich möchte einen Termin vereinbaren.','I’d like to make an appointment.','A2'),
  phrase('move','calendar','Können wir den Termin verschieben?','Can we reschedule the appointment?','A2'),
  phrase('help','category-person','Ich brauche dringend Hilfe.','I urgently need help.'),
  phrase('pain','category-body','Ich habe seit gestern Kopfschmerzen.','I’ve had a headache since yesterday.','A2'),
  phrase('call','phone-call','Ich rufe dich später zurück.','I’ll call you back later.'),
  phrase('camera','clapperboard','Darf ich hier filmen?','May I film here?'),
];
