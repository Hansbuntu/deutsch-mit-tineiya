import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Link, useParams } from 'react-router-dom';
import { HeroBackdrop } from '../components/HeroBackdrop';
import { Icon } from '../components/Icon';
import { LessonAudio } from '../components/LessonAudio';
import { SoundButton } from '../components/SoundButton';
import { PracticeResponse } from '../components/PracticeResponse';
import { casePractice, dialogues, freshListening, modalPractice, sentenceBuilds, type Dialogue, type PracticeChoice } from '../data/a1Practice';
import { connectorPractice, connectorResponse, messageTasks, practicalReading } from '../data/extendedPractice';
import { matchesModelAnswer } from '../lib/practice';
import { useProgress } from '../lib/progress';
import { shuffle } from '../lib/text';
import { speechRecognitionSupported, startListening, type ListenSession } from '../lib/voice';
import { RetellPractice } from './RetellPractice';
import { followUps } from '../data/followUps';
import { Compose } from './Patterns';
import './A2Path.css';
import './A1Path.css';
import './A1Practice.css';

const courseActivities = [
  ['listen', 'Fresh listening'],
  ['build', 'Build sentences'],
  ['talk', 'Short conversations'],
  ['write', 'Short messages'],
  ['read', 'Signs and notices'],
  ['retell', 'Retell yesterday'],
] as const;
const grammarActivities = [
  ['cases', 'Cases in context'],
  ['modals', 'Modals and negatives'],
  ['connectors', 'Connect ideas'],
] as const;

export function A1Practice({ grammar = false }: { grammar?: boolean }) {
  const { activity } = useParams();
  const options = grammar ? grammarActivities : courseActivities;
  const [id, title] = options.find(([key]) => key === activity) ?? options[0];
  const base = grammar ? '/grammatik/practice' : '/a1/practice';
  const back = grammar ? '/grammatik' : '/a1/messages';

  return (
    <div className="a2-page tab-page">
      <HeroBackdrop className="tab-waves" />
      <header className="a2-heading on-waves">
        <Link to={back} className="a2-back"><Icon name="arrow-left" /> {grammar ? 'Grammar Lab' : 'Messages and appointments'}</Link>
        <h1 className="title-xl">{title}</h1>
      </header>
      <nav aria-label="Practice activities" className="a1-extra-nav">
        {options.map(([key, label]) => (
          <Link className="btn btn-ghost" key={key} to={`${base}/${key}`} aria-current={key === id ? 'page' : undefined}>{label}</Link>
        ))}
      </nav>
      {id === 'listen' && <FreshListening />}
      {id === 'build' && <SentencePractice />}
      {id === 'talk' && <ConversationPractice />}
      {id === 'write' && <WritingPractice />}
      {id === 'read' && <ReadingPractice />}
      {id === 'retell' && <RetellPractice />}
      {(id === 'cases' || id === 'modals' || id === 'connectors') && <GrammarExtras key={id} kind={id} />}
    </div>
  );
}

function PracticeSet<T>({ items, children }: { items: readonly T[]; children: (item: T, next: () => void) => ReactNode }) {
  const [index, setIndex] = useState(0);

  if (index === items.length) {
    return (
      <section className="surface a2-task">
        <h2>Practice complete</h2>
        <p className="a2-context">You worked through {items.length} examples.</p>
        <div className="a2-actions"><button type="button" className="btn btn-primary" onClick={() => setIndex(0)}>Practise again</button></div>
      </section>
    );
  }

  return (
    <section className="surface a2-task" key={index}>
      <p className="a2-step-label">{index + 1} of {items.length}</p>
      {children(items[index], () => setIndex(index + 1))}
    </section>
  );
}

function FreshListening() {
  const { logActivity } = useProgress();

  return (
    <PracticeSet items={freshListening}>
      {(item, next) => (
        <ChoiceTask item={item} next={next} onAnswer={() => logActivity('listening')} audio={<>
          <p className="a2-context">{item.context}</p>
          <LessonAudio german={item.audio} canShowTranscript={false} />
        </>} transcript={item.audio} />
      )}
    </PracticeSet>
  );
}

