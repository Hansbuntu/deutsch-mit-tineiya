import { useState } from 'react';
import { hasGermanVoice, speakGerman } from '../lib/speech';
import { Icon } from './Icon';
import { SoundButton } from './SoundButton';

export function EssentialsAudio({ text, label, bundled }: { text: string; label: string; bundled: boolean }) {
  const [voiceUnavailable, setVoiceUnavailable] = useState(false);

  if (bundled) return <SoundButton text={text} label={label} />;

  const hear = async () => {
    const available = await hasGermanVoice();
    setVoiceUnavailable(!available);
    if (available) void speakGerman(text);
  };

  return (
    <>
      <button type="button" className="sound-btn" onClick={hear} aria-label={`Listen to ${label}`}>
        <Icon name="volume" />
      </button>
      {voiceUnavailable && <p className="a2-note essentials-voice-note" role="status">This example needs a German voice on your device. Try one of the recorded examples above.</p>}
    </>
  );
}
