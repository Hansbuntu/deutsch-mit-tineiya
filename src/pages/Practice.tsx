import { useRef, useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { HeroBackdrop } from '../components/HeroBackdrop';
import { Icon } from '../components/Icon';
import { InteractiveReader } from '../components/InteractiveReader';
import { PracticeMic } from '../components/PracticeResponse';
import { SceneIcon } from '../components/SceneIcon';
import { SoundButton } from '../components/SoundButton';
import { curriculum, plain, type Level, type StageId } from '../data/course';
import { dictationLines, type Line } from '../data/dictation';
import { pictures, type Picture } from '../data/language';
import { passages } from '../data/passages';
import { sentences, stories } from '../data/reader';
import { wordDiff } from '../lib/practice';
import { correction } from '../lib/patternAnswer';
import { useProgress } from '../lib/progress';
import { playPronunciation } from '../lib/speech';
import { audioKeyForText, shuffle } from '../lib/text';
import { levelStages } from '../lib/tutor';
import './A2Path.css';
import './Practice.css';

const modes = [['read','Guided reading'],['dictation','Dictation'],['think','Think in German']];
export default function Practice() {
  const { mode } = useParams();
  const [params,setParams] = useSearchParams();
  const { a1Progress } = useProgress();
  const level: Level = params.get('level') === 'a2' && a1Progress.passedISO ? 'a2' : 'a1';
  const script = mode === 'dictation' ? passages.find(p => p.topicId === params.get('script')) : undefined;
  const story = stories.find(s => s.id === params.get('story') && s.level === level);
  const query = '?level=' + level;
  return <div className="a2-page tab-page language-practice">
    <HeroBackdrop className="tab-waves" />
    <header className="a2-heading on-waves">
      <Link to="/" className="a2-back"><Icon name="arrow-left" /> Home</Link>
      <h1 className="title-xl">{modes.find(([id]) => id === mode)?.[1] ?? 'Practice'}</h1>
      <nav className="practice-tabs" aria-label="Practice">
        {modes.map(([id,title]) => <Link key={id} to={'/practice/' + id + query} aria-current={id === mode ? 'page' : undefined}>{title}</Link>)}
      </nav>
    </header>
    <div className="practice-filter on-waves">
      <label>{mode === 'dictation' ? 'Source' : 'Level'}
        <select className="field-input" value={script?.topicId ?? level} onChange={e => {
          const key = e.target.value;
          setParams(key === 'a1' || key === 'a2' ? { level:key } : { script:key, level });
        }}>
          <option value="a1">A1 · Beginner</option>
          <option value="a2" disabled={!a1Progress.passedISO}>A2 · Elementary</option>
          {mode === 'dictation' && <optgroup label="Your scripts">{passages.map(p =>
            <option key={p.topicId} value={p.topicId}>{p.title}</option>)}</optgroup>}
        </select>
      </label>
      {!a1Progress.passedISO && <Link to="/a2">Unlock A2</Link>}
    </div>
    {mode === 'dictation' ? <Dictation key={script?.topicId ?? level} level={level} script={script} />
      : mode === 'think' ? <Think key={level} level={level} />
      : story ? <ReadStory key={story.id} story={story} />
      : <section className="surface a2-task practice-library">
          <h2>Short stories</h2>
          <p className="a2-context">Tap a word for help, then answer a question about the story.</p>
          {stories.filter(s => s.level === level).map(s => <Link key={s.id} to={query + '&story=' + s.id}>
            <span lang="de">{s.title}</span><Icon name="arrow-right" /></Link>)}
          <h2>Your scripts</h2>
          {passages.map(p => <Link key={p.topicId} to={'/thema/' + p.topicId + '/passage'}>
            <span lang="de">{p.title}</span><Icon name="arrow-right" /></Link>)}
        </section>}
    {mode === 'dictation' && <div className="a2-actions">
      <Link className="btn btn-ghost" to="/generieren?mode=listen">Listening practice in Generate</Link>
    </div>}
  </div>;
}

function ReadStory({ story }: { story: typeof stories[number] }) {
  const { logActivity } = useProgress();
  const [picked,setPicked] = useState<number>();
  const correct = picked === story.answer;
  return <article>
    <h2 className="section-title" lang="de">{story.title}</h2>
    <InteractiveReader paragraphs={story.paragraphs} />
    <section className="surface a2-task">
      <h2 lang="de">{story.question}</h2>
      <div className="a2-choices">{story.options.map((choice,i) =>
        <button lang="de" className={'option' + (picked === i ? correct ? ' correct' : ' incorrect' : '')}
          key={choice} disabled={correct} onClick={() => {
            if (picked === undefined) logActivity('reading');
            setPicked(i);
          }}>{choice}</button>)}</div>
      {picked !== undefined && <p className="a2-feedback" role="status">{correct ? 'Correct!' : 'Read the story again and try another answer.'}</p>}
      <div className="a2-actions"><Link className="btn btn-primary" to={'?level=' + story.level}>All stories</Link></div>
    </section>
  </article>;
}

// Rotate unseen dictations first. Only store keys for built-in exercises.
const historyKey = (level: Level) => 'deutsch-mit-tineiya:dictation:' + level;
function historyFor(level: Level): string[] {
  try {
    const seen = JSON.parse(localStorage.getItem(historyKey(level)) ?? '[]');
    return Array.isArray(seen) ? seen : [];
  } catch { return []; }
}

function nextDeck(level: Level, pool: Line[]) {
  const seen = new Set(historyFor(level));
  const lines = [...shuffle(dictationLines[level]), ...shuffle(pool)];
  const unseen = lines.filter(l => !seen.has(audioKeyForText(l.de)));
  return unseen.length ? unseen : lines;
}

type ListeningLine = Line & { stage?: StageId };
function Dictation({ level, script }: { level: Level; script?: typeof passages[number] }) {
  const [pool] = useState(() => {
    const lines: ListeningLine[] = script ? script.paragraphs.flatMap(p => sentences(p).map(s => ({de:s.trim()})))
      : levelStages(level).flatMap(id => {
          const { forms, replies, rule } = curriculum[id];
          return [...forms.map(([,de,en]) => ({de:plain(de),en,rule,stage:id})), ...replies.map(([,en,de]) => ({de,en,rule,stage:id}))];
        });
    return [...new Map(lines.filter(l => l.de && l.de.length <= 350).map(l => [l.de,l])).values()];
  });
  const [deck,setDeck] = useState(() => script ? shuffle(pool) : nextDeck(level,pool));
  const [position,setPosition] = useState(0);
  const [score,setScore] = useState(0);
  const count = Math.min(5,deck.length);
  if (!count) return <section className="surface a2-task">Choose a script with sentences up to 350 characters long.</section>;
  if (position === count) return <RoundEnd score={score} count={count} again={() => {
    setDeck(deck.length > count ? deck.slice(count) : script ? shuffle(pool) : nextDeck(level,pool));
    setScore(0);
    setPosition(0);
  }} />;
  return <section className="surface a2-task">
    <p className="eyebrow no-rule">Sentence {position + 1} of {count}</p>
    <Transcribe key={position} line={deck[position]} next={first => {
      if (!script) {
        const seen = new Set(historyFor(level));
        const key = audioKeyForText(deck[position].de);
        if (seen.has(key)) seen.clear();
        seen.add(key);
        try { localStorage.setItem(historyKey(level),JSON.stringify([...seen])); } catch { /* Keep playing in memory. */ }
      }
      if (first) setScore(score + 1);
      setPosition(position + 1);
    }} />
  </section>;
}

function Transcribe({ line, next }: { line: ListeningLine; next: (first: boolean) => void }) {
  const input = useRef<HTMLTextAreaElement>(null);
  const { noteMiss,logActivity } = useProgress();
  const [played,setPlayed] = useState(false);
  const [text,setText] = useState('');
  const [checked,setChecked] = useState(false);
  const [missed,setMissed] = useState(false);
  const result = checked ? wordDiff(line.de,text) : undefined;
  const play = (rate: number) => { playPronunciation(line.de,rate); setPlayed(true); };
  const insert = (letter: string) => {
    const field = input.current;
    if (!field || field.value.length >= field.maxLength) return;
    field.setRangeText(letter, field.selectionStart, field.selectionEnd, 'end');
    setText(field.value);
    field.focus();
  };
  return <>
    <h2>Write what you hear</h2>
    <div className="a2-actions">
      <button className="btn btn-primary" onClick={() => play(1)}><Icon name="volume" /> {played ? 'Replay' : 'Listen'}</button>
      <button className="btn btn-ghost" onClick={() => play(.75)}>Play slowly</button>
    </div>
    <form onSubmit={e => {
      e.preventDefault();
      if (checked || !played || !text.trim()) return;
      if (!missed) {
        logActivity('listening');
        logActivity('writing');
        if (!wordDiff(line.de,text).exact) {
          setMissed(true);
          noteMiss({group:'Dictation',prompt:'Which sentence did you hear?',given:text,answer:line.de,stage:line.stage,
            why:line.rule ?? 'Replay the sentence and listen for the words in order.'});
        }
      }
      setChecked(true);
    }}>
      <textarea ref={input} className="field-input" lang="de" aria-label="German sentence" placeholder="Type in German"
        autoComplete="off" autoCorrect="off" spellCheck={false} maxLength={350} rows={3} readOnly={checked}
        value={text} onChange={e => setText(e.target.value)} />
      {!result && <>
        <div className="dictation-keys" lang="de">{['ä','ö','ü','ß'].map(letter =>
          <button key={letter} type="button" className="btn btn-ghost" onClick={() => insert(letter)}>{letter}</button>)}</div>
        <p className="a2-note">Capital letters and punctuation don’t count.</p>
        <div className="a2-actions">
          <button className="btn btn-primary" disabled={!played || !text.trim()}>Check answer</button>
          {played && !text.trim() && <button type="button" className="btn btn-ghost" onClick={() => {
            if (!missed) logActivity('listening');
            setMissed(true);
            setChecked(true);
          }}>Show sentence</button>}
        </div>
      </>}
    </form>
    {result && <div className="dictation-result" role="status">
      <strong>{result.exact ? 'Correct!' : !text.trim() ? 'Listen again, then try writing it.' : correction(line.de,text)}</strong>
      {!result.exact && text.trim() && <p>You wrote · <span lang="de">{result.typed.map((t,i) => t.matched ? t.text + ' ' : <s key={i}>{t.text} </s>)}</span></p>}
      <p lang="de">{result.expected.map((t,i) => t.matched ? t.text + ' ' : <mark key={i}>{t.text} </mark>)}</p>
      {line.en && <p>{line.en}</p>}
      {line.rule && <p>{line.rule}</p>}
      <div className="a2-actions">{result.exact
        ? <button className="btn btn-primary" onClick={() => next(!missed)}>Continue</button>
        : <button className="btn btn-primary" onClick={() => { setChecked(false); input.current?.focus(); }}>Try again</button>}</div>
    </div>}
  </>;
}

function Think({ level }: { level:Level }) {
  const [deck,setDeck] = useState(() => shuffle(pictures[level]));
  const [index,setIndex] = useState(0);
  const [score,setScore] = useState(0);
  const count = 4;
  if (index === count) return <RoundEnd score={score} count={count} again={() => {
    setDeck(deck.length > count ? deck.slice(count) : shuffle(pictures[level]));
    setIndex(0);
    setScore(0);
  }} />;
  return <section className="surface a2-task">
    <p className="eyebrow no-rule">Scene {index+1} of {count}</p>
    <Scene key={index} item={deck[index]} next={first => {
      if (first) setScore(score + 1);
      setIndex(index + 1);
    }} />
  </section>;
}

function Scene({ item, next }: { item: Picture; next: (first: boolean) => void }) {
  const { logActivity,noteMiss } = useProgress();
  const [options] = useState(() => shuffle([item.answer,...item.wrong]));
  const [choice,setChoice] = useState('');
  const [missed,setMissed] = useState(false);
  const [reply,setReply] = useState('');
  const [model,setModel] = useState(false);
  const correct = choice === item.answer;
  return <>
    <div className="picture-prompt"><SceneIcon name={item.icon} /></div>
    <div className="reading-top"><h2 lang="de">{item.question}</h2><SoundButton text={item.question} label="question" /></div>
    {!correct ? <>
      <details><summary>English hint</summary><p>{item.hint}</p></details>
      <div className="a2-choices">{options.map(o => <button lang="de" key={o} className={'option' + (choice === o ? ' incorrect' : '')} onClick={() => {
        if (!choice) {
          logActivity('reading');
          if (o !== item.answer) {
            setMissed(true);
            noteMiss({group:'Think in German',prompt:item.question,given:o,answer:item.answer,why:item.hint});
          }
        }
        setChoice(o);
      }}>{o}</button>)}</div>
      {choice && <p className="a2-feedback" role="status" lang="de">Versuch es noch einmal.</p>}
    </> : <>
      <div className="reading-top a2-feedback"><strong lang="de">{item.answer}</strong><SoundButton text={item.answer} label="answer" /></div>
      <div className="reading-top"><h2 lang="de">{item.follow}</h2><SoundButton text={item.follow} label="follow-up" /></div>
      <textarea lang="de" className="field-input" value={reply} onChange={e => setReply(e.target.value)} aria-label="Your reply" placeholder="Say or write your own reply" rows={2} />
      {!model ? <div className="a2-actions">
        <PracticeMic onTranscript={setReply} />
        <button className="btn btn-primary" onClick={() => setModel(true)}>Compare with example</button>
      </div> : <>
        <div className="reading-top a2-feedback"><p lang="de">{item.model}</p><SoundButton text={item.model} label="example" /></div>
        <p className="a2-note">Compare the word order. Your own answer can be different.</p>
        <div className="a2-actions">
          <button className="btn btn-ghost" onClick={() => setModel(false)}>Try again</button>
          <button className="btn btn-primary" onClick={() => next(!missed)}>Continue</button>
        </div>
      </>}
    </>}
  </>;
}

function RoundEnd({ score,count,again }: { score:number; count:number; again:()=>void }) {
  return <section className="surface a2-task">
    <h2>Round complete</h2>
    <p className="a2-context">{score} of {count} correct on the first try.</p>
    <div className="a2-actions">
      <button className="btn btn-primary" onClick={again}>Another round</button>
      <Link className="btn btn-ghost" to="/">Home</Link>
    </div>
  </section>;
}
