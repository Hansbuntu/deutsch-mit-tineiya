import type { VerbCard } from '../data/types';
import { persons, personForm, weatherVerb } from '../data/verbDeck';

export function VerbForms({card}: {card: VerbCard}) {
  return <div className="verb-forms">
    <h3>Present tense</h3>
    {weatherVerb(card) ? <p lang="de">es {card.conjugation.erSieEs}</p> : <dl lang="de">
      {persons.map(([key,label]) =>
        <div key={key}><dt>{label}</dt><dd>{personForm(card,key)}</dd></div>
      )}
    </dl>}
    {card.stemChangeNote && <p>{card.stemChangeNote}</p>}
  </div>;
}
