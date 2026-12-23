import { useEffect, useRef, useState } from 'react';
import { Link, Navigate, useParams, useSearchParams } from 'react-router-dom';
import { HeroBackdrop } from '../components/HeroBackdrop';
import { Icon } from '../components/Icon';
import { SoundButton } from '../components/SoundButton';
import { A1_UNIT_IDS, A1_UNITS } from '../data/a1Course';
import { A2_LESSON_IDS, A2_STEPS, a2Lessons, a2LessonPath, isA2LessonId } from '../data/a2Lessons';
import { patterns, exampleText, type Pattern, type PatternId, type Reply, type Term } from '../data/patterns';
import type { StageId } from '../data/course';
import { stageFor } from '../lib/tutor';
import { PracticeMic } from '../components/PracticeResponse';
import { checkReply, correction } from '../lib/patternAnswer';
import { useProgress } from '../lib/progress';
import { relativeDay } from '../lib/review';
import { shuffle } from '../lib/text';
import './A2Path.css';
import './A1Path.css';
import './Patterns.css';

const lessonTitle = (id: PatternId) => isA2LessonId(id) ? a2Lessons[id].title : A1_UNITS[id].title;

export default function Patterns() {
  const { patternId } = useParams();
  const { a1Progress } = useProgress();
  const [params] = useSearchParams();
  const id = [...A1_UNIT_IDS, ...A2_LESSON_IDS].find((key) => key === patternId);
  if (id && isA2LessonId(id) && !a1Progress.passedISO) return <Navigate to="/a2" replace />;
  return (
    <div className="a2-page tab-page pattern-page">
      <HeroBackdrop className="tab-waves" />
      {id ? <Round key={id} id={id} /> : <Index a2={!!a1Progress.passedISO && params.get('level') === 'a2'} />}
    </div>
  );
}

function Index({ a2 }: { a2: boolean }) {
  const { a1Progress, patterns: scores, patternQueue } = useProgress();
  const ids = a2 ? A2_LESSON_IDS : A1_UNIT_IDS;
  const level = a2 ? 'A2' : 'A1';
  const done = ids.filter(id => scores[id]).length;
  return <>
    <header className="a2-heading on-waves">
      <Link to={a2 ? '/a2' : '/a1'} className="a2-back"><Icon name="arrow-left" /> {level} path</Link>
      <h1 className="title-xl">Sentence patterns</h1>
      <p className="lede">Compare two sentences, learn three useful expressions, then build a reply.</p>
      {a1Progress.passedISO && <nav className="pattern-levels" aria-label="Choose a level">
        <Link className={`btn ${a2 ? 'btn-ghost' : 'btn-primary'}`} to="/patterns" aria-current={!a2 ? 'page' : undefined}>A1</Link>
        <Link className={`btn ${a2 ? 'btn-primary' : 'btn-ghost'}`} to="/patterns?level=a2" aria-current={a2 ? 'page' : undefined}>A2</Link>
      </nav>}
    </header>
    <section className="surface pattern-index">
      <h2 className="a2-step-label">{level} · {done} of {ids.length} practised</h2>
      {ids.map(id => (
        <Link to={`/patterns/${id}`} key={id}>
          <div>
            <span>{lessonTitle(id)}</span>
            <h3>{patterns[id].title}</h3>
            {scores[id] && <span className="pattern-status">{patternQueue.includes(id) ? 'Review ready' :
              `${scores[id].stage ? 'Recalled' : 'Practised'} · Review ${relativeDay(scores[id].dueISO)}`}</span>}
          </div>
          <Icon name="arrow-right" />
        </Link>
      ))}
    </section>
    {!a1Progress.passedISO && <p className="a2-context">A2 patterns open when you pass the A1 checkpoint.</p>}
  </>;
}

