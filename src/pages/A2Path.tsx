import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { HeroBackdrop } from '../components/HeroBackdrop';
import { Icon } from '../components/Icon';
import {
  A2_FOLLOW_UP,
  A2_EVERYDAY_IDS,
  A2_SCRIPT_IDS,
  A2_STEPS,
  FIRST_A2_LESSON,
  a2LessonPath,
  a2Lessons,
  a2StepsDone,
  isA2LessonId,
  makingPlansReply,
  type A2LessonId,
  type A2StepResult,
  type ChoiceTask,
  type ResponseTask,
} from '../data/a2Lessons';
import { useProgress } from '../lib/progress';
import { a1NextUnit } from '../lib/a1Course';
import { setLastA2Activity } from '../lib/lastTopic';
import { LessonAudio } from '../components/LessonAudio';
import { speechRecognitionSupported, startListening, type ListenSession } from '../lib/voice';
import './A2Path.css';

const resultLabel: Record<A2StepResult, string> = {
  independent: 'Correct on first try',
  'self-checked': 'Checked your own answer',
  'with-help': 'Completed with help',
  'typed-instead': 'Typed instead',
};

export function A2Path() {
  const { lessonId } = useParams();
  const { a1Progress } = useProgress();
  if (!a1Progress.passedISO) {
    const next = a1NextUnit(a1Progress);
    return (
      <div className="a2-page tab-page">
        <HeroBackdrop className="tab-waves" />
        <header className="a2-heading on-waves">
          <Link className="a2-back" to="/"><Icon name="arrow-left" /> Home</Link>
          <h1 className="title-xl">A2 comes after A1</h1>
          <p className="lede">Complete the A1 lessons and pass the checkpoint to unlock this path.</p>
        </header>
        <Link className="btn btn-primary" to={next ? `/a1/${next}` : '/a1/checkpoint'}>
          {next ? 'Continue A1' : 'Open checkpoint'} <Icon name="arrow-right" />
        </Link>
      </div>
    );
  }
  if (lessonId && isA2LessonId(lessonId)) return <Lesson key={lessonId} id={lessonId} />;
  return <PathOverview />;
}

function PathOverview() {
  const { a2Progress } = useProgress();
  const everyday = A2_EVERYDAY_IDS.filter((id) => id !== A2_FOLLOW_UP || a2Progress[FIRST_A2_LESSON]?.finishedISO);
  const freshTasks = A2_STEPS.slice(0, 2).flatMap(({ id, label, icon }, index) => {
    const lesson = [...everyday, ...A2_SCRIPT_IDS].find((lessonId) => {
      const progress = a2Progress[lessonId];
      return !progress?.steps[index] && !progress?.opened?.includes(id);
    });
    return lesson ? [{ lesson, skill: id, label, icon }] : [];
  });

  return (
    <div className="a2-page tab-page">
      <HeroBackdrop className="tab-waves" />
      <header className="a2-heading on-waves">
        <Link className="a2-back" to="/"><Icon name="arrow-left" /> Home</Link>
        <h1 className="title-xl">Your A2 path</h1>
        <p className="lede">Choose a situation, then tap any skill to start.</p>
      </header>
      {freshTasks.length > 0 && (
        <section className="surface a2-fresh" aria-labelledby="a2-fresh-title">
          <h2 id="a2-fresh-title">Try something new</h2>
          <p>Open a German message you haven’t practised yet.</p>
          <div className="a2-actions">
            {freshTasks.map(({ lesson, skill, label, icon }) => (
              <Link key={skill} className="btn btn-ghost" to={a2LessonPath(lesson, skill)}>
                <Icon name={icon} /> {label === 'Listen' ? 'New audio' : 'New text'}
              </Link>
            ))}
          </div>
        </section>
      )}
      <details className="path-options">
        <summary>More practice and skills checks <Icon name="chevron-right" /></summary>
        <div className="a2-actions">
          <Link to="/a2/skills-check" className="btn btn-ghost"><Icon name="target" /> Skills check</Link>
          <Link to="/learn/map?level=a2" className="btn btn-ghost">Learning map</Link>
          <Link to="/patterns?level=a2" className="btn btn-ghost"><Icon name="book-open" /> Sentence patterns</Link>
          <Link to="/a1/practice/retell" className="btn btn-ghost"><Icon name="mic" /> Retell yesterday</Link>
          <Link to="/grammatik/practice/connectors" className="btn btn-ghost"><Icon name="book-open" /> Connect ideas</Link>
        </div>
      </details>
      <LessonList label="Everyday situations" ids={everyday} />
      <LessonList label="From your TikTok scripts" ids={A2_SCRIPT_IDS} />
    </div>
  );
}

