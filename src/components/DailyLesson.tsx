import { useNavigate } from 'react-router-dom';
import { curriculum, type StageId } from '../data/course';
import { useProgress } from '../lib/progress';
import { lengths, levelOf, planLesson } from '../lib/tutor';
import { Icon } from './Icon';

const goals: Record<StageId, string> = {
  sounds: 'Introduce yourself and ask someone’s name.',
  time: 'Say when something happens and ask about the time.',
  basics: 'Describe who you are and what you have.',
  present: 'Change the verb to match the person doing the action.',
  order: 'Turn a statement into a question by moving the verb.',
  nouns: 'Use the right article and talk about more than one thing.',
  possession: 'Introduce a family member using mein or meine.',
  object: 'Order food and choose the right article for the item.',
  negative: 'Say what you don’t have or don’t do.',
  modal: 'Explain what you can do and what you have to do.',
  split: 'Describe your routine with a verb that splits in two.',
  transport: 'Explain how you travel using mit and the dative.',
  plans: 'Ask for something politely and make plans.',
  cases: 'Say who receives something and what they receive.',
  pronouns: 'Choose the right form of “me” or “you” in a sentence.',
  location: 'Describe where something is or where it goes.',
  perfect: 'Tell someone what you did yesterday.',
  past: 'Explain where you were and what you had to do.',
  reflexive: 'Talk about getting ready and meeting someone.',
  endings: 'Describe an item using the right adjective ending.',
  comparisons: 'Compare two options and say which you prefer.',
  clauses: 'Give a reason or condition with the verb at the end.',
  links: 'Connect two ideas with a result or a contrast.',
  infinitive: 'Explain what you plan or hope to do.',
  indirect: 'Ask for information politely in a longer question.',
  story: 'Tell someone what happened first and what came next.',
};

export function DailyLesson() {
  const { tutor, a1Progress, a2Progress, dateISO, updateTutor } = useProgress();
  const navigate = useNavigate();
  const active = tutor.plan && tutor.plan.cursor < tutor.plan.steps.length ? tutor.plan : undefined;
  const minutes = active?.minutes ?? tutor.minutes ?? 15;
  const plan = active ?? planLesson(tutor, a1Progress, a2Progress, dateISO, minutes);
  const id = active ? plan.steps[plan.cursor].id : plan.steps.find(s => s.kind === 'guide')!.id;
  const next = plan.steps[plan.cursor];
  const start = () => {
    if (!active) updateTutor(t => ({ ...t, plan }));
    navigate('/learn');
  };
  return <article className="daily-lesson">
    <div className="pick-head">
      <span className="pick-label"><Icon name="sparkles" />{levelOf(id).toUpperCase()} · {active ? 'In progress' : tutor.lastSession === dateISO ? 'Another lesson' : 'Today’s lesson'}</span>
      {active && <span className="pick-time">{active.cursor} of {active.steps.length} done</span>}
    </div>
    <h2 className="pick-title">{curriculum[id].title}</h2>
    <p className="pick-reason">{next.kind === 'warmup' ? 'Start with a correction. ' :
      next.kind === 'recall' ? 'Start with a quick review. ' : ''}{goals[id]}</p>
    {!active && <div className="daily-length" role="group" aria-label="Approximate lesson length">
      {lengths.map(n => <button type="button" key={n} aria-pressed={n === minutes}
        onClick={() => updateTutor(t => ({ ...t, minutes: n }))}>{n} min</button>)}
    </div>}
    <div className="pick-actions"><button type="button" className="btn btn-primary" onClick={start}>
      {active ? 'Resume lesson' : 'Start learning'} <Icon name="arrow-right" /></button></div>
  </article>;
}