function Guide({ pattern }: { pattern: Pattern }) {
  return <>
    <div className="pattern-examples">
      {pattern.examples.map(example => {
        const [en, ...parts] = example;
        const text = exampleText(example);
        return <div className="pattern-example" key={text}>
          <p className="pattern-parts" lang="de">
              {parts.map(([de, role, focus]) => (
                <span key={de} data-focus={focus}><span>{de}</span><small lang="en">{role}</small></span>
              ))}
          </p>
          <p className="pattern-en">{en}</p>
          <SoundButton text={text} label={text} />
        </div>;
      })}
    </div>
    <p className="a1-tip"><Icon name="lightbulb" /><span>{pattern.rule}</span></p>
    <h2 className="pattern-terms-title">Words to keep</h2>
    <ul className="a1-phrases">
      {pattern.terms.map(([de, en, use]) => <li key={de}>
        <div><p lang="de">{de}</p><span>{en} · <span lang="de">{use}</span></span></div>
        <SoundButton text={de} label={de} />
      </li>)}
    </ul>
  </>;
}

function Round({ id }: { id: PatternId }) {
  const { patterns: scores, completePattern, patternQueue, logActivity } = useProgress();
  const [params] = useSearchParams();
  const a2 = isA2LessonId(id);
  const pattern = patterns[id];
  const skill = A2_STEPS.find(s => s.id === params.get('skill'))?.id;
  const indexPath = a2 ? '/patterns?level=a2' : '/patterns';
  const lessonPath = a2 ? a2LessonPath(id, skill) : '/a1/' + id;
  const origin = params.get('from');
  const [back, label] = origin === 'lesson' ? [lessonPath, lessonTitle(id)] :
    origin === 'review' ? ['/wiederholen', 'Review'] : [indexPath, 'Sentence patterns'];
  const [review] = useState(() => patternQueue.includes(id));
  const [step, setStep] = useState(review ? 1 : 0);
  const [terms] = useState(() => shuffle(pattern.terms));
  const [reply] = useState(() => {
    const due = scores[id]?.nextReply ?? 1;
    return pattern.replies[review ? due : 1 - due];
  });
  const [matched, setMatched] = useState('');
  const [help, setHelp] = useState(false);
  const [assisted, setAssisted] = useState(false);
  const heading = useRef<HTMLHeadingElement>(null);
  const aid = () => setAssisted(true);
  const next = () => { setHelp(false); setStep(step + 1); };
  useEffect(() => {
    heading.current?.focus({ preventScroll: true });
    window.scrollTo(0, 0);
  }, [step]);

  return <>
    <header className="a2-heading on-waves">
      <Link to={back} className="a2-back"><Icon name="arrow-left" /> {label}</Link>
      <span className="eyebrow no-rule">{a2 ? 'A2' : 'A1'} · {review ? 'Pattern review' : 'Sentence pattern'}</span>
      <h1 className="title-xl" ref={heading} tabIndex={-1}>{pattern.title}</h1>
    </header>
    <section className="surface a2-task pattern-task">
      {step === 0 ? <>
        <Guide pattern={pattern} />
        <button type="button" className="btn btn-primary pattern-start" onClick={next}>Practise this pattern <Icon name="arrow-right" /></button>
      </> : <>
        {step <= 5 && <p className="a2-step-label">{step <= 3 ? 'Core vocabulary' : step === 4 ? 'Grammar' : 'Your reply'} · {step} of 5</p>}
        {step <= 4 && <Choice key={step} stage={stageFor(id)} pattern={pattern} term={terms[step - 1]} next={next} aid={aid} />}
        {step === 5 && <Compose stage={stageFor(id)} reply={reply} review={review || !!scores[id]} aid={aid} rule={pattern.rule}
          finish={(typed, model) => {
            setMatched(model);
            completePattern(id, !assisted && typed);
            logActivity(review ? 'review' : 'writing');
            setStep(6);
            setHelp(false);
          }} />}
        {step === 6 && <>
          <h2>{review && !assisted ? 'Recalled without help' : 'Pattern practised'}</h2>
          <div className="a2-feedback pattern-example" role="status">
            <p lang="de">{matched}</p>
            {matched === reply[2] && <SoundButton text={matched} label={matched} />}
          </div>
          <p className="a2-context">Next review {relativeDay(scores[id]!.dueISO)}. Try saying your reply again with one detail changed.</p>
          <div className="a2-actions">
            <Link to={back} className="btn btn-primary">Back to {label} <Icon name="arrow-right" /></Link>
            {origin !== 'lesson' && <Link to={lessonPath} className="btn btn-ghost">Open lesson</Link>}
          </div>
        </>}
        {step < 6 && <>
          <button type="button" className="a2-grammar-link pattern-help" aria-expanded={help} onClick={() => {
            if (!help) aid();
            setHelp(!help);
          }}>{help ? 'Hide explanation' : 'Review the explanation'}</button>
          {help && <Guide pattern={pattern} />}
        </>}
      </>}
    </section>
  </>;
}