function LessonList({ label, ids }: { label: string; ids: A2LessonId[] }) {
  const { a2Progress } = useProgress();
  return (
    <section className="a2-group" aria-label={label}>
      <h2 className="section-title">{label}</h2>
      <div className="surface a2-units">
        {ids.map((id) => {
          const steps = a2StepsDone(a2Progress[id]);
          const done = steps === A2_STEPS.length;
          const lesson = a2Lessons[id];
          return (
            <article className="a2-unit" key={id}>
              <div>
                <h3 lang={'topicId' in lesson ? 'de' : undefined}>{lesson.title}</h3>
                <p>{lesson.goal}</p>
                <p className="a2-unit-meta">
                  {done ? <><Icon name="check" /> Completed</> : steps > 0 ? `${steps} of ${A2_STEPS.length} skills done` : '4 skills · about 5 min'}
                </p>
              </div>
              <Link
                to={a2LessonPath(id)}
                className={done ? 'btn btn-ghost' : 'btn btn-primary'}
                aria-label={`${done ? 'See results for' : steps > 0 ? 'Resume' : 'Start'} ${lesson.title}`}
              >
                {done ? 'See results' : steps > 0 ? 'Resume' : 'Start lesson'} <Icon name="arrow-right" />
              </Link>
            </article>
          );
        })}
      </div>
    </section>
  );
}

function Lesson({ id }: { id: A2LessonId }) {
  const { a2Progress, openA2Step, completeA2Step } = useProgress();
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const lesson = a2Lessons[id];
  const results = a2Progress[id]?.steps ?? [];
  const requested = A2_STEPS.findIndex(({ id: skill }) => params.get('skill') === skill);
  const index = requested >= 0 ? requested : A2_STEPS.findIndex((_, i) => !results[i]);
  const step = A2_STEPS[index];
  const activeSkill = step?.id;
  const heading = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    if (activeSkill) openA2Step(id, activeSkill);
  }, [activeSkill, id, openA2Step]);

  useEffect(() => {
    if (activeSkill) setLastA2Activity(id, activeSkill);
  }, [activeSkill, id]);

  useEffect(() => {
    heading.current?.focus({ preventScroll: true });
    window.scrollTo(0, 0);
  }, [index]);

  const finish = (result: A2StepResult) => {
    completeA2Step(id, index, result);
    if (requested >= 0) navigate(a2LessonPath(id), { replace: true });
  };

  return (
    <div className="a2-page tab-page">
      <HeroBackdrop className="tab-waves" />
      <header className="a2-heading on-waves">
        <Link className="a2-back" to="/a2"><Icon name="arrow-left" /> A2 path</Link>
        <h1 className="title-xl" lang={'topicId' in lesson ? 'de' : undefined}>{lesson.title}</h1>
        <Link className="a2-back" to={`/patterns/${id}?from=lesson${activeSkill ? '&skill=' + activeSkill : ''}`}><Icon name="book-open" /> Explore the pattern</Link>
        {'topicId' in lesson && <Link className="a2-back" to={`/thema/${lesson.topicId}/passage`}>Read the original script <Icon name="arrow-right" /></Link>}
      </header>
      <div className="a2-layout">
        <nav className="surface a2-sequence" aria-label="Lesson skills">
          {A2_STEPS.map(({ id: skill, label, icon }, i) => (
            <Link key={skill} to={a2LessonPath(id, skill)} aria-current={i === index ? 'step' : undefined} data-done={!!results[i]}>
              <Icon name={results[i] ? 'check' : icon} />
              <span>{label}{results[i] && <span className="a2-sr-only"> completed</span>}</span>
            </Link>
          ))}
        </nav>
        <section key={index} aria-labelledby="a2-task-title" className="surface a2-task">
          <p className="a2-step-label">
            {step ? `${step.label} · ${a2StepsDone(a2Progress[id])} of ${A2_STEPS.length} skills done` : 'All four skills done'}
          </p>
          <h2 id="a2-task-title" ref={heading} tabIndex={-1}>
            {step?.heading ?? 'Lesson complete'}
          </h2>
          {step?.kind === 'listening' && <Comprehension task={lesson.listen} listening onFinish={finish} />}
          {step?.kind === 'reading' && <Comprehension task={lesson.read} onFinish={finish} />}
          {step?.kind === 'speaking' && (
            id === FIRST_A2_LESSON ? <PlanningConversation onFinish={finish} /> : <Respond task={lesson.speak} speaking onFinish={finish} />
          )}
          {step?.kind === 'writing' && <Respond task={lesson.write} onFinish={finish} />}
          {!step && (
            <>
              <ul className="a2-results" aria-label="Results by skill">
                {A2_STEPS.map(({ label, icon }, i) => (
                  <li key={label}><Icon name={icon} /><strong>{label}</strong><span>{results[i] && resultLabel[results[i]]}</span></li>
                ))}
              </ul>
              {id === FIRST_A2_LESSON && !a2StepsDone(a2Progress[A2_FOLLOW_UP]) && (
                <p className="a2-note">After a few days, Today’s Pick can suggest a follow-up with a different time and place.</p>
              )}
              <div className="a2-actions">
                <Link to="/" className="btn btn-primary">Back to Home <Icon name="arrow-right" /></Link>
                <Link to="/a2" className="btn btn-ghost">View A2 path</Link>
              </div>
            </>
          )}
        </section>
      </div>
    </div>
  );
}

