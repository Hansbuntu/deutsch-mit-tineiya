import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { HeroBackdrop } from '../components/HeroBackdrop';
import { Icon } from '../components/Icon';
import {
  articleCaseIds, articleCases, articleOptions, guidedArticles, typedArticles,
  grammarReviewTitle, grammarSkillIds, grammarSkills, guidedWhich, isWhichSkill, typedWhich, whichExamples, whichOptions,
  type ArticleCase, type GrammarExercise, type GrammarSkill,
} from '../data/grammarLab';
import { checkGrammarAnswer, dueGrammarReviews, GRAMMAR_REVIEW_DAYS, pickGrammarReview } from '../lib/grammarLab';
import { todayISO, useProgress } from '../lib/progress';
import { shuffle } from '../lib/text';
import { SentenceLab, VerbLab } from './GrammarTools';
import './Practice.css';
import './GrammarLab.css';

export function GrammarLab({ practice = false, lesson = 'articles' }: { practice?: boolean; lesson?: 'articles' | 'which' }) {
  const { skill } = useParams();
  const [params] = useSearchParams();
  const reviewSkill = grammarSkillIds.find((id) => id === skill);
  const which = lesson === 'which' || (reviewSkill ? isWhichSkill(reviewSkill) : false);
  const practiceCase = articleCaseIds.find((id) => id === params.get('case'));
  const teaching = !practice && !reviewSkill;
  const tool = which ? 'which' : params.get('tool') ?? 'sentences';
  const backTo = teaching ? '/' : which ? '/grammatik/which' : '/grammatik?tool=articles';
  return (
    <div className="grammar-lab tab-page">
      <HeroBackdrop className="tab-waves" />
      <header className="grammar-header on-waves">
        <Link className="grammar-back" to={backTo}>
          <Icon name="arrow-left" /> {teaching ? 'Home' : 'Grammar Lab'}
        </Link>
        <h1 className="title-xl">{teaching ? 'Grammar Lab' : reviewSkill ? grammarReviewTitle(reviewSkill) : which ? 'Which one?' : 'Cases and articles'}</h1>
        {teaching && <nav className="practice-tabs" aria-label="Grammar Lab lessons">
          <Link to="/grammatik" aria-current={tool === 'sentences' ? 'page' : undefined}>Sentences</Link>
          <Link to="/grammatik?tool=verbs" aria-current={tool === 'verbs' ? 'page' : undefined}>Verbs</Link>
          <Link to="/grammatik?tool=articles" aria-current={tool === 'articles' ? 'page' : undefined}>Articles</Link>
          <Link to="/grammatik/which" aria-current={which ? 'page' : undefined}>Which one?</Link>
        </nav>}
      </header>
      {reviewSkill ? <GrammarReview key={reviewSkill} skill={reviewSkill} backTo={backTo} /> : practice
        ? <GrammarPractice key={which ? 'which' : practiceCase ?? 'articles'} skill={which ? undefined : practiceCase} which={which} backTo={backTo} />
        : which ? <WhichLesson /> : tool === 'articles' ? <CaseLesson /> : tool === 'verbs' ? <VerbLab /> : <SentenceLab />}
      {teaching && <GrammarReviews which={which} />}
      {teaching && (
        <nav className="grammar-navigation lab-more" aria-label="Related practice">
          <Link to="/learn/map" className="btn btn-ghost">Learning map</Link>
          <Link to="/patterns" className="btn btn-ghost">Sentence patterns</Link>
          <Link to="/grammatik/practice/cases" className="btn btn-ghost">Cases in context</Link>
          <Link to="/grammatik/practice/modals" className="btn btn-ghost">Modals and negatives</Link>
          <Link to="/grammatik/practice/connectors" className="btn btn-ghost">Connect ideas</Link>
        </nav>
      )}
    </div>
  );
}

