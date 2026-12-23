import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Link, useParams } from 'react-router-dom';
import { HeroBackdrop } from '../components/HeroBackdrop';
import { Icon } from '../components/Icon';
import { LessonAudio } from '../components/LessonAudio';
import { SoundButton } from '../components/SoundButton';
import { A1_CHECKPOINTS, A1_UNITS, A1_UNIT_IDS, type A1Question, type A1UnitId } from '../data/a1Course';
import {
  A1_PASS_PER_SKILL, A1_PASS_TOTAL, A1_SKILL_LABELS, A1_SKILLS,
  a1AnswerLabel, a1CompletedCount, a1CorrectLabel, a1NextUnit, a1UnitDone, isA1Correct, scoreA1Checkpoint,
} from '../lib/a1Course';
import { useProgress } from '../lib/progress';
import { stageFor } from '../lib/tutor';
import './A2Path.css';
import './A1Path.css';

const totalQuestions = A1_CHECKPOINTS[0].length;
const lessonLink = (id: A1UnitId) => `/a1/${id}`;

function PathPage({ title, back, summary, children }: {
  title: string; back: 'home' | 'path'; summary?: string; children: ReactNode;
}) {
  return (
    <div className="a2-page tab-page">
      <HeroBackdrop className="tab-waves" />
      <header className="a2-heading on-waves">
        <Link className="a2-back" to={back === 'home' ? '/' : '/a1'}>
          <Icon name="arrow-left" /> {back === 'home' ? 'Home' : 'A1 path'}
        </Link>
        <h1 className="title-xl">{title}</h1>
        {summary && <p className="lede">{summary}</p>}
      </header>
      {children}
    </div>
  );
}

export function A1Path() {
  const { unitId } = useParams();
  const id = A1_UNIT_IDS.find((unit) => unit === unitId);
  return id ? <Lesson key={id} id={id} /> : <Overview />;
}

function Overview() {
  const { a1Progress } = useProgress();
  const next = a1NextUnit(a1Progress);
  const count = a1CompletedCount(a1Progress);
  return (
    <PathPage title="Your A1 path" back="home" summary="Start with everyday German. Listen, repeat, and try a short practice after each lesson.">
      <section className="surface a2-fresh a1-overview" aria-labelledby="a1-overview-title">
        <h2 id="a1-overview-title">{count} of {A1_UNIT_IDS.length} lessons complete</h2>
        <progress aria-labelledby="a1-overview-title" value={count} max={A1_UNIT_IDS.length} />
        <div className="a2-actions">
          {next ? (
            <Link to={lessonLink(next)} className="btn btn-primary">
              {a1Progress.lessons[next] ? 'Resume' : 'Start'} lesson {A1_UNIT_IDS.indexOf(next) + 1} <Icon name="arrow-right" />
            </Link>
          ) : (
            <Link to="/a1/checkpoint" className="btn btn-primary">
              {a1Progress.passedISO ? 'View checkpoint results' : a1Progress.checkpoint ? 'Resume checkpoint' : 'Open checkpoint'} <Icon name="arrow-right" />
            </Link>
          )}
        </div>
        <details className="path-options">
          <summary>More practice and skills checks <Icon name="chevron-right" /></summary>
          <div className="a2-actions">
            <Link to="/a1/essentials" className="btn btn-ghost"><Icon name="library" /> German essentials</Link>
            <Link to="/patterns" className="btn btn-ghost"><Icon name="book-open" /> Sentence patterns</Link>
            <Link to="/a1/practice/listen" className="btn btn-ghost"><Icon name="volume" /> Everyday practice</Link>
            <Link to="/a1/skills-check" className="btn btn-ghost"><Icon name="target" /> Skills check</Link>
            <Link to="/learn/map" className="btn btn-ghost">Learning map</Link>
          </div>
        </details>
      </section>
      <section className="a2-group" aria-labelledby="a1-unit-title">
        <h2 className="section-title" id="a1-unit-title">Lessons</h2>
        <ol className="surface a2-units a1-units">
          {A1_UNIT_IDS.map((id, index) => {
            const unit = A1_UNITS[id];
            const done = a1UnitDone(a1Progress, id);
            const saved = a1Progress.lessons[id] ?? 0;
            const action = done ? 'Review' : saved > 0 ? 'Resume' : 'Start';
            return (
              <li className="a2-unit" key={id}>
                <div>
                  <h3><span className="a1-unit-number">{index + 1}.</span> {unit.title}</h3>
                  <p>{unit.goal}</p>
                  {done ? <p className="a2-unit-meta"><Icon name="check" /> Complete</p> :
                    saved > 0 && <p className="a2-unit-meta">{saved} of {unit.questions.length} exercises done</p>}
                </div>
                <Link to={lessonLink(id)} className="btn btn-ghost" aria-label={`${action} ${unit.title}`}>
                  {action} <Icon name="arrow-right" />
                </Link>
              </li>
            );
          })}
        </ol>
      </section>
      <p className="a1-course-resource a2-note">
        For longer lessons and videos, explore <a href="https://learngerman.dw.com/en/beginners/s-62078399" target="_blank" rel="noreferrer">DW’s beginner courses</a>.
      </p>
    </PathPage>
  );
}

