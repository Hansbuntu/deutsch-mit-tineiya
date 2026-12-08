import { useEffect, useRef } from 'react';
import { Icon } from './Icon';
import { SoundButton } from './SoundButton';
import type { CefrLevel } from '../data/types';
import type { PracticeDirection, Sentence } from '../lib/practice';
import { shouldIgnoreShortcut } from '../lib/keys';

export function SentenceFlipCard({
  sentence,
  topicLabel,
  level,
  direction,
  revealed,
  onReveal,
}: {
  sentence: Sentence;
  topicLabel: string;
  level: CefrLevel;
  direction: PracticeDirection;
  revealed: boolean;
  onReveal: () => void;
}) {
  const revealedAnswer = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (revealed) revealedAnswer.current?.focus({ preventScroll: true });
  }, [revealed]);

  useEffect(() => {
    if (revealed) return;
    const onKey = (event: KeyboardEvent) => {
      if (shouldIgnoreShortcut(event)) return;
      if (event.key === ' ' || event.key === 'Enter') {
        event.preventDefault();
        onReveal();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onReveal, revealed]);

  const headline = direction === 'en-to-de' ? sentence.en : sentence.de;
  const sub = direction === 'en-to-de' ? sentence.de : sentence.en;
  // Only ever offer audio for the German text, and only once it's actually
  // on screen — never let the sound button give away an unrevealed answer.
  const headlineIsGerman = direction === 'de-to-en';

  return (
    <article className="surface gen-card rise">
      <div className="gen-tags">
        <span className="tag tag-mono tag-gold">{level}</span>
        <span className="tag">{topicLabel}</span>
        <span className="gen-task" style={{ marginLeft: 'auto' }}>
          {headlineIsGerman ? 'What does it mean?' : 'How do you say it in German?'}
        </span>
      </div>

      <div className="gen-prompt-row">
        <p className="gen-prompt" lang={headlineIsGerman ? 'de' : 'en'}>
          {headline}
        </p>
        {headlineIsGerman && <SoundButton text={sentence.de} label={sentence.de} />}
      </div>

      {revealed ? (
        <div className="answer" ref={revealedAnswer} tabIndex={-1}>
          <div className="answer-text">
            <span className="answer-label">{headlineIsGerman ? 'English' : 'German'}</span>
            <p lang={headlineIsGerman ? 'en' : 'de'}>{sub}</p>
          </div>
          {!headlineIsGerman && <SoundButton text={sentence.de} label={sentence.de} />}
        </div>
      ) : (
        <button type="button" className="btn btn-primary gen-reveal" onClick={onReveal}>
          <Icon name="eye" />
          Reveal answer
          <span className="kbd kbd-hint">Space</span>
        </button>
      )}
    </article>
  );
}