function ChoiceTask({ item, next, audio, transcript, onAnswer, optionsInEnglish = Boolean(audio) }: {
  item: PracticeChoice; next: () => void; audio?: ReactNode; transcript?: string; onAnswer?: () => void; optionsInEnglish?: boolean;
}) {
  const [selected, setSelected] = useState<number | null>(null);
  const { noteMiss } = useProgress();
  const [wrong, setWrong] = useState(false);
  const [attempted, setAttempted] = useState(false);
  const correct = selected === item.correct;

  const check = (index: number) => {
    if (!attempted) {
      onAnswer?.();
      if (index !== item.correct) noteMiss({ group: audio ? 'Listening' : optionsInEnglish ? 'Reading' : 'Grammar',
        prompt: [transcript ?? item.german, item.prompt].filter(Boolean).join(' · '),
        given: item.options[index], answer: item.options[item.correct], why: item.reason });
    }
    setAttempted(true);
    setSelected(index);
    setWrong(index !== item.correct);
  };

  return (
    <>
      <h2>{item.prompt}</h2>
      {item.german && <p className="a2-message practice-response-text" lang="de">{item.german}</p>}
      {audio}
      <div className="a2-choices" role="group" aria-label="Choose an answer">
        {item.options.map((option, index) => (
          <button type="button" className={`option${selected === index ? correct ? ' correct' : ' incorrect' : ''}`}
            disabled={correct || wrong} key={option} onClick={() => check(index)} lang={optionsInEnglish ? 'en' : 'de'}>{option}</button>
        ))}
      </div>
      {selected !== null && (
        <p className={`a2-feedback${wrong ? ' a1-feedback-retry' : ''}`} role="status">
          <strong>{correct ? 'Correct.' : 'Try again.'}</strong> {item.reason}
        </p>
      )}
      {transcript && attempted && (
        <details className="a1-transcript"><summary>Read transcript</summary><p lang="de">{transcript}</p></details>
      )}
      {(correct || wrong) && <div className="a2-actions">
        <button type="button" className="btn btn-primary" onClick={correct ? next : () => { setWrong(false); setSelected(null); }}>
          {correct ? 'Continue' : 'Try again'}
        </button>
      </div>}
    </>
  );
}

function SentencePractice() {
  return <PracticeSet items={sentenceBuilds}>{(item, next) => <SentenceTask item={item} next={next} />}</PracticeSet>;
}

function SentenceTask({ item, next }: { item: typeof sentenceBuilds[number]; next: () => void }) {
  const [order, setOrder] = useState<number[]>([]);
  const [checked, setChecked] = useState(false);
  const [revealed, setRevealed] = useState(false);
  const correct = checked && order.every((index, position) => index === position);
  // A consistent, unsolved tile order for each exercise.
  const tiles = item.tokens.map((_, i) => (i + 2) % item.tokens.length);

  return (
    <>
      <h2>{item.cue}</h2>
      <p className="a2-context">Tap the tiles in order. Tap a placed tile to put it back.</p>
      <div className="a1-tile-answer" role="group" aria-label="Your sentence" lang="de">
        {order.length === 0 && <span lang="en">Your sentence appears here.</span>}
        {order.map((index) => (
          <button key={index} type="button" className="btn btn-ghost" disabled={correct}
            onClick={() => { setChecked(false); setOrder(order.filter((id) => id !== index)); }}>{item.tokens[index]}</button>
        ))}
      </div>
      {!correct && (
        <>
          <div className="a1-tiles" role="group" aria-label="Available words" lang="de">
            {tiles.map((index) => (
              <button key={index} type="button" className="btn btn-ghost" disabled={order.includes(index)}
                onClick={() => { setChecked(false); setOrder([...order, index]); }}>{item.tokens[index]}</button>
            ))}
          </div>
          <div className="a2-actions">
            <button type="button" className="btn btn-primary" disabled={order.length !== item.tokens.length} onClick={() => setChecked(true)}>Check sentence</button>
            <button type="button" className="btn btn-ghost" disabled={!order.length} onClick={() => { setChecked(false); setOrder([]); }}>Clear tiles</button>
          </div>
        </>
      )}
      {checked && <p className={`a2-feedback${correct ? '' : ' a1-feedback-retry'}`} role="status">
        <strong>{correct ? 'Correct.' : 'Try a different order.'}</strong> {item.rule}
      </p>}
      {correct && (
        <>
          <p className="a2-context"><strong>Say your own version.</strong> {item.change}</p>
          {revealed && <div className="a2-message a1-practice-audio-line"><span lang="de">{item.model}</span><SoundButton text={item.model} label={item.model} /></div>}
          <div className="a2-actions">
            {!revealed && <button className="btn btn-ghost" type="button" onClick={() => setRevealed(true)}>Show model</button>}
            <button className="btn btn-primary" type="button" onClick={next}>Continue</button>
          </div>
        </>
      )}
    </>
  );
}

