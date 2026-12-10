import { useEffect, useRef, useState, type RefObject } from 'react';
import { audioKeyForText } from '../lib/text';
import { Icon } from './Icon';

export function LessonAudio({
  german, onPlayed, reply = false, paused = false, audioRef, canShowTranscript = true,
}: { german: string; onPlayed?: () => void; reply?: boolean; paused?: boolean; audioRef?: RefObject<HTMLAudioElement | null>; canShowTranscript?: boolean }) {
  const localAudio = useRef<HTMLAudioElement>(null);
  const audio = audioRef ?? localAudio;
  const [playing, setPlaying] = useState(false);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    const clip = audio.current;
    return () => clip?.pause();
  }, [audio]);

  useEffect(() => {
    if (paused) audio.current?.pause();
  }, [audio, paused]);

  const play = (rate: number) => {
    const clip = audio.current;
    if (!clip) return;
    clip.currentTime = 0;
    clip.playbackRate = rate;
    setFailed(false);
    void clip.play().catch((error: unknown) => {
      if (!(error instanceof DOMException && error.name === 'AbortError')) setFailed(true);
    });
  };

  return (
    <>
      <audio
        ref={audio}
        preload="none"
        src={`${import.meta.env.BASE_URL}audio/${audioKeyForText(german)}.mp3`}
        onPlaying={() => {
          setPlaying(true);
          onPlayed?.();
        }}
        onPause={() => setPlaying(false)}
        onEnded={() => setPlaying(false)}
      />
      <div className="a2-actions a2-audio">
        <button type="button" className={reply ? 'btn btn-ghost' : 'btn btn-primary'} disabled={paused}
          onClick={() => playing ? audio.current?.pause() : play(1)}>
          <Icon name="volume" /> {playing ? (reply ? 'Pause reply' : 'Pause message') : (reply ? 'Play reply' : 'Play message')}
        </button>
        {!reply && <button type="button" className="btn btn-ghost" disabled={paused} onClick={() => play(0.8)}>Play slowly</button>}
      </div>
      {failed && <p className="a2-note" role="status">{reply ? 'Audio couldn’t play. You can read the reply above.' : canShowTranscript ? 'Audio couldn’t play. Try again or show the transcript to finish this step.' : 'Audio couldn’t play. Try playing it again.'}</p>}
    </>
  );
}
