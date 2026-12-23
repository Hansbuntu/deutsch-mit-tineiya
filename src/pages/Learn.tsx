import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Link, Navigate, useParams, useSearchParams } from 'react-router-dom';
import { HeroBackdrop } from '../components/HeroBackdrop';
import { Icon } from '../components/Icon';
import { SoundButton } from '../components/SoundButton';
import { A1_UNITS } from '../data/a1Course';
import { A2_STEPS, a2Lessons, FIRST_A2_LESSON, isA2LessonId, type A2StepResult } from '../data/a2Lessons';
import { curriculum, plain, stages, type StageId } from '../data/course';
import { dialogues } from '../data/a1Practice';
import { patterns } from '../data/patterns';
import { a1NextUnit } from '../lib/a1Course';
import { useProgress } from '../lib/progress';
import { relativeDay } from '../lib/review';
import { shuffle } from '../lib/text';
import {
  advancePlan, correctMiss, dueStages, finishStage, levelOf, levelStages, missKey, replyIndex, revealMiss, statusOf,
  type Correction, type Step,
} from '../lib/tutor';
import { Question } from './A1Path';
import { Comprehension, PlanningConversation, Respond } from './A2Path';
import { Conversation } from './A1Practice';
import { Choice, Compose } from './Patterns';
import { FocusPractice, WeeklyChallenge } from './Transfer';
import { skillCheckLabels } from '../data/skillCheck';
import { weekOf } from '../lib/tutor';
import './Learn.css';

export default function Learn() {
  const { view } = useParams();
  const { a1Progress, dateISO } = useProgress();
  if (!view) return <Session />;
  if (view === 'weekly') {
    const level = a1Progress.passedISO ? 'a2' : 'a1';
    return <Page title="Weekly challenge" back="/wiederholen" label="Review" meta={level.toUpperCase()}>
      <section className="surface a2-task pattern-task">
        <WeeklyChallenge key={level + weekOf(dateISO)} level={level} />
      </section>
    </Page>;
  }
  if (view === 'map') return <LearningMap />;
  if (view === 'mistakes') return <Notebook />;
  const id = stages.find(key => key === view);
  if (!id) return <Navigate to="/learn/map" replace />;
  if (levelOf(id) === 'a2' && !a1Progress.passedISO) return <Navigate to="/a2" replace />;
  return <Explore key={id} id={id} />;
}

function Page({ title, back = '/', label = 'Home', children, meta }: {
  title: string; back?: string; label?: string; children: ReactNode; meta?: string;
}) {
  return <div className="a2-page tab-page pattern-page tutor-page">
    <HeroBackdrop className="tab-waves" />
    <header className="a2-heading on-waves">
      <Link className="a2-back" to={back}><Icon name="arrow-left" /> {label}</Link>
      {meta && <p className="eyebrow no-rule">{meta}</p>}
      <h1 className="title-xl">{title}</h1>
    </header>
    {children}
  </div>;
}