function ConversationPractice() {
  const [index, setIndex] = useState(0);
  return (
    <section className="surface a2-task">
      <div className="a2-input">
        <label htmlFor="practice-conversation">Situation</label>
        <select id="practice-conversation" className="field-input" value={index} onChange={(event) => {
          setIndex(Number(event.target.value));
        }}>
          {dialogues.map(({ title }, i) => <option value={i} key={title}>{title}</option>)}
        </select>
      </div>
      <Conversation key={index} index={index} />
    </section>
  );
}

export function Conversation({ index, next }: { index: number; next?: () => void }) {
  const { tutor, updateTutor, logActivity } = useProgress();
  const [step, setStep] = useState('start');
  const [closing,setClosing] = useState('');
  const rounds = tutor.conversations?.[index] ?? 0;
  const extra = followUps[index]?.[rounds % followUps[index].length];
  const dialogue = dialogues[index];
  const turn = dialogue.turns[step];
  if (!turn.replies && extra && !closing) return <>
    <p className="a2-message" lang="de">{extra.question}</p>
    <LessonAudio german={extra.question} canShowTranscript={false} />
    <details className="a1-transcript"><summary>Show meaning</summary><p>{extra.meaning}</p></details>
    <Compose reply={extra.reply} review speaking starter={!rounds} stage={extra.stage}
      title="One more question" rule={extra.tip}
      aid={() => {}} finish={(typed,_,spoken) => {
        setClosing(extra.closing);
        logActivity(spoken ? 'speaking' : typed ? 'writing' : 'reading');
        updateTutor(t => ({...t,conversations:{...t.conversations,[index]:(t.conversations?.[index] ?? 0)+1}}));
      }}/>
  </>;
  return (
    <>
      <p className="a2-context">{dialogue.goal}</p>
      {turn.replies ? (
        <ConversationTurn key={`${index}-${step}`} turn={turn} onAdvance={setStep} />
      ) : (
        <>
          <h2 className="a2-context">Conversation complete</h2>
          <div className="a2-message a1-practice-audio-line"><span lang="de">{closing || turn.de}</span><SoundButton text={closing || turn.de} label="the response" /></div>
          {!closing && <p className="a2-note a2-context">{turn.en}</p>}
          <div className="a2-actions">
            <button type="button" className="btn btn-primary" onClick={next ?? (() => { setStep('start'); setClosing(''); })}>{next ? 'Continue' : 'Try this conversation again'}</button>
          </div>
        </>
      )}
    </>
  );
}

function ConversationTurn({ turn, onAdvance }: { turn: Dialogue['turns'][string]; onAdvance: (next: string) => void }) {
  const { logActivity, noteMiss } = useProgress();
  const [feedback, setFeedback] = useState('');
  const [mic, setMic] = useState<'idle' | 'listening' | 'checking'>('idle');
  const session = useRef<ListenSession | null>(null);
  const [replies] = useState(() => shuffle(turn.replies ?? []));

  useEffect(() => () => {
    const current = session.current;
    session.current = null;
    current?.cancel();
  }, []);

  const choose = (reply: typeof replies[number]) => {
    if (reply.next) onAdvance(reply.next);
    else {
      const hint = reply.hint ?? 'Try a different reply.';
      if (!feedback) noteMiss({ group: 'Conversation', prompt: turn.de, given: reply.de,
        answer: turn.replies!.find(r => r.next)!.de, why: hint });
      setFeedback(hint);
    }
  };

  const useMic = async () => {
    if (session.current) {
      setMic('checking');
      session.current.done();
      return;
    }
    setFeedback('');
    const active = startListening();
    session.current = active;
    setMic('listening');
    const result = await active.result;
    if (session.current !== active) return;
    session.current = null;
    setMic('idle');
    if (result.status === 'result') {
      logActivity('speaking');
      const match = replies.find(({ de }) => matchesModelAnswer(de, result.transcript));
      if (match) { choose(match); return; }
      setFeedback(`Heard “${result.transcript}”. Try one of the suggested replies or tap it to continue.`);
    } else {
      setFeedback('The mic didn’t catch a reply. Try again or tap one of the replies.');
    }
  };

  return (
    <>
      <p className="a2-message" lang="de">{turn.de}</p>
      <LessonAudio german={turn.de} paused={mic !== 'idle'} canShowTranscript={false} />
      <details className="a1-transcript"><summary>Show meaning</summary><p>{turn.en}</p></details>
      <p className="a2-context">{speechRecognitionSupported() ? 'Say a reply aloud and tap it, or tap Use mic before speaking.' : 'Say a reply aloud, then tap it.'}</p>
      <div className="a2-choices" role="group" aria-label="Your reply">
        {replies.map((item) => (
          <button type="button" className="option" lang="de" key={item.de} disabled={mic !== 'idle'} onClick={() => choose(item)}>{item.de}</button>
        ))}
      </div>
      {speechRecognitionSupported() && <div className="a2-actions">
        <button className="btn btn-ghost" type="button" disabled={mic === 'checking'} onClick={useMic}>
          <Icon name="mic" /> {mic === 'checking' ? 'Checking…' : mic === 'listening' ? 'Done speaking' : 'Use mic'}
        </button>
      </div>}
      {feedback && <p className="a2-feedback a1-feedback-retry" role="status">{feedback}</p>}
    </>
  );
}

