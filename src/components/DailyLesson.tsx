import { useNavigate } from 'react-router-dom';
import { curriculum } from '../data/course';
import { useProgress } from '../lib/progress';
import { lengths, levelOf, nextMistake, planLesson } from '../lib/tutor';
import { Icon } from './Icon';

export function DailyLesson() {
  const { tutor, a1Progress, a2Progress, dateISO, updateTutor } = useProgress();
  const navigate = useNavigate();
  const active = tutor.plan && tutor.plan.cursor < tutor.plan.steps.length ? tutor.plan : undefined;
  const minutes = active?.minutes ?? tutor.minutes ?? 15;
  const plan = active ?? planLesson(tutor, a1Progress, a2Progress, dateISO, minutes);
  const id = active ? plan.steps[plan.cursor].id : plan.steps.find(s => s.kind === 'guide')!.id;
  const mistake = nextMistake(tutor, dateISO);
  const start = () => {
    if (!active) updateTutor(t => ({ ...t, plan }));
    navigate('/learn');
  };
  return <article className="pick-card daily-lesson">
    <div className="pick-head">
      <span className="pick-label"><Icon name="sparkles" />{levelOf(id).toUpperCase()} · {active ? 'In progress' : tutor.lastSession === dateISO ? 'Another lesson' : 'Today’s lesson'}</span>
      {active && <span className="pick-time">{active.cursor} of {active.steps.length} done</span>}
    </div>
    <h2 className="pick-title">{curriculum[id].title}</h2>
    {!active && <div className="daily-length" role="group" aria-label="Approximate lesson length">
      {lengths.map(n => <button type="button" key={n} aria-pressed={n === minutes}
        onClick={() => updateTutor(t => ({ ...t, minutes: n }))}>{n} min</button>)}
    </div>}
    <p className="pick-reason">{active ? 'Your place is saved. Pick up at the next exercise.' :
      (mistake ? 'Start with a correction. ' : plan.steps[0].kind === 'recall' ? 'Recall an earlier rule. ' : '') +
      (minutes === 5 ? 'Try a rule, a word and a short reply.' : minutes === 15 ? 'Learn a pattern, practise useful words and try a conversation.' :
        'Work through two topics with vocabulary, conversation and independent replies.')}</p>
    <div className="pick-actions"><button type="button" className="btn btn-primary" onClick={start}>
      {active ? 'Resume lesson' : 'Start learning'} <Icon name="arrow-right" /></button></div>
  </article>;
}
