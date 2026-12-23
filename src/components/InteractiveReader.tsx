import { useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { allCards, cardsForTopic } from '../data/cards';
import { lookup, sentences, tokenPattern } from '../data/reader';
import { Icon } from './Icon';
import { SoundButton } from './SoundButton';
import './InteractiveReader.css';

interface Selection { word: string; sentence: string }

export function InteractiveReader({ paragraphs, topicId }: { paragraphs: string[]; topicId?: string }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [selection, setSelection] = useState<Selection>();
  const [plain, setPlain] = useState(false);
  const topicCards = topicId ? cardsForTopic(topicId) : [];
  const entry = selection && lookup(selection.word, selection.sentence, [...topicCards, ...allCards]);
  const translation = topicCards.find(c => c.type === 'sentence' && c.de === selection?.sentence);
  const select = (word: string, sentence: string) => {
    setSelection({ word, sentence: sentence.trim() });
    dialog.current?.showModal();
  };
  return <>
    <div className="reader-tools">
      <span>{plain ? 'Read without word help.' : 'Tap a word to explore it.'}</span>
      <button className="btn" type="button" onClick={() => setPlain(!plain)}>{plain ? 'Enable word help' : 'Plain text'}</button>
    </div>
    <div className="surface reader-body corner-mark rise-2" lang="de">
      {paragraphs.map((p,i) => <p key={i} className="reader-p">
        {plain ? p : sentences(p).map((sentence,j) => <span key={j}>{sentence.split(tokenPattern).map((piece,k) =>
          k % 2 === 1 ? <button key={k} className="reader-word" type="button" aria-haspopup="dialog"
            onClick={() => select(piece,sentence)}>{piece}</button> : piece)}</span>)}
      </p>)}
    </div>
    <dialog className="word-sheet" ref={dialog} aria-labelledby="reading-head"
      onClick={e => { if (e.target === dialog.current) dialog.current.close(); }}>
      <div>
        <div className="reading-top">
          <span className="eyebrow no-rule">Word in context</span>
          <button className="icon-btn" type="button" aria-label="Close" onClick={() => dialog.current?.close()}><Icon name="x" /></button>
        </div>
        {selection && <>
          <div className="reading-top">
            <h2 lang="de" id="reading-head">{selection.word}</h2>
            <SoundButton text={selection.word} label={selection.word} />
          </div>
          {entry ? <>
            <p className="word-meaning">{entry[1]}</p>
            <p>Dictionary form · <strong lang="de">{entry[0]}</strong></p>
            <p>{entry[2]}</p>
          </> : <p>This word isn’t in your dictionary yet. Add it to your script’s vocabulary to see its meaning here.</p>}
          <div className="reading-top word-context">
            <p lang="de">{selection.sentence}</p>
            <SoundButton text={selection.sentence} label="the whole sentence" />
          </div>
          {translation?.type === 'sentence' && <p>{translation.en}</p>}
          {!entry && topicId && <Link className="btn btn-ghost" to={'/skript/' + topicId}>Edit vocabulary</Link>}
        </>}
      </div>
    </dialog>
  </>;
}
