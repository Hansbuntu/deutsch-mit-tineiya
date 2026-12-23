import { useState } from 'react';
import type { VerbCard } from '../data/types';
import { persons, personForm, impersonalVerb } from '../data/verbDeck';
import { pastByVerb, pastTip, type Tense } from '../data/verbPast';
import { Seg } from './Seg';
import { SoundButton } from './SoundButton';

export function TenseSwitch({tense, change}: {tense:Tense; change:(value:Tense)=>void}) {
  return <div className="tense-switch">
    <Seg<Tense> light label="Verb tense" value={tense} onChange={change}
      options={[{value:'present',label:'Present'},{value:'past',label:'Past'}]} />
  </div>;
}

export function VerbExample({card, tense}: {card:VerbCard; tense:Tense}) {
  const past = tense === 'past' ? pastByVerb[card.infinitive] : undefined;
  const example = past?.example ?? card.example;
  if (!example) return null;
  const focus = past ? past.ending || 'wollte' : card.prefix;
  const index = focus ? example.de.toLowerCase().lastIndexOf(' ' + focus) + 1 : 0;
  const before = index ? example.de.slice(0,index) : example.de;
  const lead = past && past.ending ? before.split(/\b(habe|hast|hat|haben|habt|bin|bist|ist|sind|seid)\b/i) : [before];
  return <div className="verb-example">
    <div>
      <p className="example-de" lang="de">
        {lead.map((part,i) => i % 2 ? <strong key={i} className="prefix-highlight">{part}</strong> : part)}
        {!!index && focus && <><strong className="prefix-highlight">{focus}</strong>{example.de.slice(index+focus.length)}</>}
      </p>
      <p className="example-en">{example.en}</p>
    </div>
    <SoundButton text={example.de} label="the example" />
  </div>;
}

export function VerbForms({card, tense = 'present'}: {card: VerbCard; tense?: Tense}) {
  const past = tense === 'past' ? pastByVerb[card.infinitive] : undefined;
  const tip = past ? pastTip(past) : card.stemChangeNote;
  return <div className="verb-forms">
    <h3>{past ? past.helper === 'wollen' ? 'Past · Präteritum' : 'Past · Perfekt' : 'Present tense'}</h3>
    {impersonalVerb(card) ? <p lang="de">es {personForm(card,'erSieEs',tense)}</p> : <dl lang="de">
      {persons.map(([key,label]) =>
        <div key={key}><dt>{label}</dt><dd>{personForm(card,key,tense)}</dd></div>
      )}
    </dl>}
    {tip && <p>{tip}</p>}
  </div>;
}

export function VerbLookup({card,initial}: {card: VerbCard; initial:Tense}) {
  const [tense,setTense] = useState<Tense>(initial);
  return <div className="verb-lookup">
    <TenseSwitch tense={tense} change={setTense} />
    <VerbExample card={card} tense={tense} />
    <VerbForms card={card} tense={tense} />
  </div>;
}
