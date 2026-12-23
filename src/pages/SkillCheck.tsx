import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { HeroBackdrop } from '../components/HeroBackdrop';
import { Icon } from '../components/Icon';
import { LessonAudio } from '../components/LessonAudio';
import { PracticeResponse } from '../components/PracticeResponse';
import {
  checkSet, nextSkillCheckStep, skillCheckLabels, skillChecks, skillCheckSteps,
  type SkillCheckLevel, type SkillCheckRun, type SkillCheckStep,
} from '../data/skillCheck';
import { useProgress } from '../lib/progress';
import './A2Path.css';
import './A1Path.css';
import './A1Practice.css';

export function SkillCheck({ level }: { level: SkillCheckLevel }) {
  const { a1Progress, skillChecks: savedChecks, saveSkillCheckStep, restartSkillCheck } = useProgress();
  const run = savedChecks[level];
  const [started, setStarted] = useState(false);
  const set = checkSet(level, run);
  const step = nextSkillCheckStep(run);
  const title = `${level.toUpperCase()} skills check`;
  const save = (values: boolean[], choices?: number[]) => { if (step) saveSkillCheckStep(level, step, values, choices); };
  const section = useRef<HTMLElement>(null);

  useEffect(() => {
    if (run || started) section.current?.focus();
  }, [run, started]);

  return (
    <div className="a2-page tab-page">
      <HeroBackdrop className="tab-waves" />
      <header className="a2-heading on-waves">
        <Link to={`/${level}`} className="a2-back"><Icon name="arrow-left" /> {level.toUpperCase()} path</Link>
        <h1 className="title-xl">{title}</h1>
        <p className="lede">{set.title}</p>
      </header>
      {level === 'a2' && !a1Progress.passedISO ? (
        <section className="surface a2-task">
          <h2>Unlock the A2 path first</h2>
          <p className="a2-context">Finish the A1 lessons and pass the A1 checkpoint to open this check.</p>
          <div className="a2-actions"><Link className="btn btn-primary" to="/a1/checkpoint">Open A1 checkpoint</Link></div>
        </section>
      ) : !step && run ? (
        <section ref={section} tabIndex={-1} className="surface a2-task">
          <CheckResults run={run} level={level} />
          <div className="a2-actions">
            <button type="button" className="btn btn-ghost" onClick={() => { setStarted(true); restartSkillCheck(level); }}>Try the other scenario</button>
          </div>
        </section>
      ) : step && (started || run) ? (
        <section className="surface a2-task" key={step} ref={section} tabIndex={-1}>
          <p className="a2-step-label">{skillCheckLabels[step]} · {skillCheckSteps.indexOf(step) + 1} of {skillCheckSteps.length}</p>
          {step !== 'speak' && step !== 'write' ? (
            <CheckChoices task={set[step]} listening={step === 'listen'} save={save} />
          ) : <PracticeResponse task={set[step]} speaking={step === 'speak'} onComplete={save} action={step === 'speak' ? 'See my results' : 'Save self-check and continue'} />}
        </section>
      ) : (
        <section className="surface a2-task">
          <h2>How much can you do on your own?</h2>
          <p className="a2-context">Listen, read and answer questions on grammar and vocabulary. Then compare your writing and speaking with examples.</p>
          <p className="a2-context">This is an optional practice check. Your results are saved after each skill.</p>
          <div className="a2-actions"><button type="button" className="btn btn-primary" onClick={() => setStarted(true)}>Start skills check</button></div>
        </section>
      )}
    </div>
  );
}

function CheckChoices({ task, listening, save }: {
  task: typeof skillChecks.a1.listen; listening: boolean; save: (values: boolean[], choices: number[]) => void;
}) {
  const [answers, setAnswers] = useState<number[]>(() => task.questions.map(() => -1));
  const [played, setPlayed] = useState(false);
  return (
    <>
      <h2>{listening ? 'Listen for the details' : task.german ? 'Read the notice' : 'Choose the best answer'}</h2>
      {listening ? <LessonAudio german={task.german} onPlayed={() => setPlayed(true)} canShowTranscript={false} /> :
        task.german && <p className="a2-message practice-response-text" lang="de">{task.german}</p>}
      <form onSubmit={(event) => {
        event.preventDefault();
        if ((listening && !played) || answers.includes(-1)) return;
        save(task.questions.map(({ correct }, i) => correct === answers[i]), answers);
      }}>
        {task.questions.map(({ prompt, options }, question) => (
          <fieldset key={prompt} className="a2-choices a1-choices">
            <legend>{prompt}</legend>
            {options.map((option, index) => (
              <label className="option" key={option}>
                <input type="radio" name={`check-${question}`} checked={answers[question] === index}
                  onChange={() => setAnswers(previous => previous.map((value, i) => i === question ? index : value))} /> {option}
              </label>
            ))}
          </fieldset>
        ))}
        <div className="a2-actions">
          <button type="submit" className="btn btn-primary" disabled={(listening && !played) || answers.includes(-1)}>Save and continue</button>
        </div>
      </form>
    </>
  );
}

function CheckResults({ run, level }: { run: SkillCheckRun; level: SkillCheckLevel }) {
  const set = checkSet(level, run);
  return (
    <>
      <h2>Your results · {run.finishedISO}</h2>
      <p className="a2-context">Writing and speaking are self-checked. The other sections use an answer key. This is practice for your level, not a qualification.</p>
      <div className="skill-check-results">
        {skillCheckSteps.map((step) => run.results[step] && <SkillResult key={step} step={step} result={run.results[step]} task={set[step]} previous={run.previous?.results[step]} />)}
      </div>
    </>
  );
}

function SkillResult({ step, result, task, previous }: { step: SkillCheckStep; result: boolean[]; task: typeof skillChecks.a1[SkillCheckStep]; previous?: boolean[] }) {
  const count = result.filter(Boolean).length;
  const comprehension = 'questions' in task;
  return (
    <section>
      <h3>{skillCheckLabels[step]} <span>{count} of {result.length} {comprehension ? 'correct' : 'points covered'}</span></h3>
      {previous && <p className="a2-note">Previous scenario · {previous.filter(Boolean).length} of {previous.length}</p>}
      {comprehension ? (<>
        <details className="a1-transcript">
          <summary>{step === 'listen' ? 'Read the transcript and feedback' : 'See answers and feedback'}</summary>
          {task.german && <p className="practice-response-text" lang="de">{task.german}</p>}
          <ul>{task.questions.map((item, i) => (
            <li key={item.prompt}><strong>{result[i] ? 'Correct.' : 'Review this.'}</strong> {item.prompt} <b>{item.options[item.correct]}</b> · {item.feedback}</li>
          ))}</ul>
        </details>
      </>) : (
        <>
          {task.goals.some((_, index) => !result[index]) && (
            <ul>{task.goals.flatMap((goal, index) => result[index] ? [] : [<li key={goal}>{goal.replace(/^I /u, 'Next time, check that you ')}</li>])}</ul>
          )}
          <p className="a2-note">{task.tip}</p>
        </>
      )}
      <Link to={task.practice.to} className="a2-grammar-link">{task.practice.label} <Icon name="arrow-right" /></Link>
    </section>
  );
}