function CaseLesson() {
  const [skill, setSkill] = useState<ArticleCase>('nominative');
  const [phrase, setPhrase] = useState(0);
  const example = articleCases[skill];

  return (
    <section className="surface grammar-panel" aria-labelledby="grammar-example-title">
      <h2 className="section-title" id="grammar-example-title">See the case in a sentence</h2>
      <div className="grammar-selections" role="group" aria-label="Case">
        {articleCaseIds.map((id) => (
          <button key={id} className="grammar-choice" type="button" aria-pressed={skill === id} onClick={() => {
            setSkill(id);
            setPhrase(id === 'nominative' ? 0 : 2);
          }}>
            <span lang="de">{articleCases[id].name}</span>
            <strong lang="de">{articleCases[id].form}</strong>
          </button>
        ))}
      </div>
      <p className="grammar-note">Tap a phrase to see its role.</p>
      <div className="grammar-phrases" role="group" aria-label="Sentence phrases" lang="de">
        {example.example.map((part, index) => (
          <button className="grammar-choice" type="button" aria-pressed={index === phrase} key={part} onClick={() => setPhrase(index)}>
            {part}
          </button>
        ))}
      </div>
      <div className="grammar-role" role="status">
        <strong>{example.roles[phrase]}</strong>
      </div>
      <p className="grammar-rule"><strong lang="de">{example.question}</strong> {example.rule}</p>
      <Link to="/grammatik/practice" className="btn btn-primary grammar-start">Practise articles <Icon name="arrow-right" /></Link>
    </section>
  );
}

function WhichLesson() {
  const [selected, setSelected] = useState(0);
  const busExamples = whichExamples.slice(0, 3);
  return (
    <section className="surface grammar-panel" aria-labelledby="which-example-title">
      <h2 className="section-title" id="which-example-title"><span lang="de">Der Bus</span> in three cases</h2>
      <div className="grammar-selections" role="group" aria-label="Bus examples by case">
        {articleCaseIds.map((id, i) => (
          <button type="button" className="grammar-choice" key={id} aria-pressed={selected === i} onClick={() => setSelected(i)}>
            <span lang="de">{articleCases[id].name}</span>
            <strong lang="de">{busExamples[i].form.toLowerCase()}</strong>
          </button>
        ))}
      </div>
      <div role="status">
        <WhichExample example={busExamples[selected]} />
      </div>
      <h3 className="grammar-other-title">A jacket and a book</h3>
      <div className="grammar-other-examples">
        {whichExamples.slice(3).map((example) => <WhichExample key={example.form} example={example} />)}
      </div>
      <p className="grammar-note"><span lang="de">Welche</span> also works with plural subjects and direct objects, as in <span lang="de">Welche Schuhe passen dir?</span></p>
      <Link to="/grammatik/which/practice" className="btn btn-primary grammar-start">Practise the endings <Icon name="arrow-right" /></Link>
    </section>
  );
}

function WhichExample({ example }: { example: (typeof whichExamples)[number] }) {
  return (
    <div className="grammar-which-example">
      <p className="grammar-note">{example.label}</p>
      <p className="grammar-which-sentence" lang="de">{example.before}<strong>{example.form}</strong> {example.after}</p>
      <p className="grammar-note">{example.english}</p>
      <p className="grammar-rule">{example.reason}</p>
    </div>
  );
}

function GrammarReviews({ which }: { which: boolean }) {
  const { grammarProgress } = useProgress();
  const due = dueGrammarReviews(grammarProgress, todayISO());
  const scheduled = grammarSkillIds.filter((id) => isWhichSkill(id) === which && grammarProgress.due[id]);
  if (scheduled.length === 0) return null;
  return (
    <section className="surface grammar-panel grammar-reviews" aria-labelledby="grammar-review-title">
      <h2 className="section-title" id="grammar-review-title">{which ? 'Question word reviews' : 'Article reviews'}</h2>
      {scheduled.map((id) => (
        <div className="grammar-review-row" key={id}>
          <span><strong>{grammarSkills[id].name} · <span lang="de">{grammarSkills[id].form}</span></strong>
            {!due.includes(id) && <span className="grammar-note"> · Due {formatReviewDate(grammarProgress.due[id]!)}</span>}
          </span>
          {due.includes(id) && (
            <Link className="btn btn-ghost" to={`/grammatik/review/${id}`} aria-label={`Start review of ${grammarSkills[id].form}`}>
              Start review <Icon name="arrow-right" />
            </Link>
          )}
        </div>
      ))}
    </section>
  );
}

