import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { LessonAudio } from '../components/LessonAudio';
import { SoundButton } from '../components/SoundButton';
import { curriculum, plain, type Level, type StageId } from '../data/course';
import { situations } from '../data/transfer';
import { skillCheckLabels, type SkillCheckStep } from '../data/skillCheck';
import { patterns } from '../data/patterns';
import { useProgress } from '../lib/progress';
import { shuffle } from '../lib/text';
import { weeklyTask, type Weekly } from '../lib/tutor';
import { Choice, Compose } from './Patterns';

function Meaning({message,question,correct,others,clue,mode,id,done,aid}: {
  message:string; question:string; correct:string; others:string[]; clue:string;
  mode:'listen'|'read'|'vocabulary'; id:StageId; done:(success:boolean)=>void; aid:()=>void;
}) {
  const {logActivity,noteMiss} = useProgress();
  const [options] = useState(() => shuffle([...new Set([correct,...others])]));
  const [played,setPlayed] = useState(false);
  const [choice,setChoice] = useState('');
  const [help,setHelp] = useState(false);
  const listening = mode === 'listen';
  const right = choice === correct;
  return <>
    <h2>{question}</h2>
    {listening && <LessonAudio german={message} canShowTranscript={false} onPlayed={()=>setPlayed(true)} />}
    {listening && !played && !help && <button className="btn btn-ghost" type="button"
      onClick={()=>{setHelp(true);aid();}}>Read instead</button>}
    {(!listening || help || right) && <p className="a2-message" lang="de">{message}</p>}
    <div className="a2-choices">{options.map(option =>
      <button type="button" key={option} className={'option' + (choice===option ? right ? ' correct' : ' incorrect' : '')}
        disabled={right || (listening && !played && !help)} onClick={()=>{
          setChoice(option);
          if (!choice) {
            logActivity(listening && !help ? 'listening' : 'reading');
            if (option!==correct) noteMiss({group:skillCheckLabels[mode],stage:id,
              prompt:listening ? question : message + ' · ' + question, audio:listening ? message : undefined,
              given:option,answer:correct,why:clue});
          }
          if (option !== correct) { setHelp(true); aid(); }
        }}>{option}</button>)}</div>
    {choice && <p role="status" className="a2-feedback">{right ? 'Correct. ' : 'Try again. '}{clue}</p>}
    {right && <div className="a2-actions"><button className="btn btn-primary" onClick={()=>done(!help)}>Continue</button></div>}
  </>;
}

// Reuse one normal lesson step to practise the skill that needs attention.
export function FocusPractice({id,focus,index,next,aid}: {
  id:StageId; focus:SkillCheckStep; index:number; next:()=>void; aid:()=>void;
}) {
  const { logActivity } = useProgress();
  const topic = curriculum[id];
  const pattern = patterns[topic.lesson];
  const [,de,en] = topic.forms[index];
  if (focus === 'grammar') return <Choice pattern={pattern} stage={id} aid={aid} next={next} />;
  if (focus === 'vocabulary') {
    const [word, meaning, usage] = pattern.terms[index];
    return <Meaning id={id} mode="vocabulary" message={word} question="What does this mean?"
      correct={meaning} others={pattern.terms.map(term => term[1])} clue={usage} done={next} aid={aid} />;
  }
  if (focus === 'listen' || focus === 'read') return <Meaning id={id} mode={focus}
    message={plain(de)} question="What does it mean?" correct={en} others={topic.forms.map(f=>f[2])}
    clue={topic.rule} done={next} aid={aid}/>;
  const instruction = focus === 'speak' ? 'Say it aloud. Use the mic or type what you said.' : topic.forms[index][0];
  return <Compose reply={[instruction,en,plain(de)]} review speaking={focus==='speak'} stage={id}
    title={focus==='speak' ? 'Say it in German' : 'Write it in German'} rule={topic.rule} aid={aid} finish={(_,__,spoken)=>{
      logActivity(spoken ? 'speaking' : 'writing');
      next();
    }} />;
}

export function WeeklyChallenge({level}: {level: Level}) {
  const { tutor, dateISO, updateTutor, logActivity } = useProgress();
  const task = weeklyTask(tutor,level,dateISO);
  const {week,id,mode} = task;
  const situation = situations[id];
  const saved = tutor.weekly?.[level];
  useEffect(()=>{
    if (saved?.week !== week) updateTutor(t=>({...t,weekly:{...t.weekly,[level]:weeklyTask(t,level,dateISO)}}));
  },[level,dateISO,updateTutor,week,saved]);
  const save = (patch:Partial<Weekly>) => updateTutor(t=>({
    ...t,weekly:{...t.weekly,[level]:{...weeklyTask(t,level,dateISO),...patch}},
  }));
  if (task.independent !== undefined) return <>
    <h2>Weekly challenge complete</h2>
    <p className="a2-context">{task.understood ? 'You understood the message on your first try.' : 'You worked through the message with help.'}
      {' '}{task.independent ? 'You built the reply independently.' : 'You practised the reply with help.'}</p>
    <div className="a2-message a1-practice-audio-line"><span lang="de">{situation.reply[2]}</span>
      <SoundButton text={situation.reply[2]} label="the reply" /></div>
    <p className="a2-note">A different situation opens on Monday.</p>
    <div className="a2-actions">
      <Link className="btn btn-primary" to="/wiederholen">Finish</Link>
      <Link className="btn btn-ghost" to={'/learn/' + id}>Practise this rule</Link>
    </div>
  </>;
  if (task.understood === undefined) return <>
    <p className="a2-step-label">1 of 2 · {mode === 'read' ? 'Read the message' : 'Listen to the message'}</p>
    <Meaning {...situation} id={id} mode={mode} aid={()=>save({helped:true})}
      done={success=>save({understood:success && !task.helped,helped:false})} />
  </>;
  return <>
    <p className="a2-step-label">2 of 2 · Reply in German</p>
    <p className="a2-message" lang="de">{situation.message}</p>
    <Compose title="Your reply" reply={situation.reply} review stage={id} speaking
      rule={id === 'cases' ? 'The caretaker receives the letter, so use dem Hausmeister. The letter itself is the direct object, den Brief.'
        : id === 'sounds' ? 'Begin with Ich heiße and add your name.' : curriculum[id].rule} aid={()=>save({helped:true})}
      finish={(typed,_,spoken)=>{
        logActivity(spoken ? 'speaking' : 'writing');
        save({independent:typed && !task.helped});
      }} />
  </>;
}
