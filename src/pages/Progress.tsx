import { Link } from 'react-router-dom';
import { Icon } from '../components/Icon';
import { SceneIcon } from '../components/SceneIcon';
import { ProgressRing } from '../components/ProgressRing';
import { OfflineAudio } from '../components/OfflineAudio';
import { InstallApp } from '../components/InstallApp';
import { AppUpdates } from '../components/UpdatePrompt';
import { ProgressBackup } from '../components/ProgressBackup';
import { HowItWorksList } from '../components/HowItWorks';
import { todayISO, useProgress } from '../lib/progress';
import { topics, LIBRARY_GROUP_ORDER, TOPIC_GROUP_LABELS } from '../data/topics';
import { FREQUENCY_LIST_TARGET } from '../data/cards';
import { HeroBackdrop } from '../components/HeroBackdrop';
import { A2_LESSON_IDS, A2_STEPS, a2LessonPath, a2Lessons, a2StepsDone } from '../data/a2Lessons';
import { grammarSkillIds, grammarSkills, isWhichSkill } from '../data/grammarLab';
import { dueGrammarReviews } from '../lib/grammarLab';
import { relativeDay } from '../lib/review';
import { A1_UNIT_IDS } from '../data/a1Course';
import { a1CompletedCount } from '../lib/a1Course';
import { levelStages, statusOf } from '../lib/tutor';