function LearningMap() {
  const [params] = useSearchParams();
  const { tutor, dateISO, a1Progress, skillChecks } = useProgress();
  const level = params.get('level') === 'a2' && a1Progress.passedISO ? 'a2' : 'a1';
  const ids = levelStages(level);
  const due = dueStages(tutor, dateISO, !!a1Progress.passedISO);
  const practised = ids.filter(id => tutor.skills[id]).length;
  const ready = level === 'a1' && !a1NextUnit(a1Progress) && !a1Progress.passedISO;
  return <Page title="Learning map">
    <nav className="pattern-levels" aria-label="Level and corrections">
      <Link className={`btn ${level === 'a1' ? 'btn-primary' : 'btn-ghost'}`} to="/learn/map">A1</Link>
      <Link className={`btn ${level === 'a2' ? 'btn-primary' : 'btn-ghost'}`} to={a1Progress.passedISO ? '/learn/map?level=a2' : '/a2'}>A2{!a1Progress.passedISO && ' · Locked'}</Link>
      <Link className="btn btn-ghost" to="/learn/mistakes">Mistakes ({tutor.mistakes.length})</Link>
    </nav>
    <section className="surface pattern-index">
      <h2 className="a2-step-label">{level.toUpperCase()} · {practised} of {ids.length} topics practised</h2>
      <details className="tutor-info">
        <summary>How does progress work?</summary>
        <p>Build a reply to practise a topic. A hint or a retry brings it back sooner. Type a new reply without help on two later review days to reach Confident. The path checkpoint is separate.</p>
      </details>
      {ids.map((id, i) => {
        const record = tutor.skills[id];
        return <Link key={id} to={'/learn/' + id}>
          <span className="tutor-number">{String(i + 1).padStart(2, '0')}</span>
          <div><h3>{curriculum[id].title}</h3>
            <span className="pattern-status">{statusOf(record)}{record && (due.includes(id) ? ' · Review ready' : ' · Review ' + relativeDay(record.next))}</span>
          </div><Icon name="arrow-right" />
        </Link>;
      })}
      <Link to={'/' + level + '/skills-check'}><span className="tutor-number">14</span>
        <div><h3>{level.toUpperCase()} skills check</h3>
          <span>{skillChecks[level]?.finishedISO ? 'See results' : 'Listening, reading, grammar, vocabulary, writing and speaking'}</span>
        </div><Icon name="arrow-right" />
      </Link>
    </section>
    <div className="a2-actions">
      <Link className="btn btn-primary" to={ready ? '/a1/checkpoint' : '/' + level}>{ready ? 'Open A1 checkpoint' : 'View ' + level.toUpperCase() + ' path'}</Link>
      {level === 'a1' && <Link className="btn btn-ghost" to="/a1/essentials">Alphabet, dates and time</Link>}
      <Link to="/a1/practice/talk" className="btn btn-ghost">Conversations</Link>
    </div>
  </Page>;
}

function Notebook() {
  const { tutor, dateISO, updateTutor } = useProgress();
  const [active, setActive] = useState<Correction>();
  const [filter, setFilter] = useState('');
  const groups = [...new Set(tutor.mistakes.map(m => m.group))];
  const group = groups.includes(filter) ? filter : '';
  const items = tutor.mistakes.filter(m => !group || m.group === group)
    .sort((a,b) => a.next.localeCompare(b.next) || b.count - a.count);
  return <Page title="Mistake notebook" back="/wiederholen" label="Review">
    {active ? <section className="surface a2-task">
      <Fix item={active} next={() => setActive(undefined)} />
    </section> : <section className="surface a2-task">
      <h2>{items.length ? 'Try the correction again' : 'No mistakes to revisit'}</h2>
      <p className="a2-context">Missed answers appear here. Recall a correction on a later review day to clear it.</p>
      {groups.length > 1 && <div className="a2-input">
        <label htmlFor="miss-filter">Filter by topic</label>
        <select className="field-input" id="miss-filter" value={group} onChange={e => setFilter(e.target.value)}>
          <option value="">All topics</option>{groups.map(g => <option key={g}>{g}</option>)}
        </select>
      </div>}
      {items.map(m => <article className="tutor-miss" key={missKey(m)}>
        <p className="a2-step-label">{m.group} · {m.count} missed · Review {relativeDay(m.next)}</p>
        <p>{m.prompt}</p>
        <details className="tutor-info" onToggle={e => {
          if (e.currentTarget.open && m.next <= dateISO) updateTutor(t => revealMiss(t, missKey(m), dateISO));
        }}><summary>See correction</summary>
          {m.given && <p>Your answer <s>{m.given}</s></p>}
          <p>Model answer <strong>{m.answer}</strong></p><p>{m.why}</p>
        </details>
        <button type="button" className="btn btn-ghost" onClick={() => setActive(m)}>{m.next > dateISO ? 'Practise early' : 'Try again'}</button>
      </article>)}
      {!items.length && <div className="a2-actions"><Link to="/" className="btn btn-primary">Back to Home</Link></div>}
    </section>}
  </Page>;
}

