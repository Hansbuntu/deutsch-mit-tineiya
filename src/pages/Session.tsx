import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Icon } from '../components/Icon';
import { Flashcard, type FlashcardHide } from '../components/Flashcard';
import { TenseSwitch, VerbExample } from '../components/VerbForms';
import { pastByVerb, pastTip, type Tense } from '../data/verbPast';
import { DrillPanel } from '../components/DrillPanel';
import { topics, topicById, TOPIC_GROUP_LABELS } from '../data/topics';
import { cardsForTopic } from '../data/cards';
import { passageForTopic } from '../data/passages';
import { useProgress } from '../lib/progress';
import { practisedOn } from '../lib/cardProgress';
import { generateDrillForCard } from '../lib/drills';
import { shuffle } from '../lib/text';
import { shouldIgnoreShortcut } from '../lib/keys';
import { setLastTopicId } from '../lib/lastTopic';
import { hasSpeaking } from '../lib/speaking';
import { isBuiltInScript } from '../data/userScripts';
import type { VerbCard, DrillKind } from '../data/types';

/** What the card keeps back while each kind of drill is unanswered — whatever would give the answer away. */
const HIDE_FOR_DRILL: Record<DrillKind, FlashcardHide> = {
  meaning: 'meaning',
  article: 'article',
  conjugation: 'example',
  'separable-position': 'example',
  'word-order': 'sentence',
  auxiliary: 'sentence',
  participle: 'sentence',
  'missing-word': 'sentence',
};

