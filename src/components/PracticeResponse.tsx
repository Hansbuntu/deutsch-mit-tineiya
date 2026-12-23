import { useEffect, useRef, useState } from 'react';
import type { ResponseTask } from '../data/extendedPractice';
import { speechRecognitionSupported, startListening, type ListenSession } from '../lib/voice';
import { Icon } from './Icon';
import { SoundButton } from './SoundButton';

export function PracticeMic({ onTranscript }: { onTranscript: (text: string) => void }) {
  const session = useRef<ListenSession | null>(null);
  const [mic, setMic] = useState<'idle' | 'listening' | 'checking'>('idle');
  const [notice, setNotice] = useState('');

  useEffect(() => () => {
    const active = session.current;
    session.current = null;
    active?.cancel();
  }, []);

  if (!speechRecognitionSupported()) return null;

  const record = async () => {
    if (session.current) {
      setMic('checking');
      session.current.done();
      return;
    }
    setNotice('');
    onTranscript('');
    const active = startListening();
    session.current = active;
    setMic('listening');
    const result = await active.result;
    if (session.current !== active) return;
    session.current = null;
    setMic('idle');
    if (result.status === 'result') onTranscript(result.transcript);
    else setNotice('The mic didn’t catch your answer. You can speak again or compare your answer yourself.');
  };

  return (
    <>
      <button type="button" className="btn btn-ghost" onClick={record} disabled={mic === 'checking'}>
        <Icon name="mic" /> {mic === 'listening' ? 'Done speaking' : mic === 'checking' ? 'Transcribing…' : 'Use mic'}
      </button>
      {notice && <p className="a2-note" role="status">{notice}</p>}
    </>
  );
}

export function PracticeResponse({ task, speaking = false, onComplete, action = 'Save self-check' }: {
  task: ResponseTask; speaking?: boolean; onComplete: (goals: boolean[], revised: boolean) => void; action?: string;
}) {
  const [response, setResponse] = useState('');
  const [comparing, setComparing] = useState(false);
  const [revised, setRevised] = useState(false);
  const [goals, setGoals] = useState(() => task.goals.map(() => false));
  const modelHeading = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    if (comparing) modelHeading.current?.focus();
  }, [comparing]);

  return (
    <>
      <h2>{task.title}</h2>
      <p className="a2-context">{task.prompt}</p>
      {!comparing && (speaking ? (
        <p className="a2-context">Say your response aloud. Use the mic if you want to see a transcript.</p>
      ) : (
        <div className="a2-input">
          <label htmlFor="practice-message">Your message in German</label>
          <textarea id="practice-message" className="field-input" lang="de" value={response}
            rows={4} maxLength={1200} onChange={(event) => setResponse(event.target.value)} />
        </div>
      ))}
      {response && (comparing || speaking) && (
        <div className="a2-response">
          <strong>{speaking ? 'What the mic heard' : 'Your message'}</strong>
          <p className="a2-message practice-response-text" lang="de">{response}</p>
        </div>
      )}
      {comparing ? (
        <>
          <h3 className="a2-context" ref={modelHeading} tabIndex={-1}>Example response</h3>
          <div className="a2-message a1-practice-audio-line"><span lang="de">{task.model}</span><SoundButton text={task.model} label="the example response" /></div>
          <p className="a2-context">{task.tip}</p>
          <fieldset className="a2-checklist">
            <legend>Which points did you cover?</legend>
            {task.goals.map((goal, index) => (
              <label key={goal}>
                <input type="checkbox" checked={goals[index]} onChange={(event) => {
                  const checked = event.currentTarget.checked;
                  setGoals(previous => previous.map((value, i) => i === index ? checked : value));
                }} /> {goal}
              </label>
            ))}
          </fieldset>
          <div className="a2-actions">
            <button type="button" className="btn btn-primary" onClick={() => onComplete(goals,revised)}>{action}</button>
            <button type="button" className="btn btn-ghost" onClick={() => {
              setRevised(true); setGoals(task.goals.map(() => false)); setComparing(false);
            }}>{speaking ? 'Try speaking again' : 'Edit my message'}</button>
          </div>
        </>
      ) : (
        <div className="a2-actions">
          <button type="button" className="btn btn-primary" disabled={!speaking && !response.trim()} onClick={() => setComparing(true)}>Compare with an example</button>
          {speaking && <PracticeMic onTranscript={setResponse} />}
        </div>
      )}
    </>
  );
}