function Fix({ item, next }: { item: Correction; next: () => void }) {
  const { updateTutor, dateISO, logActivity } = useProgress();
  const [options] = useState(() => shuffle([...new Set([item.given, item.answer])]));
  const [choice, setChoice] = useState('');
  const [missed, setMissed] = useState(false);
  const correct = choice === item.answer;
  const listen = item.group === 'Dictation';
  if (item.rebuild || listen) return <Compose reply={item.rebuild ?? ['Write the sentence you hear.','',item.answer]}
    title="Rebuild the sentence" retry review speaking={item.group === 'Speaking'} stage={item.stage} audio={listen ? item.answer : item.audio}
    rule={item.why} aid={()=>{
      setMissed(true);
      updateTutor(t => revealMiss(t,missKey(item),dateISO));
    }} finish={typed=>{
      logActivity('review');
      updateTutor(t=>correctMiss(t,missKey(item),dateISO,typed && !missed));
      next();
    }} />;
  return <>
    <h2>Which matches the model?</h2>
    <p className="a2-context">{item.prompt}</p>
    {item.audio && <SoundButton text={item.audio} label="the message" />}
    <div className="a2-choices">{options.map(option => <button type="button" key={option} disabled={correct}
      className={choice === option ? correct ? 'option correct' : 'option incorrect' : 'option'} onClick={() => {
        setChoice(option);
        if (option !== item.answer) setMissed(true);
      }}>{option}</button>)}</div>
    {choice && <p className="a2-feedback" role="status"><strong>{correct ? 'Correct. ' : 'Try again. '}</strong>{item.why}</p>}
    {correct && <div className="a2-actions"><button type="button" className="btn btn-primary" onClick={() => {
      logActivity('review');
      updateTutor(t => correctMiss(t, missKey(item), dateISO, !missed));
      next();
    }}>Continue</button></div>}
  </>;
}

function Workshop({ id, next, words }: { id: StageId; next: () => void; words?: boolean }) {
  const { forms, rule, lesson } = curriculum[id];
  const [index, setIndex] = useState(0);
  const [, de, en] = forms[index];
  return <>
    <h2>Change the sentence</h2>
    <p className="a2-context">Choose a version. Watch the highlighted words and listen for the change.</p>
    <div className="tutor-forms" role="group" aria-label="Sentence version">
      {forms.map(([label], i) => <button key={label} className="btn btn-ghost" type="button" aria-pressed={index === i} onClick={() => setIndex(i)}>{label}</button>)}
    </div>
    <div className="tutor-example" aria-live="polite">
      <p lang="de">{de.split('*').map((part,i) => i % 2 ? <mark key={i}>{part}</mark> : part)}</p>
      <p>{en}</p>
      <SoundButton text={plain(de)} label={plain(de)} />
    </div>
    <p className="a1-tip"><Icon name="lightbulb" /><span>{rule}</span></p>
    <div className="a2-actions"><button type="button" className="btn btn-primary" onClick={next}>Try it <Icon name="arrow-right" /></button></div>
    {words && <details className="tutor-info">
      <summary>Preview words and phrases</summary>
      <ul className="a1-phrases">{patterns[lesson].terms.map(([word, en, usage]) => (
        <li key={word}><div><p lang="de">{word}</p><span>{en} · <span lang="de">{usage}</span></span></div>
          <SoundButton text={word} label={word} /></li>
      ))}
        {!isA2LessonId(lesson) && A1_UNITS[lesson].phrases.map(({de,en}) => (
          <li key={de}><div><p lang="de">{de}</p><span>{en}</span></div><SoundButton text={de} label={de} /></li>
        ))}
      </ul>
    </details>}
  </>;
}

function Recognise({ id, index, aid, next }: { id: StageId; index: number; aid: () => void; next: () => void }) {
  const { noteMiss } = useProgress();
  const { forms, rule, title } = curriculum[id];
  const [options] = useState(() => shuffle(forms));
  const [answer, setAnswer] = useState('');
  const [, target, en] = forms[(index + 1) % forms.length];
  const correct = answer === target;
  return <>
    <h2>Which sentence fits?</h2>
    <p className="a2-message">{en}</p>
    <div className="a2-choices">{options.map(([, de]) => <button key={de} className={answer === de ? correct ? 'option correct' : 'option incorrect' : 'option'} disabled={correct}
      lang="de" type="button" onClick={() => {
        setAnswer(de);
        if (de !== target) {
          aid();
          if (!answer) noteMiss({ group: title, prompt: en, given: plain(de), answer: plain(target), why: rule, stage: id,
            rebuild: [forms[(index+1) % forms.length][0], en, plain(target)] });
        }
      }}>{plain(de)}</button>)}</div>
    {answer && <p className="a2-feedback" role="status">{correct ? 'Correct. ' : 'Try again. '}{rule}</p>}
    {correct && <div className="a2-actions"><button type="button" className="btn btn-primary" onClick={next}>Continue</button></div>}
  </>;
}

