import { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { HeroBackdrop } from '../components/HeroBackdrop';
import { Icon } from '../components/Icon';
import { SoundButton } from '../components/SoundButton';
import { EssentialsAudio } from '../components/EssentialsAudio';
import {
  bundledYears, calendarGroups, datePhrases, extraLetters, germanYearParts, letters, numberGroups,
  practiceYears, sampleYears, spellingPhrases,
} from '../data/essentials';
import { numberToWords } from '../lib/numbers';
import { ContactDetails, Prices } from './EssentialsNumberPractice';
import { EssentialsTime } from './EssentialsTime';
import './A2Path.css';
import './Essentials.css';

const topics = [
  { id: 'numbers', title: 'Numbers', Panel: Numbers },
  { id: 'alphabet', title: 'Alphabet', Panel: Alphabet },
  { id: 'calendar', title: 'Days & months', Panel: Calendar },
  { id: 'years', title: 'Years', Panel: Years },
  { id: 'time', title: 'Time', Panel: EssentialsTime },
];

export function Essentials() {
  const [params] = useSearchParams();
  const topic = topics.find(({ id }) => id === params.get('topic')) ?? topics[0];
  const { Panel } = topic;

  return (
    <div className="a2-page tab-page essentials">
      <HeroBackdrop className="tab-waves" />
      <header className="a2-heading on-waves">
        <Link className="a2-back" to="/a1"><Icon name="arrow-left" /> A1 path</Link>
        <h1 className="title-xl">German essentials</h1>
        <p className="lede">Learn the words for spelling, counting, and talking about dates and times.</p>
      </header>
      <nav className="surface essentials-nav" aria-label="Essentials topics">
        {topics.map(({ id, title }) => (
          <Link key={id} to={`/a1/essentials?topic=${id}`} aria-current={topic.id === id ? 'page' : undefined}>
            {title}
          </Link>
        ))}
      </nav>
      <Panel />
    </div>
  );
}

function WordList({ words }: { words: readonly (readonly [string, string])[] }) {
  return (
    <ul className="essentials-words">
      {words.map(([german, gloss]) => (
        <li key={german}>
          <div><strong lang="de">{german}</strong><span>{gloss}</span></div>
          <SoundButton text={german} label={german} />
        </li>
      ))}
    </ul>
  );
}

function Numbers() {
  const [params] = useSearchParams();
  const practice = params.get('practice');
  const section = practice === 'contact' || practice === 'prices' ? practice : 'counting';
  const sections = [
    ['counting', 'Counting'],
    ['contact', 'Contact details'],
    ['prices', 'Prices'],
  ] as const;

  return (
    <>
      <nav className="essentials-number-nav" aria-label="Number practice">
        {sections.map(([id, title]) => (
          <Link key={id} className="btn btn-sm btn-ghost" aria-current={section === id ? 'page' : undefined}
            to={`/a1/essentials?topic=numbers${id === 'counting' ? '' : `&practice=${id}`}`}>{title}</Link>
        ))}
      </nav>
      {section === 'contact' ? <ContactDetails /> : section === 'prices' ? <Prices /> : <Counting />}
    </>
  );
}

function Counting() {
  return (
    <>
      {numberGroups.map(({ title, numbers }) => (
        <section key={title} className="surface a2-task essentials-panel">
          <h2>{title}</h2>
          {title === 'Build a number' && (
            <div className="essentials-note">
              <p>For numbers like 21–29 and 31–39, say the ones before the tens and join them with <strong lang="de">und</strong>.</p>
              <p><b>54</b> = <span lang="de">vier + und + fünfzig</span>. Write it as one word.</p>
              <p>For hundreds, start with <strong lang="de">hundert</strong>. <b>245</b> is <span lang="de">zweihundertfünfundvierzig</span>.</p>
            </div>
          )}
          <ul className="essentials-words">
            {numbers.map((number) => {
              const word = numberToWords(number, 'de');
              return (
                <li key={number}>
                  <div><strong>{number}</strong><span lang="de">{word}</span></div>
                  <SoundButton text={word} label={word} />
                </li>
              );
            })}
          </ul>
        </section>
      ))}
    </>
  );
}

function AlphabetGrid({ entries }: { entries: readonly (readonly [string, string])[] }) {
  return (
    <ul className="essentials-alphabet">
      {entries.map(([pair, speech]) => (
        <li key={pair}><strong lang="de">{pair}</strong><SoundButton text={speech} label={pair} /></li>
      ))}
    </ul>
  );
}

function Alphabet() {
  return (
    <>
      <section className="surface a2-task essentials-panel">
        <h2>Letter names</h2>
        <p className="a2-context">Tap the speaker to hear how to say a letter when spelling a name.</p>
        <AlphabetGrid entries={letters} />
        <h3>Ä, Ö, Ü and ß</h3>
        <p className="a2-context">Ä, Ö and Ü are umlaut vowels. ß is called <span lang="de">Eszett</span>.</p>
        <AlphabetGrid entries={extraLetters} />
      </section>
      <section className="surface a2-task essentials-panel">
        <h2>Ask someone to spell a word</h2>
        <WordList words={spellingPhrases} />
        <div className="a2-actions">
          <Link className="btn btn-ghost" to="/a1/essentials?topic=numbers&practice=contact">Contact details and spelling <Icon name="arrow-right" /></Link>
        </div>
      </section>
    </>
  );
}

function Calendar() {
  return (
    <>
      {calendarGroups.map(({ title, note, words }) => (
        <section key={title} className="surface a2-task essentials-panel">
          <h2>{title}</h2>
          <p className="a2-context">{note}</p>
          <WordList words={words} />
        </section>
      ))}
      <section className="surface a2-task essentials-panel">
        <h2>Saying a date</h2>
        <p className="a2-context">German dates go day, month, then year. Use <strong lang="de">am</strong> for “on” a date. The day is an ordinal, like “first” or “third.”</p>
        <WordList words={datePhrases} />
      </section>
    </>
  );
}

function Years() {
  return (
    <>
      <section className="surface a2-task essentials-panel">
        <h2>How to say a year</h2>
        <div className="essentials-note">
          <p><strong>1100–1999</strong> · Say the century as hundreds, then read the last two digits as one number. For <b>1954</b>, say <span lang="de">neunzehnhundert + vierundfünfzig</span>. For <b>1800</b>, stop at <span lang="de">achtzehnhundert</span>.</p>
          <p><strong>2000 and later</strong> · Count in thousands. For <b>2026</b>, say <span lang="de">zweitausend + sechsundzwanzig</span>.</p>
        </div>
        <ul className="essentials-words essentials-year-examples">
          {sampleYears.map((year) => {
            const german = germanYearParts(year).join('');
            return (
              <li key={year}>
                <div><strong>{year}</strong><span lang="de">{german}</span></div>
                <SoundButton text={german} label={String(year)} />
              </li>
            );
          })}
        </ul>
        <p className="a2-context">Use the year on its own, as in <span lang="de">Ich bin 2000 geboren</span> (I was born in 2000). You can also say <span lang="de">im Jahr 2000</span>.</p>
      </section>
      <div className="essentials-pair-layout">
        <YearBuilder />
        <YearPractice />
      </div>
    </>
  );
}

function YearBuilder() {
  const [input, setInput] = useState('');
  const parts = germanYearParts(Number(input));
  return (
    <section className="surface a2-task essentials-panel">
      <h2>Build a year</h2>
      <div className="a2-input">
        <label htmlFor="essentials-year">Enter a year (1–9999)</label>
        <input id="essentials-year" className="field-input essentials-year-input"
          type="text" inputMode="numeric" maxLength={4} placeholder="e.g. 1954" value={input}
          autoComplete="off" onChange={(event) => setInput(event.target.value.replace(/\D/g, ''))} />
      </div>
      {parts.length > 0 && (
        <YearAnswer key={input} year={Number(input)} parts={parts} />
      )}
      {input && parts.length === 0 && <p className="a2-context" role="status">Choose a year from 1 to 9999.</p>}
    </section>
  );
}

function YearAnswer({ year, parts }: { year: number; parts: string[] }) {
  const text = parts.join('');

  return (
    <div className="essentials-year-answer">
      <div role="status">
        <strong lang="de">{text}</strong>
        {parts.length > 1 && <p lang="de">{parts.join(' + ')}</p>}
      </div>
      <EssentialsAudio text={text} label={String(year)} bundled={bundledYears.includes(year)} />
    </div>
  );
}

function YearPractice() {
  const [index, setIndex] = useState(0);
  const [revealed, setRevealed] = useState(false);
  const year = practiceYears[index];
  return (
    <section className="surface a2-task essentials-panel">
      <h2>Try a year</h2>
      <p className="a2-context">Say it aloud, then reveal the pronunciation.</p>
      <p className="essentials-year-cue">{year}</p>
      {revealed && <YearAnswer key={year} year={year} parts={germanYearParts(year)} />}
      <div className="a2-actions">
        {revealed ? (
          <button type="button" className="btn btn-primary" onClick={() => {
            setIndex((index + 1) % practiceYears.length);
            setRevealed(false);
          }}>Next year <Icon name="arrow-right" /></button>
        ) : (
          <button type="button" className="btn btn-primary" onClick={() => setRevealed(true)}>Reveal pronunciation</button>
        )}
      </div>
    </section>
  );
}
