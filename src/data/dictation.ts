import type { Level } from './course';

export interface Line { de: string; en?: string; rule?: string }

function line(de: string, en: string, rule: string): Line {
  return { de,en,rule };
}

// Keep these out of the study cards so the listener gets a fresh prompt.
export const dictationLines: Record<Level,Line[]> = {
  a1: [
    line('Meine Oma wohnt in Bremen.', 'My grandma lives in Bremen.', 'Meine goes with the feminine noun Oma. The verb ends in -t.'),
    line('Wir kaufen zwei rote Äpfel.', 'We are buying two red apples.', 'Apfel becomes Äpfel in the plural. After zwei, the adjective ends in -e.'),
    line('Am Sonntag schläft Paul lange.', 'Paul sleeps in on Sunday.', 'Am Sonntag fills the first position. Schläft comes before Paul.'),
    line('Das ist meine neue Tasche.', 'This is my new bag.', 'Tasche is feminine. Listen for the final e in meine and neue.'),
    line('Wann kommt der nächste Bus?', 'When is the next bus coming?', 'After the question word wann, the verb comes before the subject.'),
    line('Ich brauche noch einen Stift.', 'I still need a pen.', 'Stift is masculine. The direct object takes einen.'),
    line('Um neun Uhr ruft Mia an.', 'Mia calls at nine.', 'Anrufen separates. Ruft goes second and an closes the sentence.'),
    line('Die Schlüssel liegen im Flur.', 'The keys are in the hallway.', 'Schlüssel sounds the same in singular and plural. Die and liegen signal plural.'),
    line('Hast du heute keine Schule?', 'Do you have no school today?', 'A yes or no question starts with the verb. Keine goes with Schule.'),
    line('Ich trinke Tee mit Milch.', 'I drink tea with milk.', 'Listen for the long vowel in Tee. Mit means with.'),
    line('Wir fahren mit dem Fahrrad.', 'We go by bike.', 'Mit takes the dative. Das Fahrrad becomes dem Fahrrad.'),
    line('Mein Bruder isst gern Reis.', 'My brother likes eating rice.', 'Isst sounds like ist. The food tells you the verb is essen.'),
    line('Der Laden öffnet um zehn.', 'The shop opens at ten.', 'Use um before a clock time. Uhr can be omitted here.'),
    line('Wo ist dein Handy jetzt?', 'Where is your phone now?', 'Handy is neuter, so use dein without an ending.'),
    line('Bitte mach die Tür zu.', 'Please close the door.', 'The informal command mach comes from zumachen. Keep zu at the end.'),
  ],
  a2: [
    line('Ich bleibe daheim, weil mein Sohn krank ist.', 'I’m staying home because my son is ill.', 'Weil sends ist to the end of the reason.'),
    line('Nach der Arbeit habe ich Brot gebacken.', 'After work I baked bread.', 'Habe is second after the whole time phrase. Gebacken closes the sentence.'),
    line('Könntest du mir den Weg zeigen?', 'Could you show me the way?', 'Mir is the recipient. Den Weg is the direct object.'),
    line('Wir müssen an der nächsten Ecke abbiegen.', 'We have to turn at the next corner.', 'After müssen, the infinitive abbiegen stays together at the end.'),
    line('Obwohl es regnet, gehe ich spazieren.', 'Although it’s raining, I’m going for a walk.', 'The opening clause takes the first position, so gehe comes before ich.'),
    line('Ich weiß nicht, wann der Zug ankommt.', 'I don’t know when the train arrives.', 'Ankommt stays together at the end of an indirect question.'),
    line('Sie hat ihre Jacke im Café vergessen.', 'She forgot her jacket at the café.', 'Vergessen starts with ver-, so its past participle takes no extra ge-.'),
    line('Stell die Flasche bitte auf den Tisch.', 'Please put the bottle on the table.', 'The bottle moves to a destination, so auf takes the accusative den Tisch.'),
    line('Die Flasche steht auf dem kleinen Tisch.', 'The bottle is on the small table.', 'For location, auf takes the dative. Listen for dem and the ending in kleinen.'),
    line('Mein Zug hatte Verspätung, deshalb kam ich später.', 'My train was delayed, so I arrived later.', 'Deshalb fills the first position in the second clause. Kam comes before ich.'),
    line('Wenn du Zeit hast, ruf mich bitte zurück.', 'If you have time, please call me back.', 'Hast ends the wenn clause. The command splits zurückrufen into ruf and zurück.'),
    line('Ich versuche, jeden Morgen früher aufzustehen.', 'I’m trying to get up earlier every morning.', 'With a separable infinitive, zu goes inside the verb between auf and stehen.'),
    line('Gestern sind meine Freunde nach Köln gefahren.', 'Yesterday my friends travelled to Cologne.', 'Travel to a destination uses sein in the Perfekt. Meine Freunde takes sind.'),
    line('Kann ich den Termin auf Freitag verschieben?', 'Can I move the appointment to Friday?', 'Termin is masculine and the direct object. The infinitive follows the time phrase.'),
    line('Ich hoffe, dass dir das Geschenk gefällt.', 'I hope you like the present.', 'The gift is the subject. Gefallen takes a dative person, here dir.'),
  ],
};