export function Progress() {
  const {
    daysActive,
    totalCardsReviewed,
    practisedThisWeek,
    frequencyListReviewed,
    frequencyListPractised,
    topicProgress,
    a1Progress,
    a2Progress,
    skillChecks,
    grammarProgress,
    patterns,
    tutor,
    patternQueue,
    reviewQueue,
    nextReview,
  } = useProgress();
  const level = a1Progress.passedISO ? 'a2' : 'a1';
  const stages = levelStages(level);
  const confident = stages.filter(id => statusOf(tutor.skills[id]) === 'Confident').length;
  const practised = stages.filter(id => tutor.skills[id]).length;
  const completed = level === 'a1' ? a1CompletedCount(a1Progress)
    : A2_LESSON_IDS.filter(id => a2StepsDone(a2Progress[id]) === A2_STEPS.length).length;
  const totalLessons = level === 'a1' ? A1_UNIT_IDS.length : A2_LESSON_IDS.length;
  const startedLessons = A2_LESSON_IDS.filter((id) => a2StepsDone(a2Progress[id]) > 0);
  const practisedForms = grammarSkillIds.filter((id) => grammarProgress.attempts.some((attempt) => attempt.skill === id));
  const dueForms = dueGrammarReviews(grammarProgress, todayISO());

  return (
    <div className="tab-page progress-overview">
      <HeroBackdrop className="tab-waves" />
      <header className="page-head rise">
        <div className="page-head-copy on-waves">
          <h1 className="title-xl">Your progress</h1>
        </div>
      </header>

      <section aria-label="Course progress" className="surface course-progress">
        <Link to={'/' + level} className="left-off-row">
          <span className="left-off-icon"><Icon name="book-open" /></span>
          <span className="left-off-copy">
            <strong>{level.toUpperCase()} path · {completed} of {totalLessons} lessons complete</strong>
            <span>{level === 'a2' ? 'A1 checkpoint passed' : a1Progress.checkpoint ? 'Checkpoint in progress' :
              completed === totalLessons ? 'Ready for the A1 checkpoint' : 'Pass the checkpoint to unlock A2'}</span>
          </span>
          <Icon name="chevron-right" />
        </Link>
        <Link to={level === 'a2' ? '/learn/map?level=a2' : '/learn/map'} className="left-off-row">
          <span className="left-off-icon"><Icon name="chart" /></span>
          <span className="left-off-copy">
            <strong>Learning map · {practised} of {stages.length} topics</strong>
            <span>{practised ? confident + ' confident after review' : 'Practise a topic to get started'}</span>
          </span>
          <Icon name="chevron-right" />
        </Link>
        {tutor.mistakes.length > 0 && <Link to="/learn/mistakes" className="left-off-row">
          <span className="left-off-icon"><Icon name="pencil" /></span>
          <span className="left-off-copy"><strong>Mistakes to revisit · {tutor.mistakes.length}</strong></span>
          <Icon name="chevron-right" />
        </Link>}
      </section>
      <nav className="home-study-links" aria-label="Skills checks">
        {level === 'a2' && <Link to="/a1" className="btn btn-ghost">A1 path</Link>}
        <Link to="/a1/skills-check" className="btn btn-ghost">
          <Icon name="target" /> {skillChecks.a1?.finishedISO ? 'A1 check results' : skillChecks.a1 ? 'Resume A1 check' : 'A1 skills check'}
        </Link>
        {a1Progress.passedISO && (
          <Link to="/a2/skills-check" className="btn btn-ghost">
            <Icon name="target" /> {skillChecks.a2?.finishedISO ? 'A2 check results' : skillChecks.a2 ? 'Resume A2 check' : 'A2 skills check'}
          </Link>
        )}
      </nav>

      <section className="section" aria-labelledby="vocabulary-title">
        <h2 className="section-title" id="vocabulary-title">Vocabulary</h2>
        <div className="surface vocab-summary">
          <div className="stat-card stat-hero">
            <ProgressRing value={frequencyListReviewed} secondary={frequencyListPractised} max={FREQUENCY_LIST_TARGET} />
            <div>
              <div className="stat-value">
                {frequencyListReviewed}
                <small> / {FREQUENCY_LIST_TARGET.toLocaleString('en')}</small>
              </div>
              <p className="stat-label">common words recalled in review</p>
              {frequencyListPractised > 0 && (
                <p className="glance-sub">
                  <span className="glance-swatch" aria-hidden="true" />
                  {frequencyListPractised.toLocaleString('en')} practised so far
                </p>
              )}
            </div>
          </div>
          <dl>
            <div><dt>Days active</dt><dd>{daysActive}</dd></div>
            <div><dt>Cards practised this week</dt><dd>{practisedThisWeek}</dd></div>
            <div><dt>Cards recalled on the first try in a later review</dt><dd>{totalCardsReviewed}</dd></div>
          </dl>
        </div>
      </section>

      {Object.keys(patterns).length > 0 && (
        <section className="section" aria-labelledby="pattern-progress-title">
          <header className="section-head">
            <h2 className="section-title" id="pattern-progress-title">Sentence patterns</h2>
          </header>
          <Link to="/patterns" className="surface left-off-row">
            <span className="left-off-icon"><Icon name="book-open" /></span>
            <span className="left-off-copy">
              <strong>{Object.keys(patterns).length} practised · {patternQueue.length} ready to review</strong>
              <span>{Object.values(patterns).filter(score => score && score.stage > 0).length} recalled without help in the latest review</span>
            </span>
            <Icon name="arrow-right" />
          </Link>
        </section>
      )}

      {(reviewQueue.length > 0 || nextReview) && (
        <section className="section" aria-labelledby="review-progress-title">
          <header className="section-head">
            <h2 className="section-title" id="review-progress-title">Vocabulary review</h2>
          </header>
          <Link to="/wiederholen" className="surface left-off-row">
            <span className="left-off-icon"><Icon name="repeat" /></span>
            <span className="left-off-copy">
              <strong>{reviewQueue.length > 0 ? 'Cards ready to review' : 'Next card review'}</strong>
              <span>{reviewQueue.length > 0 ? `${reviewQueue.length} due today` : nextReview ? `${nextReview.count} · ${relativeDay(nextReview.dateISO)}` : ''}</span>
            </span>
            <Icon name="arrow-right" />
          </Link>
        </section>
      )}

      {startedLessons.length > 0 && (
        <section className="section" aria-labelledby="a2-progress-title">
          <header className="section-head">
            <h2 className="section-title" id="a2-progress-title">A2 path</h2>
          </header>
          <div className="surface topic-rows">
            {startedLessons.map((id) => {
              const stepsDone = a2StepsDone(a2Progress[id]);
              return (
                <Link key={id} to={a2LessonPath(id)} className="topic-row">
                  <span className="topic-row-name">
                    <span className="topic-row-icon"><Icon name="calendar" /></span>
                    {a2Lessons[id].title}
                  </span>
                  <div className="meter meter-sage">
                    <span style={{ width: `${(stepsDone / A2_STEPS.length) * 100}%` }} />
                  </div>
                  <span className="topic-row-count">
                    {stepsDone === A2_STEPS.length ? 'Completed' : `${stepsDone} of ${A2_STEPS.length} skills done`}
                  </span>
                </Link>
              );
            })}
          </div>
        </section>
      )}

      {practisedForms.length > 0 && (
        <section className="section" aria-labelledby="grammar-progress-title">
          <header className="section-head">
            <h2 className="section-title" id="grammar-progress-title">Grammar Lab</h2>
          </header>
          <div className="surface left-off">
            {practisedForms.map((id) => {
              const ready = dueForms.includes(id);
              const independent = grammarProgress.attempts.some(
                (attempt) => attempt.skill === id && attempt.mode === 'review' && attempt.correct && attempt.firstTry && !attempt.usedHint,
              );
              const due = grammarProgress.due[id];
              const status = ready ? 'Review ready' : due ? `Review scheduled · ${relativeDay(due)}` : independent ? 'Reviewed independently' : 'Practised';
              return (
                <Link key={id} to={ready ? `/grammatik/review/${id}` : isWhichSkill(id) ? '/grammatik/which' : '/grammatik?tool=articles'} className="left-off-row">
                  <span className="left-off-icon"><Icon name={independent && !grammarProgress.due[id] ? 'check' : 'target'} /></span>
                  <span className="left-off-copy">
                    <strong>{grammarSkills[id].name} · <span lang="de">{grammarSkills[id].form}</span></strong>
                    <span>{status}</span>
                  </span>
                  <Icon name="arrow-right" />
                </Link>
              );
            })}
          </div>
        </section>
      )}

      <section className="section" aria-labelledby="breakdown-title">
        <h2 id="breakdown-title" className="section-title">Cards by topic</h2>
        {LIBRARY_GROUP_ORDER.map((group) => {
          const groupTopics = topics.filter((t) => t.group === group);
          if (groupTopics.length === 0) return null;
          const groupProgress = groupTopics.map((t) => topicProgress(t.id));
          const groupTotal = groupProgress.reduce((sum, p) => sum + p.total, 0);
          const groupSeen = groupProgress.reduce((sum, p) => sum + p.seen, 0);
          const groupPractised = groupProgress.reduce((sum, p) => sum + p.practised, 0);
          const groupReviewed = groupProgress.reduce((sum, p) => sum + p.reviewed, 0);

          return (
            <details key={group} className="topic-breakdown">
              <summary>
                <span className="left-off-copy">
                  <strong>{TOPIC_GROUP_LABELS[group]}</strong>
                  <span>{groupSeen} of {groupTotal} seen · {groupPractised} practised · {groupReviewed} recalled</span>
                </span>
                <Icon name="chevron-right" />
              </summary>
              <div className="surface topic-rows">
                {groupTopics.map((topic) => {
                  const { total, seen, practised, reviewed } = topicProgress(topic.id);
                  return (
                    <Link
                      key={topic.id}
                      to={`/thema/${topic.id}`}
                      className="topic-row"
                    >
                      <span className="topic-row-name">
                        <span className="topic-row-icon">
                          <SceneIcon name={topic.icon} />
                        </span>
                        <span className="topic-evidence">
                          <span>{topic.name}</span>
                          {practised > 0 && <small>{practised} practised{reviewed > 0 && ` · ${reviewed} recalled`}</small>}
                        </span>
                      </span>
                      <div className="meter meter-sage">
                        <span style={{ width: `${total ? (seen / total) * 100 : 0}%` }} />
                      </div>
                      <span className="topic-row-count">
                        <strong>{seen}</strong> / {total} seen
                      </span>
                    </Link>
                  );
                })}
              </div>
            </details>
          );
        })}
      </section>

      <ProgressBackup />

      <section className="section">
        <details className="surface how-details">
          <summary>
            <Icon name="info" />
            How this app works
          </summary>
          <HowItWorksList />
        </details>
      </section>

      <InstallApp />
      <AppUpdates />
      <OfflineAudio />

      <p className="footnote">
        <Icon name="info" />
        Progress is stored only in this browser. Nothing is sent anywhere — and there's no streak to protect, so come
        back whenever it suits you.
      </p>
    </div>
  );
}
