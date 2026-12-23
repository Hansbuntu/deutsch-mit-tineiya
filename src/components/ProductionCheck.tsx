import { useState } from 'react';
import { PracticeMic, PracticeResponse } from './PracticeResponse';
import { productionTask, type Production } from '../data/production';
import { checkReply } from '../lib/patternAnswer';
import { checkSet, type SkillCheckLevel, type SkillCheckRun, type SampleResult } from '../data/skillCheck';

export function ProductionCheck({level, step, run, onFinish}: {
  level: SkillCheckLevel; step: Production; run?: SkillCheckRun;
  onFinish: (goals:boolean[], sample:SampleResult) => void;
}) {
  const [sample, setSample] = useState<SampleResult>();
  const [answer, setAnswer] = useState('');
  const speaking = step === 'speak';
  const {reply} = productionTask(level,run?.version,step);
  if (sample) return <PracticeResponse task={checkSet(level,run)[step]} speaking={speaking}
    onComplete={(goals,revised) => onFinish(goals,{...sample,revised})}
    action={speaking ? 'See my results' : 'Save self-check and continue'} />;
  return <>
    <h2>{speaking ? 'Say it without hints' : 'Write it without hints'}</h2>
    <p className="a2-context">{reply[0]}</p>
    <p className="a2-message">{reply[1]}</p>
    {speaking ? <>
      <p className="a2-note">Check the transcript before saving. Only the words are checked. You can also practise aloud without a mic.</p>
      {answer && <p className="a2-feedback" lang="de">{answer}</p>}
    </> : <div className="a2-input">
      <label htmlFor="short-response">Your German sentence</label>
      <textarea className="field-input" id="short-response" lang="de" autoComplete="off" spellCheck={false}
        autoCorrect="off" maxLength={250} rows={2} value={answer} onChange={e=>setAnswer(e.target.value)} />
    </div>}
    <div className="a2-actions">
      {speaking && <PracticeMic onTranscript={setAnswer} />}
      {(!speaking || answer) && <button type="button" className="btn btn-primary" disabled={!answer.trim()}
        onClick={() => setSample({mode:speaking ? 'mic' : 'typed', matched:checkReply(reply,answer).correct})}>Save phrase</button>}
      {speaking && <button className="btn btn-ghost" type="button"
        onClick={() => setSample({mode:'self',matched:false})}>I practised aloud without a transcript</button>}
    </div>
  </>;
}