export function PlanningConversation({ onFinish }: { onFinish: (result: A2StepResult) => void }) {
  const { a2Progress, savePlanningTurn } = useProgress();
  const firstResult = a2Progress[FIRST_A2_LESSON]?.planningFirstTurn;
  const turn = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    if (firstResult) turn.current?.focus();
  }, [firstResult]);

  return firstResult ? (
    <>
      <h3 className="a2-turn" ref={turn} tabIndex={-1}>2 of 2 · Reply to your friend</h3>
      <Respond
        key="reply"
        task={makingPlansReply.task}
        speaking
        reply={makingPlansReply.german}
        startWithTyping={firstResult === 'typed-instead'}
        continueLabel="Finish conversation"
        onFinish={(result) => {
          if (firstResult === 'typed-instead' || result === 'typed-instead') onFinish('typed-instead');
          else onFinish(firstResult === 'with-help' || result === 'with-help' ? 'with-help' : 'self-checked');
        }}
      />
    </>
  ) : (
    <>
      <h3 className="a2-turn">1 of 2 · Suggest a new time</h3>
      <Respond key="suggest" task={a2Lessons[FIRST_A2_LESSON].speak} speaking onFinish={savePlanningTurn} continueLabel="Hear your friend’s reply" />
    </>
  );
}

export function Comprehension({
  task,
  listening,
  onFinish,
}: {
  task: ChoiceTask;
  listening?: boolean;
  onFinish: (result: A2StepResult) => void;
}) {
  const [answer, setAnswer] = useState<number | null>(null);
  const [neededHelp, setNeededHelp] = useState(false);
  const [transcript, setTranscript] = useState(false);
  const [played, setPlayed] = useState(false);
  const correct = answer === task.correct;
  const ready = !listening || played || transcript;
  const { noteMiss } = useProgress();

  const choose = (index: number) => {
    if (index !== task.correct && answer === null) noteMiss({
      group: listening ? 'A2 · Listening' : 'A2 · Reading', prompt: task.german + ' · ' + task.question,
      given: task.options[index], answer: task.options[task.correct], why: task.explanation,
    });
    setAnswer(index);
    if (index !== task.correct) setNeededHelp(true);
  };

  return (
    <>
      {listening && (
        <>
          <LessonAudio german={task.german} onPlayed={() => setPlayed(true)} />
          <button
            type="button"
            className="btn btn-ghost a2-reveal"
            aria-expanded={transcript}
            aria-controls="a2-transcript"
            onClick={() => {
              if (!transcript && !correct) setNeededHelp(true);
              setTranscript(!transcript);
            }}
          >
            {transcript ? 'Hide transcript' : 'Show transcript'}
          </button>
        </>
      )}
      <p id="a2-transcript" className="a2-message" lang="de" hidden={listening && !transcript}>{task.german}</p>
      <fieldset className="a2-choices">
        <legend>{task.question}</legend>
        {!ready && <p className="a2-note">Play the message or show the transcript to answer.</p>}
        {task.options.map((option, i) => (
          <button
            type="button"
            key={option}
            className={`option${answer === i ? (correct ? ' correct' : ' incorrect') : ''}`}
            disabled={!ready || correct || answer === i}
            onClick={() => choose(i)}
          >
            {option}
            {answer === i && <Icon name={correct ? 'check' : 'x'} />}
          </button>
        ))}
      </fieldset>
      <div role="status">
        {answer !== null && (
          <p className="a2-feedback">{correct ? <><strong>Correct.</strong> {task.explanation}</> : 'Try again. Check the details and choose another answer.'}</p>
        )}
      </div>
      {correct && (
        <div className="a2-actions">
          <button type="button" className="btn btn-primary" onClick={() => onFinish(neededHelp ? 'with-help' : 'independent')}>
            Continue <Icon name="arrow-right" />
          </button>
        </div>
      )}
    </>
  );
}