function formatReviewDate(iso: string) {
  return new Date(`${iso}T12:00:00`).toLocaleDateString('en', { month: 'short', day: 'numeric' });
}

function GrammarPractice({ skill, which, backTo }: { skill?: ArticleCase; which: boolean; backTo: string }) {
  const [index, setIndex] = useState(0);
  const [results, setResults] = useState<boolean[]>([]);
  const { grammarProgress } = useProgress();
  const guided = which ? guidedWhich : skill ? guidedArticles.filter((item) => item.skill === skill) : guidedArticles;
  const typed = which ? typedWhich : skill ? typedArticles.filter((item) => item.skill === skill) : typedArticles;
  const exercises = [...guided, ...typed];
  const guidedCount = guided.length;
  const exercise = exercises[index];

  if (!exercise) {
    const independent = results.filter(Boolean).length;
    const hasReview = exercises.some((item) => grammarProgress.due[item.skill]);
    return (
      <section className="surface grammar-panel">
        <h2 className="section-title">Practice complete</h2>
        <p>{independent} of {typed.length} typed answers correct on the first try without hints.</p>
        {hasReview && <p className="grammar-note">Today’s Pick can bring back your scheduled reviews when they’re due.</p>}
        <div className="grammar-actions">
          <Link to={backTo} className="btn btn-primary">Back to Grammar Lab</Link>
          <Link to="/" className="btn btn-ghost">Home</Link>
        </div>
      </section>
    );
  }

  return (
    <GrammarQuestion
      key={exercise.id}
      exercise={exercise}
      mode={index < guidedCount ? 'guided' : 'typed'}
      progressLabel={`Question ${index + 1} of ${exercises.length}`}
      onContinue={(independent) => {
        if (index >= guidedCount) setResults([...results, independent]);
        setIndex(index + 1);
      }}
    />
  );
}

function GrammarReview({ skill, backTo }: { skill: GrammarSkill; backTo: string }) {
  const { grammarProgress } = useProgress();
  const [review] = useState(() => dueGrammarReviews(grammarProgress, todayISO()).includes(skill)
    ? pickGrammarReview(grammarProgress, skill)
    : null);
  const [result, setResult] = useState<boolean | null>(null);

  if (review && result === null) {
    return <GrammarQuestion exercise={review.exercise} mode="review" progressLabel={review.fresh ? 'New sentence' : 'Grammar review'} onContinue={setResult} />;
  }
  const due = grammarProgress.due[skill];
  return (
    <section className="surface grammar-panel">
      <h2 className="section-title">{result === null ? 'No review due yet' : 'Review complete'}</h2>
      {result === true && <p>You used the right form on your first try without a hint.</p>}
      {result === false && <p>This form will come back in {GRAMMAR_REVIEW_DAYS} days.</p>}
      {result === null && due && <p>Your review is scheduled for {formatReviewDate(due)}.</p>}
      <div className="grammar-actions">
        <Link className="btn btn-primary" to={backTo}>Back to Grammar Lab</Link>
        <Link className="btn btn-ghost" to="/">Home</Link>
      </div>
    </section>
  );
}