function Lesson({ id }: { id: A1UnitId }) {
  const { a1Progress, completeA1Question } = useProgress();
  const unit = A1_UNITS[id];
  const saved = a1Progress.lessons[id] ?? 0;
  const [index, setIndex] = useState(() => saved < unit.questions.length ? saved : 0);
  const [practising, setPractising] = useState(() => saved > 0 && saved < unit.questions.length);
  const question = unit.questions[index];
  const next = a1NextUnit(a1Progress);

  return (
    <PathPage title={unit.title} back="path" summary={unit.goal}>
      {practising ? (
        question ? (
          <>
            <Question key={index} unit={id} question={question} index={index} count={unit.questions.length}
              onCorrect={(answer) => completeA1Question(id, index, answer)}
              onNext={() => setIndex(index + 1)} />
            <button className="btn btn-ghost a1-lesson-back" type="button" onClick={() => setPractising(false)}>Review the phrases</button>
          </>
        ) : (
          <section className="surface a2-task">
            <h2>Lesson complete</h2>
            <p className="a2-context">{a1CompletedCount(a1Progress)} of {A1_UNIT_IDS.length} A1 lessons complete.</p>
            <div className="a2-actions">
              <Link to={next ? lessonLink(next) : '/a1/checkpoint'} className="btn btn-primary">
                {next ? `Next: ${A1_UNITS[next].title}` : 'Open checkpoint'} <Icon name="arrow-right" />
              </Link>
              <button type="button" className="btn btn-ghost" onClick={() => { setIndex(0); setPractising(false); }}>Practise again</button>
            </div>
          </section>
        )
      ) : (
        <section className="surface a2-task">
          <h2>Listen and repeat</h2>
          <ul className="a1-phrases">
            {unit.phrases.map(({ de, en }) => (
              <li key={de}>
                <div><p lang="de">{de}</p><span>{en}</span></div>
                <SoundButton text={de} label={de} />
              </li>
            ))}
          </ul>
          <p className="a1-tip"><Icon name="lightbulb" /> <span>{unit.tip}</span></p>
          <div className="a2-actions">
            <button type="button" className="btn btn-primary" onClick={() => setPractising(true)}>
              {index > 0 ? 'Resume practice' : 'Start practice'} <Icon name="arrow-right" />
            </button>
            <Link to={`/patterns/${id}?from=lesson`} className="btn btn-ghost"><Icon name="book-open" /> Explore the pattern</Link>
            {id === 'numbers-time' && <Link to="/a1/essentials?topic=time" className="btn btn-ghost">Telling the time <Icon name="arrow-right" /></Link>}
            {id === 'daily-life' && <Link to="/a1/practice/build" className="btn btn-ghost">Build sentences <Icon name="arrow-right" /></Link>}
            {id === 'messages' && <Link to="/a1/practice/listen" className="btn btn-ghost">Practise appointments <Icon name="arrow-right" /></Link>}
            {id === 'messages' && <Link to="/a1/practice/write" className="btn btn-ghost">Write a short message <Icon name="arrow-right" /></Link>}
            {id === 'getting-around' && <Link to="/a1/practice/read" className="btn btn-ghost">Read signs and notices <Icon name="arrow-right" /></Link>}
          </div>
        </section>
      )}
    </PathPage>
  );
}