export function Respond({
  task,
  speaking,
  onFinish,
  reply,
  continueLabel = 'Continue',
  startWithTyping = false,
}: {
  task: ResponseTask;
  speaking?: boolean;
  onFinish: (result: A2StepResult) => void;
  reply?: string;
  continueLabel?: string;
  startWithTyping?: boolean;
}) {
  const canSpeak = speaking && speechRecognitionSupported();
  const [typing, setTyping] = useState(startWithTyping || !canSpeak);
  const [response, setResponse] = useState('');
  const [busy, setBusy] = useState<'listening' | 'finishing' | null>(null);
  const [error, setError] = useState('');
  const [hint, setHint] = useState(false);
  const [helpUsed, setHelpUsed] = useState(false);
  const [checking, setChecking] = useState(false);
  const [model, setModel] = useState(false);
  const [checked, setChecked] = useState([false, false]);
  const allChecked = checked.every(Boolean);
  // Only flag the specific location phrase in a clause about meeting.
  const dativeTip = reply && /\b(?:wir\s+treffen\s+uns|treffen\s+wir\s+uns)\s+vor\s+den\s+eingang\b/i.test(response);
  const result = speaking && typing ? 'typed-instead' : helpUsed || dativeTip ? 'with-help' : 'self-checked';
  const sessionRef = useRef<ListenSession | null>(null);
  const replyAudio = useRef<HTMLAudioElement>(null);
  const editor = useRef<HTMLTextAreaElement>(null);
  const reviewHeading = useRef<HTMLHeadingElement>(null);
  const startMic = useRef<HTMLButtonElement>(null);
  const focusEditor = useRef(false);

  useEffect(() => () => {
    const session = sessionRef.current;
    sessionRef.current = null;
    session?.cancel();
  }, []);

  useEffect(() => {
    if (checking) reviewHeading.current?.focus();
    else if (focusEditor.current) {
      (typing ? editor.current : startMic.current)?.focus();
      focusEditor.current = false;
    }
  }, [checking, typing]);

  const record = async () => {
    if (sessionRef.current) return;
    replyAudio.current?.pause();
    setError('');
    const session = startListening();
    sessionRef.current = session;
    setBusy('listening');
    const result = await session.result;
    if (sessionRef.current !== session) return;
    sessionRef.current = null;
    setBusy(null);
    if (result.status === 'result') {
      setResponse(result.transcript);
      setChecking(true);
    } else if (result.status !== 'cancelled') {
      setError(result.status === 'no-match' ? 'No speech was picked up. Try again or type your answer.' : 'The microphone couldn’t capture an answer. Try again or type your answer.');
    }
  };

  const tryAgain = () => {
    if (dativeTip) setHelpUsed(true);
    setChecking(false);
    setResponse('');
    setHint(false);
    setModel(false);
    setChecked([false, false]);
    focusEditor.current = true;
  };

  return (
    <>
      {task.context && <p className="a2-context">{task.context}</p>}
      {reply && (
        <>
          <p className="a2-message" lang="de">{reply}</p>
          <LessonAudio german={reply} reply paused={busy !== null || checking} audioRef={replyAudio} />
        </>
      )}
      <p className="a2-instruction">{task.instruction}</p>
      {checking ? (
        <div className="a2-response">
          <h3 tabIndex={-1} ref={reviewHeading}>Check your response</h3>
          <p className="a2-note">{typing ? 'Your answer' : 'What the mic heard'}</p>
          <p className="a2-message" lang="de">{response}</p>
          {dativeTip && (
            <p className="a2-feedback">
              Use <strong lang="de">vor dem Eingang</strong> for the meeting location.{' '}
              <Link className="a2-grammar-link" to="/grammatik/practice?case=dative" target="_blank" rel="noopener">Practise <span lang="de">dem</span> in Grammar Lab</Link>
            </p>
          )}
          <fieldset className="a2-checklist">
            <legend>Did you cover both points?</legend>
            {task.checklist.map((item, i) => (
              <label key={item}>
                <input type="checkbox" checked={checked[i]} onChange={(event) => {
                  const value = event.currentTarget.checked;
                  setChecked((prior) => prior.map((previous, j) => j === i ? value : previous));
                }} />
                {item}
              </label>
            ))}
          </fieldset>
          <button type="button" className="btn btn-ghost a2-reveal" aria-expanded={model} aria-controls="a2-model" onClick={() => {
            setHelpUsed(true);
            setModel(!model);
          }}>
            {model ? 'Hide example answer' : 'Show example answer'}
          </button>
          <p id="a2-model" className="a2-message" lang="de" hidden={!model}>{task.model}</p>
          <div className="a2-actions">
            <button type="button" className={allChecked ? 'btn btn-ghost' : 'btn btn-primary'} onClick={tryAgain}>Try again <Icon name="refresh" /></button>
            {(allChecked || model) && (
              <button type="button" className={allChecked ? 'btn btn-primary' : 'btn btn-ghost'} onClick={() => onFinish(result)}>
                {allChecked ? continueLabel : 'Continue with help'} <Icon name="arrow-right" />
              </button>
            )}
          </div>
        </div>
      ) : (
        <>
          <button type="button" className="btn btn-ghost a2-reveal" aria-expanded={hint} aria-controls="a2-hint" onClick={() => {
            setHelpUsed(true);
            setHint(!hint);
          }}>
            {hint ? 'Hide hint' : 'Show a hint'}
          </button>
          <p id="a2-hint" className="a2-note" hidden={!hint}>{task.hint}</p>
          {typing ? (
            <form className="a2-input" onSubmit={(event) => {
              event.preventDefault();
              if (response.trim()) setChecking(true);
            }}>
              <label htmlFor="a2-answer">Your answer</label>
              <textarea id="a2-answer" ref={editor} className="field-input" rows={3} lang="de" spellCheck={false} autoComplete="off" value={response} onChange={(event) => setResponse(event.currentTarget.value)} />
              <div className="a2-actions">
                <button type="submit" className="btn btn-primary" disabled={!response.trim()}>Check answer <Icon name="arrow-right" /></button>
                {canSpeak && <button type="button" className="btn btn-ghost" onClick={() => {
                  setError('');
                  focusEditor.current = true;
                  setTyping(false);
                }}>Use microphone</button>}
              </div>
            </form>
          ) : (
            <>
              <div className="a2-actions">
                {busy ? (
                  <>
                    <button type="button" className="btn btn-primary" disabled={busy === 'finishing'} onClick={() => {
                      sessionRef.current?.done();
                      setBusy('finishing');
                    }}>Done <Icon name="check" /></button>
                    <button type="button" className="btn btn-ghost" onClick={() => {
                      sessionRef.current?.cancel();
                      sessionRef.current = null;
                      setBusy(null);
                    }}>Cancel</button>
                  </>
                ) : (
                  <>
                    <button type="button" className="btn btn-primary" ref={startMic} onClick={record}><Icon name="mic" /> Start mic</button>
                    <button type="button" className="btn btn-ghost" onClick={() => {
                      focusEditor.current = true;
                      setTyping(true);
                    }}>Type instead</button>
                  </>
                )}
              </div>
              <p className="a2-note" role="status">
                {busy === 'listening' ? 'Listening… Tap Done when you’ve finished.' : busy === 'finishing' ? 'Checking what the mic heard…' : error}
              </p>
            </>
          )}
          {speaking && !canSpeak && <p className="a2-note">Speaking input is unavailable here. You can type your response.</p>}
        </>
      )}
    </>
  );
}