function GrammarQuestion({ exercise, mode, progressLabel, onContinue }: {
  exercise: GrammarExercise;
  mode: 'guided' | 'typed' | 'review';
  progressLabel: string;
  onContinue: (independent: boolean) => void;
}) {
  const { saveGrammarAttempt } = useProgress();
  const [answer, setAnswer] = useState('');
  const [checked, setChecked] = useState<boolean | null>(null);
  const [firstTry, setFirstTry] = useState(true);
  const [usedHint, setUsedHint] = useState(false);
  const [showHint, setShowHint] = useState(false);
  const heading = useRef<HTMLHeadingElement>(null);
  const firstInput = useRef<HTMLInputElement>(null);
  const firstOption = useRef<HTMLButtonElement>(null);
  const feedback = useRef<HTMLDivElement>(null);
  const focusOnRetry = useRef(false);
  const form = grammarSkills[exercise.skill].form;
  const which = isWhichSkill(exercise.skill);
  const guided = mode === 'guided';
  const [options] = useState(() => shuffle([...(which ? whichOptions : articleOptions)]));

  useEffect(() => {
    heading.current?.focus({ preventScroll: true });
    window.scrollTo(0, 0);
  }, []);

  useEffect(() => {
    if (checked !== null) feedback.current?.focus();
    else if (focusOnRetry.current) {
      (firstInput.current ?? firstOption.current)?.focus();
      focusOnRetry.current = false;
    }
  }, [checked]);

  function check() {
    if (checked !== null || !answer.trim()) return;
    const correct = checkGrammarAnswer(exercise.skill, answer);
    saveGrammarAttempt({ exerciseId: exercise.id, skill: exercise.skill, answer: answer.trim(), correct, usedHint, firstTry, mode });
    setChecked(correct);
  }

  let controls: ReactNode;
  if (checked !== null) {
    controls = (
      <div className="grammar-actions">
        {checked ? (
          <button type="button" className="btn btn-primary" onClick={() => onContinue(firstTry && !usedHint)}>
            {mode === 'review' ? 'Finish review' : 'Continue'} <Icon name="arrow-right" />
          </button>
        ) : (
          <button type="button" className="btn btn-primary" onClick={() => {
            focusOnRetry.current = true;
            setFirstTry(false);
            setShowHint(false);
            setAnswer('');
            setChecked(null);
          }}>Try again <Icon name="refresh" /></button>
        )}
      </div>
    );
  } else {
    controls = (
      <form onSubmit={(event) => { event.preventDefault(); check(); }}>
        {guided ? (
          <div className="grammar-selections" role="group" aria-label={which ? 'Question word endings' : 'Articles'} lang="de">
            {options.map((option, i) => (
              <button className="grammar-choice" type="button" key={option} ref={i === 0 ? firstOption : undefined}
                aria-pressed={answer === option} onClick={() => setAnswer(option)}>{option}</button>
            ))}
          </div>
        ) : (
          <label className="grammar-input">
            {which ? 'Your answer' : 'Your article'}
            <input type="text" ref={firstInput} className="field-input" lang="de" autoComplete="off" spellCheck={false}
              maxLength={32} autoCapitalize="none" value={answer} onChange={(event) => setAnswer(event.currentTarget.value)} />
          </label>
        )}
        <div className="grammar-actions">
          <button type="submit" className="btn btn-primary" disabled={!answer.trim()}>Check answer</button>
          <button type="button" className="btn btn-ghost" aria-expanded={showHint} aria-controls="grammar-hint"
            onClick={() => { setUsedHint(true); setShowHint(!showHint); }}>{showHint ? 'Hide hint' : 'Show hint'}</button>
        </div>
        <p id="grammar-hint" className="grammar-note" hidden={!showHint}>{exercise.hint}</p>
      </form>
    );
  }

  return (
    <section className="surface grammar-panel" aria-labelledby="grammar-question">
      <p className="grammar-note">{progressLabel}</p>
      <h2 className="section-title" id="grammar-question" tabIndex={-1} ref={heading}>
        {which ? (guided ? 'Choose the right form' : 'Type the question word') : (guided ? 'Choose the article' : 'Type the missing article')}
      </h2>
      <p className="grammar-sentence" lang="de">
        {exercise.before}{exercise.before && ' '}<strong>{checked !== null ? (exercise.before ? form : form[0].toUpperCase() + form.slice(1)) : '___'}</strong> {exercise.after}
      </p>
      <p className="grammar-note">{exercise.english}</p>
      {checked !== null && (
        <div ref={feedback} tabIndex={-1} className="grammar-feedback" data-correct={checked}>
          <strong>{checked ? 'Correct' : which ? 'Try a different ending' : 'Try a different article'}</strong>
          {!checked && <p>You answered <strong lang="de">{answer.trim()}</strong>. Use <strong lang="de">{form}</strong> here.</p>}
          <p>{exercise.explanation}</p>
          {!checked && <p lang="de">{grammarSkills[exercise.skill].extra}</p>}
        </div>
      )}
      {controls}
    </section>
  );
}
