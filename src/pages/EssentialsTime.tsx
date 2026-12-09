import { useState } from 'react';
import { EssentialsAudio } from '../components/EssentialsAudio';
import { Icon } from '../components/Icon';
import { SoundButton } from '../components/SoundButton';
import { readClockTime, timeAudioTexts, timeExamples, timePhrases, timePractice, type ClockReading } from '../data/clockTimes';

export function EssentialsTime() {
  return (
    <>
      <section className="surface a2-task essentials-panel">
        <h2>How to tell the time</h2>
        <div className="essentials-note">
          <p><strong>For schedules</strong> · Say the hour on the 24-hour clock, then <span lang="de">Uhr</span>, then the minutes. <b>19:30</b> is <span lang="de">neunzehn Uhr dreißig</span>.</p>
          <p><strong>In conversation</strong> · <span lang="de">Nach</span> means <b>past</b> and <span lang="de">vor</span> means <b>to</b>. <span lang="de">Viertel</span> is a quarter of an hour.</p>
          <p><strong lang="de">Halb acht</strong> means <b>7:30</b> or <b>19:30</b>. <span lang="de">Halb</span> points to the <b>next</b> hour. Add <span lang="de">morgens</span> or <span lang="de">abends</span> if the time of day needs to be clear.</p>
        </div>
        <ul className="essentials-time-examples">
          {timeExamples.map((value) => (
            <li key={value}>
              <time dateTime={value}>{value}</time>
              <TimeForms value={value} />
            </li>
          ))}
        </ul>
      </section>
      <div className="essentials-pair-layout">
        <TimeBuilder />
        <TimePractice />
      </div>
      <section className="surface a2-task essentials-panel">
        <h2>Ask and answer</h2>
        <p className="a2-context">Use <strong lang="de">Es ist …</strong> to say what time it is. Use <strong lang="de">um</strong> to say when something happens.</p>
        <ul className="essentials-words">
          {timePhrases.map(([german, english]) => (
            <li key={german}>
              <div><strong lang="de">{german}</strong><span>{english}</span></div>
              <SoundButton text={german} label={german} />
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}

function TimeForms({ value }: { value: string }) {
  const reading = readClockTime(value);
  if (!reading) return null;
  const forms = [
    ['24-hour clock', reading.schedule],
    ['Everyday speech', reading.everyday],
  ];
  return (
    <div className="essentials-time-forms">
      {forms.map(([label, text]) => (
        <div key={label}>
          <p className="essentials-time-label">{label}</p>
          <p className="essentials-time-text" lang="de">{text}</p>
          <EssentialsAudio key={text} text={text} label={`${value} in ${label}`} bundled={timeAudioTexts.has(text)} />
        </div>
      ))}
    </div>
  );
}

function TimeBuilder() {
  const [value, setValue] = useState('07:30');
  return (
    <section className="surface a2-task essentials-panel">
      <h2>Say any time</h2>
      <div className="a2-input">
        <label htmlFor="essentials-time">Choose a time</label>
        <input id="essentials-time" className="field-input essentials-time-input" type="time"
          value={value} onChange={(event) => setValue(event.target.value)} />
      </div>
      <div aria-live="polite">
        {readClockTime(value) ? <TimeForms value={value} /> : <p className="a2-context">Pick a time to see both ways to say it.</p>}
      </div>
    </section>
  );
}

function ClockDial({ hour, minute }: Pick<ClockReading, 'hour' | 'minute'>) {
  const angles = [(hour % 12) * 30 + minute / 2, minute * 6];
  return (
    <div className="essentials-clock" aria-hidden="true">
      <span>12</span><span>3</span><span>6</span><span>9</span>
      <i className="essentials-clock-hour" style={{ rotate: `${angles[0]}deg` }} />
      <i className="essentials-clock-minute" style={{ rotate: `${angles[1]}deg` }} />
    </div>
  );
}

function TimePractice() {
  const [index, setIndex] = useState(0);
  const [revealed, setRevealed] = useState(false);
  const value = timePractice[index];
  const time = readClockTime(value);
  if (!time) return null;

  return (
    <section className="surface a2-task essentials-panel">
      <h2>Try a time</h2>
      <p className="a2-context">Say the time aloud in everyday German, then check both forms.</p>
      <div className="essentials-clock-cue">
        <ClockDial hour={time.hour} minute={time.minute} />
        <time dateTime={value}>{value}</time>
      </div>
      {revealed && <TimeForms value={value} />}
      <div className="a2-actions">
        {revealed ? (
          <button type="button" className="btn btn-primary" onClick={() => {
            setIndex((index + 1) % timePractice.length);
            setRevealed(false);
          }}>Next time <Icon name="arrow-right" /></button>
        ) : (
          <button type="button" className="btn btn-primary" onClick={() => setRevealed(true)}>Reveal the time</button>
        )}
      </div>
    </section>
  );
}
