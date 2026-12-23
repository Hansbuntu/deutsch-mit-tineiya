import { useState } from 'react';
import { SoundButton } from '../components/SoundButton';
import { frames, people, switches, unmark, verbRows, type VerbRow } from '../data/language';
import { useProgress } from '../lib/progress';
import { shuffle } from '../lib/text';
import { Compose } from './Patterns';

function Example({ de,en }: { de:string; en:string }) {
  return <div className="lab-sentence">
    <div><p lang="de">{de.split('*').map((part,i) => i%2 ? <mark key={i}>{part}</mark> : part)}</p>
      <span>{en}</span></div>
    <SoundButton text={unmark(de)} label={unmark(de)} />
  </div>;
}

export function SentenceLab() {
  const [situation, setSituation] = useState(0);
  const [change, setChange] = useState(0);
  const [task,setTask] = useState<number>();
  const [solved,setSolved] = useState(false);
  const { logActivity } = useProgress();
  const frame = frames[task ?? situation];
  const [de,en,tip] = frame.changes[change];
  const [title,rule] = switches[change];
  const practice = () => {
    setSolved(false);
    setTask(((task ?? situation) + 1) % frames.length);
  };
  return <section className="surface grammar-panel lab-tools">
    {task === undefined ? <>
      <h2 className="section-title">Change a sentence</h2>
      <div className="lab-fields">
        <label>Situation<select className="field-input" value={situation} onChange={e => setSituation(Number(e.target.value))}>
          {frames.map((f,i) => <option key={i} value={i}>{f.title}</option>)}
        </select></label>
        <label>Change<select className="field-input" value={change} onChange={e => setChange(Number(e.target.value))}>
          {switches.map(([label],i) => <option key={i} value={i}>{label}</option>)}
        </select></label>
      </div>
      <Example de={frame.base[0]} en={frame.base[1]} />
      <div aria-live="polite">
        <Example de={de} en={en} />
        <p className="grammar-rule">{rule} {tip}</p>
      </div>
      <button className="btn btn-primary grammar-start" onClick={practice}>Try this change</button>
    </> : <>
      <p className="eyebrow no-rule">{title} · {frame.title}</p>
      {solved ? <>
        <h2 className="section-title">Correct!</h2>
        <Example de={de} en={en} />
        <p className="grammar-rule">{rule} {tip}</p>
      </> : <Compose key={task} stage={(['present','order','negative','order','modal','perfect','clauses'] as const)[change]}
        reply={['Change this sentence · ' + frame.base[0],en,unmark(de)]}
        rule={rule} review={false} aid={() => {}} finish={() => {
          logActivity('writing');
          setSolved(true);
        }} />}
      <div className="a2-actions">
        {solved && <button className="btn btn-primary" onClick={practice}>Another sentence</button>}
        <button className="btn btn-ghost" onClick={() => setTask(undefined)}>Back to examples</button>
      </div>
    </>}
  </section>;
}

const spokenForm = (row:VerbRow,i:number) => ['ich','du','er','wir','ihr','sie'][i] + ' ' + row.forms[i];

export function VerbLab() {
  const [index,setIndex] = useState(0);
  const [testing,setTesting] = useState(false);
  const row = verbRows[index];
  return <section className="surface grammar-panel lab-tools">
    <h2 className="section-title">Present tense</h2>
    <div className="lab-fields">
      <label>Verb<select className="field-input" value={index} onChange={e => {
        setIndex(Number(e.target.value));
        setTesting(false);
      }}>
        {verbRows.map((v,i) => <option key={v.verb} value={i}>{v.verb} · {v.meaning}</option>)}
      </select></label>
    </div>
    {testing ? <VerbRound row={row} back={() => setTesting(false)} /> : <>
      <p className="grammar-rule">{row.tip}</p>
      <div className="lab-forms">{people.map((person,i) => <div key={i} lang="de">
        <span>{person}</span><strong>{row.forms[i]}</strong>
        <SoundButton text={spokenForm(row,i)} label={spokenForm(row,i)} />
      </div>)}</div>
      <button onClick={() => setTesting(true)} className="btn btn-primary grammar-start">Practise all six forms</button>
    </>}
  </section>;
}

function VerbRound({row,back}:{row:VerbRow; back:()=>void}) {
  const [order] = useState(() => shuffle(people.map((_,i) => i)));
  const [options] = useState(() => shuffle([...new Set(row.forms)]));
  const [index,setIndex] = useState(0);
  const [picked,setPicked] = useState('');
  const [score,setScore] = useState(0);
  const { noteMiss,logActivity } = useProgress();
  const i = order[index];
  const answer = row.forms[i];
  const correct = picked === answer;
  return <>
    {index === order.length ? <h2 role="status">{score} of 6 correct on the first try</h2> : <>
      <p className="eyebrow no-rule">Form {index+1} of 6</p>
      <h2 lang="de">{people[i]} {correct ? answer : '…'}</h2>
      <div className="grammar-phrases" lang="de">
        {options.map(o => <button key={o} className="grammar-choice" aria-pressed={picked === o} disabled={correct} onClick={() => {
          if (!picked) {
            logActivity('reading');
            if (o === answer) setScore(score + 1);
            else noteMiss({ group:'Verb forms', stage:answer.includes(' ') ? 'split' : 'present', prompt:row.verb + ' · ' + people[i] + ' …', given:o, answer, why:row.tip });
          }
          setPicked(o);
        }}>{o}</button>)}
      </div>
      {picked && <div className="lab-sentence" role="status">
        <div><strong>{correct ? 'Correct!' : 'Try again.'}</strong> {row.tip}</div>
        {correct && <SoundButton text={spokenForm(row,i)} label="the form" />}
      </div>}
    </>}
    <div className="a2-actions">
      {correct && <button className="btn btn-primary" onClick={() => {
        setPicked('');
        setIndex(index+1);
      }}>{index === order.length-1 ? 'Finish' : 'Next form'}</button>}
      <button className="btn btn-ghost" onClick={back}>Back to forms</button>
    </div>
  </>;
}