interface Actions { aid: () => void; next: () => void }
export function Choice({ pattern, term, next, aid, stage }: Actions & { stage?: StageId; pattern: Pattern; term?: Term }) {
  const { noteMiss } = useProgress();
  const [gap, en, answer, ...mistakes] = pattern.contrast;
  const correct = term?.[0] ?? answer;
  const [options] = useState(() => shuffle(term ? pattern.terms.map(t => t[0]) : [answer, ...mistakes.map(m => m[0])]));
  const [choice, setChoice] = useState('');
  const right = choice === correct;
  const selected = pattern.terms.find(t => t[0] === choice);
  return <>
    <h2>{term ? 'How do you say “' + term[1] + '”?' : 'Complete the sentence'}</h2>
    {!term && <><p className="a2-message" lang="de">{right ? gap.replace('___', answer) : gap}</p><p className="a2-context">{en}</p></>}
    <div className="a2-choices" role="group" aria-label="Choose the German expression">
      {options.map(option => <button type="button" lang="de" key={option} disabled={right}
        className={`option${choice === option ? right ? ' correct' : ' incorrect' : ''}`}
        onClick={() => {
          if (option !== correct && !choice) noteMiss({ group: term ? 'Vocabulary' : 'Grammar',
            prompt: term ? 'How do you say “' + term[1] + '”?' : gap + ' · ' + en, given: option, answer: correct,
            stage, why: term ? term[2] : pattern.rule });
          setChoice(option); if (option !== correct) aid();
        }}>{option}
        {choice === option && <Icon name={right ? 'check' : 'x'} />}
      </button>)}
    </div>
    {choice && <p className={`a2-feedback${right ? '' : ' a1-feedback-retry'}`} role="status">
      <strong>{right ? 'Correct. ' : 'Try again. '}</strong>
      {term && selected ? right ? <span lang="de">{term[2]}</span> : <><span lang="de">{choice}</span> means “{selected[1]}”.</> :
        right ? pattern.rule : mistakes.find(m => m[0] === choice)?.[1]}
    </p>}
    {right && <div className="a2-actions">
      <button type="button" className="btn btn-primary" onClick={next}>Continue <Icon name="arrow-right" /></button>
      {term && <SoundButton text={correct} label={correct} />}
    </div>}
  </>;
}