type QuestionProps = {
  unit?: A1UnitId; guided?: boolean;
  question: A1Question; index: number; count: number;
} & (
  | { onAnswer: (value: string) => void; onCorrect?: never; onNext?: never }
  | { onAnswer?: never; onCorrect: (value: string) => void; onNext: () => void }
);

export function Question({ question, index, count, onAnswer, onCorrect, onNext, unit, guided }: QuestionProps) {
  const { noteMiss } = useProgress();
  const tried = useRef(false);
  const [answer, setAnswer] = useState('');
  const [played, setPlayed] = useState(false);
  const [checked, setChecked] = useState(false);
  const heading = useRef<HTMLHeadingElement>(null);
  const correct = checked && isA1Correct(question, answer);
  const needsAudio = question.kind === 'listen' && !played;

  useEffect(() => {
    heading.current?.focus({ preventScroll: true });
    window.scrollTo(0, 0);
  }, []);

  const submit = () => {
    if (!answer.trim() || needsAudio || checked) return;
    if (onAnswer) {
      onAnswer(answer);
      return;
    }
    setChecked(true);
    if (isA1Correct(question, answer)) onCorrect(answer);
    else if (!tried.current && unit) {
      tried.current = true;
      noteMiss({ group: 'A1 · ' + A1_SKILL_LABELS[question.kind], stage: stageFor(unit),
        prompt: (question.kind === 'read' && question.context ? question.context + ' · ' : '') + question.prompt,
        audio: question.kind === 'listen' ? question.context : undefined,
        given: a1AnswerLabel(question, answer), answer: a1CorrectLabel(question), why: question.feedback });
    }
  };

  return (
    <section className="surface a2-task">
      <p className="a2-step-label">{A1_SKILL_LABELS[question.kind]} · {index + 1} of {count}</p>
      <h2 id="a1-question" ref={heading} tabIndex={-1}>{question.prompt}</h2>
      {question.kind === 'listen' && (
        <>
          <LessonAudio german={question.context} canShowTranscript={!onAnswer}
            onPlayed={() => setPlayed(true)} />
          {!onAnswer && <details className="a1-transcript" onToggle={(event) => {
            if (event.currentTarget.open) setPlayed(true);
          }}>
            <summary>Show transcript</summary><p lang="de">{question.context}</p>
          </details>}
        </>
      )}
      {question.kind === 'read' && question.context && <p className="a2-message" lang="de">{question.context}</p>}
      <form onSubmit={(event) => { event.preventDefault(); submit(); }}>
        {question.kind === 'write' ? (
          <div className="a2-input">
            <label htmlFor="a1-answer">Your answer in German</label>
            <input id="a1-answer" value={answer} lang="de" onChange={(event) => setAnswer(event.target.value)}
              className="field-input" readOnly={checked} autoComplete="off" autoCapitalize="off" spellCheck={false} maxLength={100} />
          </div>
        ) : (
          <fieldset className="a2-choices a1-choices" disabled={checked || needsAudio}>
            <legend className="a2-sr-only">Choose one answer</legend>
            {question.options.map((option, i) => (
              <label className="option" key={option}>
                <input type="radio" name="a1-answer" value={i} checked={answer === String(i)}
                  onChange={(event) => setAnswer(event.target.value)} />
                <span lang={question.kind === 'read' && question.germanOptions ? 'de' : undefined}>{option}</span>
              </label>
            ))}
          </fieldset>
        )}
        {checked && (
          <p className={`a2-feedback${correct ? '' : ' a1-feedback-retry'}`} role="status">
            <strong>{correct ? 'Correct.' : 'Try again.'}</strong> {question.feedback}
          </p>
        )}
        <div className="a2-actions">
          {!checked ? (
            <button className="btn btn-primary" type="submit" disabled={!answer.trim() || needsAudio}>
              {onAnswer ? 'Save and continue' : 'Check answer'} <Icon name="arrow-right" />
            </button>
          ) : correct ? (
            <button className="btn btn-primary" type="button" onClick={onNext}>
              {guided ? 'Continue' : index === count - 1 ? 'Finish lesson' : 'Next exercise'} <Icon name="arrow-right" />
            </button>
          ) : (
            <button className="btn btn-primary" type="button" onClick={() => { setChecked(false); setAnswer(''); heading.current?.focus(); }}>Try this again</button>
          )}
        </div>
      </form>
    </section>
  );
}