function Explore({ id }: { id: StageId }) {
  const { tutor, dateISO, updateTutor } = useProgress();
  const [record] = useState(tutor.skills[id]);
  const [step, setStep] = useState(record && record.next <= dateISO ? 2 : 0);
  const [helped, setHelped] = useState(false);
  const next = () => { setStep(n => n + 1); window.scrollTo(0, 0); };
  const aid = () => setHelped(true);
  const level = levelOf(id);
  const back = '/learn/map?level=' + level;
  const stage = curriculum[id];
  return <Page title={stage.title} back={back} label="Learning map" meta={level.toUpperCase() + ' · Grammar'}>
    <section className="surface a2-task pattern-task">
      {step === 0 && <Workshop id={id} next={next} />}
      {step === 1 && <Recognise id={id} index={(record?.rounds ?? 0) % 3} aid={aid} next={next} />}
      {step === 2 && <>
        <Compose stage={id} starter={!!record && !record.recalls} reply={stage.replies[replyIndex(record, dateISO)]} review={!!record} rule={stage.rule} aid={aid}
          finish={typed => {
            updateTutor(t => ({ ...t, skills: { ...t.skills, [id]: finishStage(t.skills[id], dateISO, (typed || !record) && !helped) } }));
            next();
          }} />
        <button type="button" className="pattern-help a2-grammar-link" onClick={() => { aid(); setStep(0); }}>See the rule again</button>
      </>}
      {step === 3 && <>
        <h2>Pattern practised</h2>
        <p className="a2-context">Next review {relativeDay(tutor.skills[id]!.next)}. Try saying the sentence with a new detail.</p>
        <div className="a2-actions"><Link to={back} className="btn btn-primary">Back to map</Link>
          <Link to={'/patterns/' + stage.lesson} className="btn btn-ghost">Related words and phrases</Link>
        </div>
      </>}
    </section>
  </Page>;
}

const stepNames = { warmup: 'Correction', guide: 'Learn', recognise: 'Recognise', word: 'Vocabulary', lesson: 'Path practice', talk: 'Conversation', apply: 'Your turn', recall: 'Recall' };