function WritingPractice() {
  const { logActivity } = useProgress();
  return (
    <PracticeSet items={messageTasks}>
      {(task, next) => <PracticeResponse task={task} action="Continue" onComplete={() => { logActivity('writing'); next(); }} />}
    </PracticeSet>
  );
}

function ReadingPractice() {
  const { logActivity } = useProgress();
  return (
    <PracticeSet items={practicalReading}>
      {(item, next) => (
        <>
          <p className="a2-step-label">{item.source}</p>
          <ChoiceTask item={item} next={next} optionsInEnglish onAnswer={() => logActivity('reading')} />
        </>
      )}
    </PracticeSet>
  );
}

function GrammarExtras({ kind }: { kind: typeof grammarActivities[number][0] }) {
  const { logActivity } = useProgress();
  const cases = kind === 'cases';
  const connectors = kind === 'connectors';
  const items = cases ? casePractice : connectors ? connectorPractice : modalPractice;
  return (
    <>
      <details className="surface a2-task a1-practice-guide">
        <summary>{cases ? 'When the article changes' : connectors ? 'Where the verb goes after a connector' : 'Where the verbs and negatives go'}</summary>
        {cases ? (
          <>
            <p className="a2-context">With <span lang="de">in</span> or <span lang="de">auf</span>, use dative for location and accusative for a destination. <span lang="de">Mit</span> always takes dative.</p>
            <table>
              <thead><tr><th scope="col">Case</th><th scope="col">Masc.</th><th scope="col">Fem.</th><th scope="col">Neut.</th><th scope="col">Plural</th></tr></thead>
              <tbody>
                <tr><th scope="row">Subject</th><td>der</td><td>die</td><td>das</td><td>die</td></tr>
                <tr><th scope="row">Accusative</th><td>den</td><td>die</td><td>das</td><td>die</td></tr>
                <tr><th scope="row">Dative</th><td>dem</td><td>der</td><td>dem</td><td>den</td></tr>
              </tbody>
            </table>
          </>
        ) : connectors ? (
          <>
            <p className="a2-context"><span lang="de">Weil</span> and <span lang="de">dass</span> introduce a subordinate clause. The conjugated verb goes to the end.</p>
            <p className="a2-message" lang="de">Ich komme später, <b>weil</b> ich arbeiten <b>muss</b>.</p>
            <p className="a2-context"><span lang="de">Aber</span> and <span lang="de">denn</span> join main clauses. When <span lang="de">deshalb</span> starts one, the verb follows it.</p>
            <p className="a2-message" lang="de">Ich muss arbeiten. <b>Deshalb komme</b> ich später.</p>
          </>
        ) : (
          <>
            <p className="a2-context">Conjugate the modal. Put the other verb at the end in its infinitive form.</p>
            <p className="a2-message" lang="de">Ich <b>muss</b> morgen <b>arbeiten</b>.</p>
            <p className="a2-context">Use <span lang="de">kein</span> for a noun that would have <span lang="de">ein</span> or no article. Use <span lang="de">nicht</span> to negate an action or description.</p>
            <p className="a2-message" lang="de">Ich habe <b>keinen</b> Termin. Ich kann <b>nicht</b> kommen.</p>
          </>
        )}
      </details>
      <PracticeSet items={connectors ? [...items, null] : items}>
        {(item, next) => item ? <ChoiceTask item={item} next={next} /> :
          <PracticeResponse task={connectorResponse} action="Finish practice" onComplete={() => { logActivity('writing'); next(); }} />}
      </PracticeSet>
    </>
  );
}