export function A1Checkpoint() {
  const { a1Progress, beginA1Checkpoint, saveA1Answer, submitA1Checkpoint } = useProgress();
  const { checkpoint, lastAttempt } = a1Progress;
  const result = lastAttempt && scoreA1Checkpoint(lastAttempt);
  const next = a1NextUnit(a1Progress);

  if (next) {
    return (
      <PathPage title="A1 checkpoint" back="path">
        <section className="surface a2-task">
          <h2>Finish the A1 lessons first</h2>
          <p className="a2-context">{a1CompletedCount(a1Progress)} of {A1_UNIT_IDS.length} lessons complete.</p>
          <div className="a2-actions"><Link className="btn btn-primary" to={lessonLink(next)}>Continue A1 <Icon name="arrow-right" /></Link></div>
        </section>
      </PathPage>
    );
  }

  const questions = checkpoint && A1_CHECKPOINTS[checkpoint.version];
  const index = checkpoint?.answers.length ?? 0;
  const question = questions?.[index];

  return (
    <PathPage title="A1 checkpoint" back="path">
      {question ? (
        <Question key={index} question={question} index={index} count={totalQuestions}
          onAnswer={(value) => saveA1Answer(index, value)} />
      ) : questions ? (
        <section className="surface a2-task">
          <h2>Ready to submit?</h2>
          <p className="a2-context">All {totalQuestions} answers are saved. Submit to see what you got right and what to practise.</p>
          <div className="a2-actions"><button className="btn btn-primary" type="button" onClick={submitA1Checkpoint}>Submit checkpoint <Icon name="arrow-right" /></button></div>
        </section>
      ) : result ? (
        <section className="surface a2-task">
          <h2>{result.passed ? 'A2 unlocked' : 'A little more practice'}</h2>
          <p className="a2-context">You got {result.total} of {totalQuestions} correct.</p>
          <ul className="a1-scores">
            {A1_SKILLS.map((skill) => (
              <li key={skill}><span>{A1_SKILL_LABELS[skill]}</span> <strong>{result.bySkill[skill]} / {A1_CHECKPOINTS[0].filter((question) => question.kind === skill).length}</strong></li>
            ))}
          </ul>
          {!result.passed && (
            <p className="a2-note">A2 unlocks with {A1_PASS_TOTAL} correct overall and at least {A1_PASS_PER_SKILL} in each skill.</p>
          )}
          {result.missed.length > 0 && (
            <details className="a1-missed" open={!result.passed}>
              <summary>Review missed answers</summary>
              <ol>
                {result.missed.map(({ question: missed, answer }) => (
                  <li key={missed.prompt}>
                    <strong>{missed.prompt}</strong>
                    {missed.kind !== 'write' && missed.context && <p lang="de">{missed.context}</p>}
                    <p>Your answer: {a1AnswerLabel(missed, answer)}<br />Expected: {a1CorrectLabel(missed)}</p>
                    <p>{missed.feedback}</p>
                    <Link className="a2-grammar-link" to={lessonLink(missed.unit)}>Review {A1_UNITS[missed.unit].title}</Link>
                  </li>
                ))}
              </ol>
            </details>
          )}
          <div className="a2-actions">
            {result.passed ? <Link className="btn btn-primary" to="/a2">Start the A2 path <Icon name="arrow-right" /></Link> :
              <button type="button" className="btn btn-primary" onClick={beginA1Checkpoint}>Try another version <Icon name="arrow-right" /></button>}
            <Link className="btn btn-ghost" to="/a1/skills-check">Skills check</Link>
          </div>
        </section>
      ) : (
        <section className="surface a2-task">
          <h2>Check what you can do on your own</h2>
          <p className="a2-context">{totalQuestions} questions across listening, reading, and short written answers. Feedback comes after you submit.</p>
          <p className="a2-context">To unlock A2, get at least {A1_PASS_TOTAL} correct overall and {A1_PASS_PER_SKILL} correct in each skill.</p>
          <p className="a2-note a1-checkpoint-note">This checkpoint measures progress in the app. It doesn’t assess speaking or award an A1 qualification.</p>
          <div className="a2-actions"><button className="btn btn-primary" type="button" onClick={beginA1Checkpoint}>Start checkpoint <Icon name="arrow-right" /></button></div>
        </section>
      )}
    </PathPage>
  );
}