function Session() {
  const { tutor, updateTutor, a1Progress, dateISO } = useProgress();
  const plan = tutor.plan;
  const step = plan?.steps[plan.cursor];
  const heading = useRef<HTMLDivElement>(null);
  const [confirm, setConfirm] = useState(false);
  useEffect(() => {
    heading.current?.focus({ preventScroll: true });
    window.scrollTo(0, 0);
  }, [plan?.cursor]);
  if (!plan) return <Navigate to="/" replace />;
  if (!step) {
    const checkpoint = !a1NextUnit(a1Progress) && !a1Progress.passedISO;
    return <Page title="Lesson complete">
      <section className="surface a2-task">
        <h2>{plan.steps.length} steps practised</h2>
        <p className="a2-context">{checkpoint ? 'You’ve finished the eight A1 lessons. Your checkpoint is ready.' :
          'Your progress is saved. Earlier mistakes and sentence patterns will return for review.'}</p>
        <div className="a2-actions"><Link className="btn btn-primary" to={checkpoint ? '/a1/checkpoint' : '/'}>{checkpoint ? 'Open A1 checkpoint' : 'Finish'}</Link>
          <Link className="btn btn-ghost" to="/learn/weekly">Weekly challenge</Link>
        </div>
      </section>
    </Page>;
  }
  if (levelOf(step.id) === 'a2' && !a1Progress.passedISO) return <Navigate to="/a2" replace />;
  const next = () => updateTutor(t => advancePlan(t, dateISO, false));
  const aid = () => updateTutor(t => t.plan ? { ...t, plan: { ...t.plan, assisted: true } } : t);
  const unit = step.kind === 'lesson' && !isA2LessonId(curriculum[step.id].lesson);
  return <Page title={curriculum[step.id].title} label="Save and leave" meta={levelOf(step.id).toUpperCase() + ' · ' + (step.focus ? skillCheckLabels[step.focus] + ' from your skills check' : stepNames[step.kind])}>
    <div className="tutor-progress" ref={heading} tabIndex={-1}>
      <progress value={plan.cursor} max={plan.steps.length} aria-label="Completed steps" />
      <span>Step {plan.cursor + 1} of {plan.steps.length}</span>
    </div>
    <div key={plan.cursor} className={unit ? '' : 'surface a2-task pattern-task'}>
      <Activity step={step} next={next} aid={aid} />
    </div>
    <details className="tutor-info" onToggle={e => { if (!e.currentTarget.open) setConfirm(false); }}>
      <summary>Lesson options</summary>
      <p>Leaving saves your place. Ending this session keeps completed practice and lets you choose a different length.</p>
      {confirm ? <div className="a2-actions"><Link to="/" className="btn btn-ghost" onClick={() => updateTutor(t => ({ ...t, plan: undefined }))}>End session</Link>
        <button className="btn btn-ghost" type="button" onClick={() => setConfirm(false)}>Keep learning</button></div> :
        <button className="btn btn-ghost" type="button" onClick={() => setConfirm(true)}>End early</button>}
    </details>
  </Page>;
}

function Activity({ step, next, aid }: { step: Step; next: () => void; aid: () => void }) {
  const { tutor, completeA1Question, completeA2Step, logActivity } = useProgress();
  const { kind, id, index = 0 } = step;
  const stage = curriculum[id];
  const lesson = stage.lesson;
  const pattern = patterns[lesson];
  if (kind === 'warmup') {
    const item = tutor.mistakes.find(m => missKey(m) === step.mistake);
    return item ? <Fix item={item} next={next} /> : <button className="btn btn-primary" onClick={next}>Correction complete · Continue</button>;
  }
  if (kind === 'guide') return <Workshop id={id} next={next} words />;
  if (step.focus) return <FocusPractice id={id} focus={step.focus} index={index} aid={aid} next={next} />;
  if (kind === 'recognise') return <Recognise id={id} index={index} next={next} aid={aid} />;
  if (kind === 'word') return <Choice stage={id} pattern={pattern} term={pattern.terms[index]} next={next} aid={aid} />;
  if (kind === 'talk') return <><h2>{dialogues[index].title}</h2><Conversation index={index} next={next} /></>;
  if (kind === 'lesson') {
    if (!isA2LessonId(lesson)) {
      const unit = A1_UNITS[lesson];
      return <Question guided unit={lesson} question={unit.questions[index]} count={unit.questions.length} index={index}
        onCorrect={answer => completeA1Question(lesson, index, answer)} onNext={next} />;
    }
    const task = a2Lessons[lesson];
    const finish = (result: A2StepResult) => { completeA2Step(lesson, index, result); next(); };
    return <>
      <h2>{A2_STEPS[index].heading}</h2>
      {index < 2 ? <Comprehension task={index === 0 ? task.listen : task.read} listening={index === 0} onFinish={finish} /> :
        index === 2 && lesson === FIRST_A2_LESSON ? <PlanningConversation onFinish={finish} /> :
          <Respond task={index === 2 ? task.speak : task.write} speaking={index === 2} onFinish={finish} />}
    </>;
  }
  return <Compose stage={id} starter={!!tutor.skills[id] && !tutor.skills[id]?.recalls}
    reply={stage.replies[index]} review={kind === 'recall' || !!tutor.skills[id]} aid={aid} rule={stage.rule}
    finish={typed => { if (!typed && kind === 'recall') aid(); logActivity(kind === 'recall' ? 'review' : 'writing'); next(); }} />;
}