export function Session() {
  const { topicId = '' } = useParams();
  const topic = topicById(topicId);
  const { markSeen, markPractice, markAnswer, notebookPagesDigitized, recordFor, topicProgress, logActivity, noteMiss } = useProgress();

  // Unseen, then seen without an attempt, then already practised.
  const deckFor = (id: string, exclude?: Set<string>) => {
    const deck = shuffle(cardsForTopic(id).filter(c => !exclude?.has(c.id)));
    const priority = (id: string) => {
      const record = recordFor(id);
      return !record ? 0 : practisedOn(record) ? 2 : 1;
    };
    deck.sort((a, b) => priority(a.id) - priority(b.id));
    return topicById(id)?.group === 'flashcards' ? deck.slice(0, 5) : deck;
  };

  const [cards, setCards] = useState(() => deckFor(topicId));
  const [index, setIndex] = useState(0);
  const [tense,setTense] = useState<Tense>('present');
  const deckTopic = useRef(topicId);

  useEffect(() => {
    if (topicById(topicId)) setLastTopicId(topicId);
    // Only re-deal when switching topics — re-dealing on first render would mark an unseen card as seen.
    if (deckTopic.current === topicId) return;
    deckTopic.current = topicId;
    setTense('present');
    setCards(deckFor(topicId));
    setIndex(0);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [topicId]);

  const currentCard = cards[index];
  // Whether the drill for the current card has been answered (its answer stays hidden on the card until then).
  const [answered, setAnswered] = useState(false);
  const quickRound = topic?.group === 'flashcards';
  const [revealed, setRevealed] = useState(false);
  const front = quickRound && !revealed;
  const [studying, setStudying] = useState(false);
  const [usedStudy, setUsedStudy] = useState(false);
  useEffect(() => {
    setAnswered(false);
    setRevealed(false);
    setStudying(false);
    setUsedStudy(false);
  }, [currentCard?.id]);

  useEffect(() => {
    if (currentCard) markSeen(currentCard.id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentCard?.id]);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (shouldIgnoreShortcut(event)) return;
      if (event.key === 'ArrowRight') setIndex((i) => Math.min(i + 1, cards.length));
      if (event.key === 'ArrowLeft') setIndex((i) => Math.max(0, i - 1));
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [cards.length]);

  const seenVerbsSoFar = useMemo(
    () => cards.slice(0, index).filter((c): c is VerbCard => c.type === 'verb'),
    [cards, index],
  );

  const drill = useMemo(
    () => (currentCard ? generateDrillForCard(currentCard, seenVerbsSoFar, quickRound ? cardsForTopic(topicId) : undefined, tense) : null),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [currentCard?.id, topicId, tense],
  );
  const showDrill = !!drill && !studying && !front;
  const prefixDrill = drill?.kind === 'separable-position';

  if (!topic || cards.length === 0) {
    return (
      <div className="surface empty">
        <p>{topic ? 'There are no cards for this topic yet.' : "That topic doesn't exist."}</p>
        <Link to="/" className="btn" style={{ marginTop: 16 }}>
          Back to topics
        </Link>
      </div>
    );
  }

  const finished = index >= cards.length;
  const progress = topicProgress(topicId);
  const relatedTopics = topics.filter((t) => t.group === topic.group);
  const passage = passageForTopic(topicId);
  const hasSpeakingPractice = hasSpeaking(topicId);
  const restart = () => {
    if (quickRound) {
      const recent = new Set(cards.map(c => c.id));
      setCards(deckFor(topicId, recent));
    } else setCards(shuffle(cardsForTopic(topicId)));
    setIndex(0);
  };

  return (
    <>
      <nav className="crumbs" aria-label="Breadcrumb">
        <Link to="/">Home</Link>
        <Icon name="chevron-right" />
        <span>{TOPIC_GROUP_LABELS[topic.group]}</span>
      </nav>

      <header className="page-head">
        <div className="page-head-copy">
          <h1 className="title-xl">{topic.name}</h1>
          <p className="muted">
            {cards.length} {quickRound ? 'cards per round' : 'cards'}{topic.tagline ? ` · ${topic.tagline}` : ''}
            {progress.seen > 0 && (
              <span className="head-status">
                {progress.seen} of {progress.total} seen · {progress.practised} practised
              </span>
            )}
          </p>
        </div>
        {(passage || hasSpeakingPractice) && (
          <div className="page-head-actions">
            {passage && (
              <Link to={`/thema/${topicId}/passage`} className="btn btn-sm">
                <Icon name="book-open" />
                Read passage
              </Link>
            )}
            {hasSpeakingPractice && (
              <Link to={`/thema/${topicId}/sprechen`} className="btn btn-sm">
                <Icon name="mic" />
                Practice speaking
              </Link>
            )}
            {(topic.custom || isBuiltInScript(topicId)) && (
              <Link to={`/skript/${topicId}`} className="btn btn-sm">
                <Icon name="pencil" />
                Edit script
              </Link>
            )}
          </div>
        )}
      </header>

      {!quickRound && relatedTopics.length > 1 && (
        <div className="chip-row session-chips" role="navigation" aria-label="Related topics">
          {relatedTopics.map((t) => (
            <Link
              key={t.id}
              to={`/thema/${t.id}`}
              className={`chip${t.id === topicId ? ' active' : ''}`}
              aria-current={t.id === topicId ? 'page' : undefined}
            >
              {t.name}
            </Link>
          ))}
        </div>
      )}

      {finished ? (
        <div className="surface done rise">
          <div className="done-icon">
            <Icon name="trophy" />
          </div>
          <h2 className="title-lg">Schön gemacht!</h2>
          <p>
            {quickRound ? 'Round complete.' : 'You’ve reached the end of this deck.'} You’ve seen {progress.seen} of {progress.total} cards and practised {progress.practised}.
          </p>
          <div className="done-actions">
            <button type="button" className="btn" onClick={restart}>
              <Icon name="refresh" />
              {quickRound ? 'Next five' : 'Go again'}
            </button>
            <Link to="/" className="btn btn-primary">
              Back to topics
              <Icon name="arrow-right" />
            </Link>
          </div>
        </div>
      ) : (
        <div className={`session-grid${showDrill ? ' has-drill' : ''}${quickRound ? ' quick-round' : ''}`}>
          <div className="session-main">
            <div className="session-progress">
              <div className="meter meter-sage">
                <span style={{ width: `${((index + 1) / cards.length) * 100}%` }} />
              </div>
              <span className="session-count">
                <strong>{index + 1}</strong> / {cards.length}
              </span>
            </div>

            {currentCard.type === 'verb' && pastByVerb[currentCard.infinitive] && (
              <TenseSwitch tense={tense} change={next => {
                if (next === tense) return;
                setTense(next);
                if (answered) {
                  setAnswered(false);
                  setStudying(true);
                  setUsedStudy(true);
                }
              }} />
            )}
            {(!prefixDrill || studying) && (
              <Flashcard
                key={currentCard.id}
                card={currentCard}
                tense={tense}
                hide={front ? 'back' : drill && showDrill && !answered ? HIDE_FOR_DRILL[drill.kind] : undefined}
              />
            )}
            {front ? <div className="session-study-action">
              <button type="button" className="btn btn-primary" onClick={() => {
                setRevealed(true);
                setStudying(true);
                setUsedStudy(true);
              }}>{currentCard.type === 'verb' ? 'Show meaning & forms' : 'Reveal card'}</button>
              <button type="button" className="btn btn-ghost" onClick={() => setRevealed(true)}>Quiz me</button>
            </div> : drill && (!answered || prefixDrill) && (
              <div className="session-study-action">
                <button type="button" className={studying ? 'btn btn-primary' : 'btn btn-ghost'} onClick={() => {
                  setStudying(!studying);
                  setUsedStudy(true);
                  setAnswered(false);
                }}>
                  {studying ? 'Try the question' : quickRound && currentCard.type === 'verb' ? 'See conjugation' : 'Study this card'}
                </button>
              </div>
            )}
          </div>

          <div className="card-actions">
            <button
              type="button"
              className="btn btn-ghost"
              onClick={() => setIndex((i) => Math.max(0, i - 1))}
              disabled={index === 0}
            >
              <Icon name="arrow-left" />
              Back
            </button>
            <span className="hint">
              <span className="kbd">←</span>
              <span className="kbd">→</span>
              to move
            </span>
            {/* Until the drill is answered, moving on is a skip — say so, and keep it secondary. */}
            <button
              type="button"
              className={`btn ${drill && !answered ? 'btn-ghost' : 'btn-primary'}`}
              onClick={() => setIndex((i) => i + 1)}
            >
              {front ? 'Skip card' : drill && !answered ? 'Skip question' : index === cards.length - 1 ? 'Finish' : 'Next'}
              <Icon name="arrow-right" />
            </button>
          </div>

          <aside className="session-drill">
            {drill && showDrill ? (
              <DrillPanel
                key={drill.id}
                drill={drill}
                onAnswer={(correct, firstTry, choice) => {
                  if (firstTry) {
                    if (!correct) noteMiss({
                      group: 'Flashcards · ' + drill.kind.replaceAll('-', ' '),
                      prompt: ((quickRound || tense === 'past') && drill.cue ? drill.cue + ' · ' : '') + drill.promptParts.join(drill.kind === 'meaning' || drill.kind === 'word-order' ? '' : ' ___ '),
                      given: drill.options.find(o => o.id === choice)!.label,
                      answer: drill.options.find(o => o.id === drill.correctOptionId)!.label,
                      why: tense === 'past' && currentCard.type === 'verb' ? pastTip(pastByVerb[currentCard.infinitive])
                        : drill.note || (quickRound && currentCard.type === 'verb' && currentCard.stemChangeNote) || (quickRound && currentCard.type !== 'sentence' && currentCard.example?.de) || 'Practise the full expression aloud, including the article or verb ending.',
                    });
                    if (usedStudy) markPractice(currentCard.id);
                    else markAnswer(currentCard.id, correct);
                    logActivity('flashcards');
                  }
                  setAnswered(true);
                }}
                onRetry={() => setAnswered(false)}
              />
            ) : !drill && (
              <div className="panel panel-quiet rise-2">
                <span className="panel-quiet-icon">
                  <Icon name="lightbulb" />
                </span>
                <div>
                  <h3>Just look and listen</h3>
                  <p>
                    There's no drill for this card — take in the picture, say the word out loud, and move on when you're
                    ready.
                  </p>
                </div>
              </div>
            )}
          </aside>

          {/* Phones only: with a drill, the card's example moves here and appears once it's answered,
              so nothing above the drill grows while you read the feedback. */}
          {drill && answered && currentCard.type !== 'sentence' && currentCard.example && (
            <div className="session-example example rise">
              {currentCard.type === 'verb' ? <VerbExample card={currentCard} tense={tense} /> : <>
              <p className="example-de" lang="de">
                {currentCard.example.de}
              </p>
              <p className="example-en">{currentCard.example.en}</p>
              </>}
            </div>
          )}

          {topic.group === 'notebook' && (
            <aside className="session-info">
              <div className="panel panel-quiet rise-3">
                <span className="panel-quiet-icon">
                  <Icon name="notebook" />
                </span>
                <div>
                  <h3>From your notebook</h3>
                  <p>
                    All {notebookPagesDigitized} separable verbs from your handwritten cards — each with its own
                    picture, example sentence and full conjugation.
                  </p>
                </div>
              </div>
            </aside>
          )}

          {topic.id === 'perfekt' && (
            <aside className="session-info">
              <div className="panel panel-quiet rise-3">
                <span className="panel-quiet-icon">
                  <Icon name="lightbulb" />
                </span>
                <div>
                  <h3>How the Perfekt works</h3>
                  <p>
                    <strong lang="de">haben</strong> or <strong lang="de">sein</strong> in second place, the past
                    participle at the end: <em lang="de">Ich habe Kaffee getrunken.</em> Most verbs take haben; verbs of
                    movement or change — gehen, fahren, aufstehen, bleiben — take sein:{' '}
                    <em lang="de">Ich bin nach Hause gegangen.</em>
                  </p>
                  <Link className="btn btn-ghost" to="/a1/practice/retell">Retell yesterday <Icon name="arrow-right" /></Link>
                </div>
              </div>
            </aside>
          )}
        </div>
      )}
    </>
  );
}