export function Compose({ reply, review, aid, rule, finish, stage, speaking = false, retry = false, title, audio, starter = false }: {
  stage?: StageId; speaking?: boolean; retry?: boolean; title?: string; audio?: string; starter?: boolean;
  reply: Reply; review: boolean; aid: () => void; rule: string; finish: (typed: boolean, model: string, spoken:boolean) => void;
}) {
  const [situation, en, model] = reply;
  const { noteMiss, tutor } = useProgress();
  const evidence = stage && tutor.skills[stage];
  const attempted = useRef(false);
  const [firstWord,setFirstWord] = useState(false);
  const [spoken,setSpoken] = useState(false);
  const [typed, setTyped] = useState(review || !!evidence);
  const [input, setInput] = useState('');
  const [bank] = useState(() => {
    const words = model.replace(/[.,?!]/g, '').split(' ');
    const mixed = shuffle(words);
    if (mixed.join(' ') === words.join(' ')) mixed.reverse();
    return mixed;
  });
  const [picked, setPicked] = useState<number[]>([]);
  const [checked, setChecked] = useState(false);
  const [revealed, setRevealed] = useState('');
  const text = typed ? input : picked.map(i => bank[i]).join(' ');
  const result = checkReply(reply, text);
  const toggle = (i: number) => {
    setChecked(false);
    setRevealed('');
    setPicked(picked.includes(i) ? picked.filter(n => n !== i) : [...picked, i]);
  };

  return <>
    <h2>{title ?? 'What would you say?'}</h2>
    {situation && <p className="a2-context">{situation}</p>}
    {audio && <SoundButton text={audio} label="the prompt" />}
    {en && <p className="a2-message">{en}</p>}
    {firstWord && <p className="a2-note">Start with <strong lang="de">{model.split(' ')[0]}</strong></p>}
    <form onSubmit={(event) => {
      event.preventDefault();
      if (!text.trim()) return;
      if (result.correct) return finish(typed, result.model, typed && spoken);
      if (!retry && !attempted.current) {
        attempted.current = true;
        noteMiss({ group: 'Sentence building', prompt: [situation,en].filter(Boolean).join(' · '), given: text, stage, rebuild: reply, audio,
          answer: result.model, why: rule });
      }
      setChecked(true);
      aid();
    }}>
      {typed ? <div className="a2-input">
        <label htmlFor="pattern-answer">Your German reply</label>
        <textarea id="pattern-answer" lang="de" className="field-input" value={input} maxLength={350} autoComplete="off" autoCorrect="off" spellCheck={false}
          onChange={event => { setInput(event.target.value); setSpoken(false); setChecked(false); setRevealed(''); }} />
        {speaking && <PracticeMic onTranscript={value=>{setInput(value);setSpoken(!!value);setChecked(false);setRevealed('');}} />}
      </div> : <>
        <p className="a2-context">Tap words in order. Tap again to remove.</p>
        <div className="pattern-bank pattern-line" aria-label="Your sentence" lang="de" aria-live="polite">
          {picked.map(i => <button type="button" key={i} className="btn" onClick={() => toggle(i)}>{bank[i]}</button>)}
        </div>
        <div className="pattern-bank" lang="de">
          {bank.map((word, i) => <button type="button" key={i} disabled={picked.includes(i)} className="btn btn-ghost" onClick={() => toggle(i)}>{word}</button>)}
        </div>
      </>}
      {checked && <div className="a2-feedback a1-feedback-retry">
        <strong role="status">{correction(result.model,text)}</strong>
        <details className="a1-transcript"><summary>More help</summary><p>{rule}</p></details>
      </div>}
      {revealed && <p className="a2-feedback">One possible reply is <strong lang="de">{revealed}</strong></p>}
      <div className="a2-actions">
        {checked ? <button type="button" className="btn btn-primary" onClick={() => {
          setInput(''); setSpoken(false); setPicked([]); setChecked(false); setRevealed('');
          if (typed) document.getElementById('pattern-answer')?.focus();
        }}>Rebuild sentence</button> : <button type="submit" className="btn btn-primary" disabled={!text.trim()}>Check reply</button>}
        {(starter || (evidence && !evidence.recalls && !retry)) && typed && !input && !firstWord && !checked && <button className="btn btn-ghost" type="button"
          onClick={() => { aid(); setFirstWord(true); }}>First word</button>}
        <button type="button" className="btn btn-ghost" onClick={() => { if (typed) aid(); setTyped(!typed); setChecked(false); setRevealed(''); }}>
          {typed ? 'Use word tiles' : 'Type instead'}
        </button>
        {checked && !revealed && <button type="button" className="btn btn-ghost" onClick={() => setRevealed(typed ? result.model : model)}>Show model</button>}
      </div>
    </form>
  </>;
}
