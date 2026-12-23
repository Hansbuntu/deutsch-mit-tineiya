import type { Level, StageId } from './course';
import type { Reply } from './patterns';

export type Production = 'write' | 'speak';
function probe(stage: StageId, ...reply: Reply) { return {stage,reply}; }
type Probe = ReturnType<typeof probe>;

const samples: Record<Level, [Record<Production,Probe>,Record<Production,Probe>]> = {
  a1: [
    {
      write: probe('split','Use mitbringen. Start with Ich.','I’m bringing my book.','Ich bringe mein Buch mit.'),
      speak: probe('time','Ask about the opening time using öffnen and die Bibliothek.','When does the library open?','Wann öffnet die Bibliothek?', 'Um wie viel Uhr öffnet die Bibliothek?'),
    },
    {
      write: probe('order','Start with Am Sonntag.','On Sunday I’m coming at one.','Am Sonntag komme ich um eins.', 'Am Sonntag komme ich um ein Uhr.'),
      speak: probe('object','Use möchte to order a tea.','I would like a tea, please.','Ich möchte einen Tee, bitte.', 'Ich möchte bitte einen Tee.'),
    },
  ],
  a2: [
    {
      write: probe('clauses','Start with Ich and use weil.','I’m calling because the train is late.','Ich rufe an, weil der Zug Verspätung hat.', 'Ich rufe an, weil der Zug zu spät ist.', 'Ich rufe an, weil der Zug spät kommt.'),
      speak: probe('reflexive','Suggest a time using können and uns.','Can we meet at nine?','Können wir uns um neun treffen?', 'Können wir uns um neun Uhr treffen?'),
    },
    {
      write: probe('links','Begin with Deshalb. Use the Perfekt of machen.','That’s why I took photos yesterday.','Deshalb habe ich gestern Fotos gemacht.'),
      speak: probe('indirect','Start with Wissen Sie. Use beginnen.','Do you know when the course starts?','Wissen Sie, wann der Kurs beginnt?', 'Wissen Sie, wann der Kurs anfängt?'),
    },
  ],
};

export function productionTask(level: Level, version: 0 | 1 = 0, kind: Production) {
  return samples[level][version][kind];
}
export const productionAudio = Object.values(samples).flatMap(pair => pair.flatMap(s => [s.write.reply[2],s.speak.reply[2]]));
