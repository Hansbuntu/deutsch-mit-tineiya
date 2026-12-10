import { useState } from 'react';
import { PracticeMic } from '../components/PracticeResponse';
import { SoundButton } from '../components/SoundButton';
import { retellScenes } from '../data/extendedPractice';
import { useProgress } from '../lib/progress';

export function RetellPractice() {
  const [scene, setScene] = useState(0);
  const [step, setStep] = useState(0);
  return (
    <section className="surface a2-task">
      <div className="a2-input">
        <label htmlFor="retell-scene">Story</label>
        <select className="field-input" id="retell-scene" value={scene} onChange={(event) => {
          setScene(Number(event.currentTarget.value)); setStep(0);
        }}>
          {retellScenes.map(({ title }, index) => <option key={title} value={index}>{title}</option>)}
        </select>
      </div>
      <RetellStep key={`${scene}-${step}`} scene={retellScenes[scene]} step={step}
        next={() => setStep(step === 3 ? 0 : step + 1)} />
    </section>
  );
}

function RetellStep({ scene, step, next }: { scene: typeof retellScenes[number]; step: number; next: () => void }) {
  const [revealed, setRevealed] = useState(false);
  const [transcript, setTranscript] = useState('');
  const { logActivity } = useProgress();

  if (step === 3) return <>
    <h2 className="a2-context">Story complete</h2>
    <p className="a2-context">You went from prompts to telling three events from your own day.</p>
    <div className="a2-actions"><button type="button" className="btn btn-primary" onClick={next}>Practise again</button></div>
  </>;

  return (
    <>
      <p className="a2-step-label a2-context">Step {step + 1} of 3</p>
      <h2>{step === 0 ? 'Retell with prompts' : step === 1 ? 'Retell with fewer prompts' : 'Tell your own story'}</h2>
      <p className="a2-context">{step === 2
        ? 'Think of three things you did yesterday. Link them with Gestern, Dann, or Danach and say them aloud.'
        : 'Tell the story in three sentences using the Perfekt.'}</p>
      {step === 0 && <ol className="retell-prompts">{scene.cues.map((cue) => <li key={cue}>{cue}</li>)}</ol>}
      {step === 1 && <p className="a2-message" lang="de">Gestern … Dann … Danach …</p>}
      {transcript && <p className="a2-message practice-response-text" lang="de">{transcript}</p>}
      {revealed && (
        <ol className="retell-prompts retell-model">
          {scene.model.map((line) => <li key={line}><span lang="de">{line}</span><SoundButton text={line} label={line} /></li>)}
        </ol>
      )}
      <p className="a2-note a2-context">Check your helper verb and put the past participle at the end. For example, <span lang="de">bin gefahren</span> or <span lang="de">habe gekocht</span>.</p>
      <div className="a2-actions">
        <button type="button" className="btn btn-primary" onClick={() => { logActivity('speaking'); next(); }}>
          {step === 0 ? 'Use fewer prompts' : step === 1 ? 'Tell my own story' : 'Finish retell'}
        </button>
        {!revealed && <button type="button" className="btn btn-ghost" onClick={() => setRevealed(true)}>Show model story</button>}
        <PracticeMic onTranscript={setTranscript} />
      </div>
    </>
  );
}
