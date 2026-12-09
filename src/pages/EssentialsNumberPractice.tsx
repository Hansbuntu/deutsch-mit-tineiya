import { useState } from 'react';
import { Icon } from '../components/Icon';
import { LessonAudio } from '../components/LessonAudio';
import { SoundButton } from '../components/SoundButton';
import { extraLetters, letters } from '../data/essentials';
import {
  contactExamples, contactQuestions, isNumberAnswerCorrect, paymentPhrases, priceExamples, priceQuestions,
  type NumberQuestion,
} from '../data/everydayNumbers';

export function ContactDetails() {
  return (
    <>
      <section className="surface a2-task essentials-panel">
        <h2>Phone numbers and addresses</h2>
        <p className="a2-context">Say a phone number or postcode one digit at a time. Keep the zero at the start. A house number is usually read as a whole number.</p>
        <SpokenExamples examples={contactExamples} />
      </section>
      <NumberDictation title="Listen for contact details" questions={contactQuestions} />
      <SpellingPractice />
    </>
  );
}

export function Prices() {
  return (
    <>
      <section className="surface a2-task essentials-panel">
        <h2>Prices and payment</h2>
        <p className="a2-context">German uses a comma between euros and cents. At the till, you can hear <strong lang="de">drei Euro fünfzig</strong> for 3,50 €.</p>
        <SpokenExamples examples={priceExamples} />
      </section>
      <NumberDictation title="Listen for the price" questions={priceQuestions} />
      <section className="surface a2-task essentials-panel">
        <h2>At the till</h2>
        <SpokenExamples examples={paymentPhrases} german />
      </section>
    </>
  );
}

function SpokenExamples({ examples, german }: {
  examples: readonly { label: string; display: string; spoken: string }[];
  german?: boolean;
}) {
  return (
    <ul className="essentials-words">
      {examples.map(({ label, display, spoken }) => (
        <li key={display}>
          <div><strong lang={german ? 'de' : undefined}>{display}</strong><span>{label}</span></div>
          <SoundButton text={spoken} label={display} />
        </li>
      ))}
    </ul>
  );
}

function NumberDictation({ title, questions }: { title: string; questions: readonly NumberQuestion[] }) {
  const [index, setIndex] = useState(0);

  return (
    <section className="surface a2-task essentials-panel">
      <h2>{title}</h2>
      <NumberAttempt key={index} question={questions[index]} position={index + 1} total={questions.length}
        onNext={() => setIndex((index + 1) % questions.length)} />
    </section>
  );
}

function NumberAttempt({ question, position, total, onNext }: {
  question: NumberQuestion; position: number; total: number; onNext: () => void;
}) {
  const [answer, setAnswer] = useState('');
  const [status, setStatus] = useState<'ready' | 'missed' | 'correct' | 'revealed'>('ready');
  const finished = status === 'correct' || status === 'revealed';
  const price = question.kind === 'price';

  return (
    <>
      <p className="a2-context">{question.label} · {position} of {total}</p>
      <LessonAudio german={question.spoken} canShowTranscript={false} />
      <form onSubmit={(event) => {
        event.preventDefault();
        if (answer.trim() && !finished) setStatus(isNumberAnswerCorrect(question, answer) ? 'correct' : 'missed');
      }}>
        <div className="a2-input">
          <label htmlFor="essentials-number-answer">{price ? 'Enter the price in euros' : 'Enter the digits you heard'}</label>
          <input id="essentials-number-answer" className="field-input essentials-year-input" type="text"
            inputMode={price ? 'decimal' : 'numeric'} placeholder={price ? 'e.g. 3,50' : undefined}
            autoComplete="off" maxLength={32} readOnly={finished} value={answer} onChange={(event) => {
              setAnswer(event.target.value);
              if (status === 'missed') setStatus('ready');
            }} />
        </div>
        {status !== 'ready' && (
          <p className={`a2-feedback${status === 'missed' ? ' essentials-retry' : ''}`} role="status">
            {status === 'missed' ? 'Try again. Play the audio slowly and listen for each part.' :
              `${status === 'correct' ? 'Correct.' : 'The answer is'} ${question.display}`}
          </p>
        )}
        <div className="a2-actions">
          {finished ? (
            <button type="button" className="btn btn-primary" onClick={onNext}>Next example <Icon name="arrow-right" /></button>
          ) : (
            <>
              <button type="submit" className="btn btn-primary" disabled={!answer.trim()}>Check answer</button>
              <button type="button" className="btn btn-ghost" onClick={() => setStatus('revealed')}>Show answer</button>
            </>
          )}
        </div>
      </form>
    </>
  );
}

const letterSounds = new Map([...letters, ...extraLetters].map(([pair, spoken]) => [pair.split(' ')[1], spoken]));

function SpellingPractice() {
  const [name, setName] = useState('');
  const characters = name.normalize('NFC').match(/\p{L}/gu) ?? [];

  return (
    <section className="surface a2-task essentials-panel">
      <h2>Spell a name or street</h2>
      <p className="a2-context">Say each letter aloud, then tap it to check the German letter name.</p>
      <div className="a2-input">
        <label htmlFor="essentials-spelling">Name or street</label>
        <input id="essentials-spelling" className="field-input essentials-spelling-input" type="text"
          placeholder="e.g. Müllerstraße" value={name} onChange={(event) => setName(event.target.value)}
          autoComplete="off" autoCapitalize="off" spellCheck={false} maxLength={40} />
      </div>
      {characters.length > 0 && (
        <ol className="essentials-alphabet">
          {characters.map((letter, i) => {
            const spoken = letterSounds.get(letter.toLowerCase());
            return (
              <li key={i}><strong lang="de">{letter}</strong>
                {spoken && <SoundButton text={spoken} label={`letter ${i + 1}, ${letter}`} />}
              </li>
            );
          })}
        </ol>
      )}
      {characters.some((letter) => !letterSounds.has(letter.toLowerCase())) && (
        <p className="a2-note a2-context">Letter audio covers A–Z, Ä, Ö, Ü, and ß.</p>
      )}
    </section>
  );
}
