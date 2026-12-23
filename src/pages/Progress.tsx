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
import { topics, TOPIC_GROUP_ORDER, TOPIC_GROUP_LABELS } from '../data/topics';
import { FREQUENCY_LIST_TARGET } from '../data/cards';
import { HeroBackdrop } from '../components/HeroBackdrop';
import { A2_LESSON_IDS, A2_STEPS, a2LessonPath, a2Lessons, a2StepsDone } from '../data/a2Lessons';
import { grammarSkillIds, grammarSkills, isWhichSkill } from '../data/grammarLab';
import { dueGrammarReviews } from '../lib/grammarLab';
import { relativeDay } from '../lib/review';
import { A1_UNIT_IDS } from '../data/a1Course';
import { a1CompletedCount } from '../lib/a1Course';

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
  const startedLessons = A2_LESSON_IDS.filter((id) => a2StepsDone(a2Progress[id]) > 0);
  const practisedForms = grammarSkillIds.filter((id) => grammarProgress.attempts.some((attempt) => attempt.skill === id));
  const dueForms = dueGrammarReviews(grammarProgress, todayISO());

  return (
    <div className="tab-page">
      <HeroBackdrop className="tab-waves" />
      <header className="page-head rise">
        <div className="page-head-copy on-waves">
          <span className="eyebrow">Your progress</span>
          <h1 className="title-xl">How far you've come</h1>
          <p className="lede">
            Seeing a card, trying it, and recalling it on a later day are three different steps.
          </p>
        </div>
      </header>

      <div className="stats-grid rise-2">
        <div className="surface stat-card stat-hero">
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
        <div className="surface stat-card">
          <span className="stat-icon">
            <Icon name="calendar" />
          </span>
          <div>
            <div className="stat-value">{daysActive}</div>
            <p className="stat-label">days active</p>
          </div>
        </div>
        <div className="surface stat-card">
          <span className="stat-icon">
            <Icon name="cards" />
          </span>
          <div>
            <div className="stat-value">{totalCardsReviewed}</div>
            <p className="stat-label">cards recalled on the first try in a later review</p>
          </div>
        </div>
        <div className="surface stat-card">
          <span className="stat-icon">
            <Icon name="chart" />
          </span>
          <div>
            <div className="stat-value">{practisedThisWeek}</div>
            <p className="stat-label">cards practised this week</p>
          </div>
        </div>
      </div>

      <section className="section" aria-labelledby="map-title">
        <header className="section-head"><h2 className="section-title" id="map-title">Learning map</h2></header>
        <Link to={a1Progress.passedISO ? '/learn/map?level=a2' : '/learn/map'} className="surface left-off-row">
          <span className="left-off-icon"><Icon name="target" /></span>
          <span className="left-off-copy"><strong>{Object.keys(tutor.skills).length} topics practised</strong>
            <span>{Object.values(tutor.skills).filter(item => item && item.recalls >= 2).length} confident · {tutor.mistakes.length} to revisit</span></span>
          <Icon name="arrow-right" />
        </Link>
      </section>

      <section className="section" aria-labelledby="a1-progress-title">
        <header className="section-head">
          <h2 className="section-title" id="a1-progress-title">A1 path</h2>
        </header>
        <Link to="/a1" className="surface left-off-row">
          <span className="left-off-icon"><Icon name="book-open" /></span>
          <span className="left-off-copy">
            <strong>{a1CompletedCount(a1Progress)} of {A1_UNIT_IDS.length} lessons complete</strong>
            <span>{a1Progress.passedISO ? 'Checkpoint passed · A2 unlocked' :
              a1Progress.checkpoint ? 'Checkpoint in progress' : 'Pass the checkpoint to unlock A2'}</span>
          </span>
          <Icon name="arrow-right" />
        </Link>
        <div className="home-study-links">
          <Link to="/a1/skills-check" className="btn btn-ghost">
            <Icon name="target" /> {skillChecks.a1?.finishedISO ? 'A1 check results' : skillChecks.a1 ? 'Resume A1 check' : 'A1 skills check'}
          </Link>
          {a1Progress.passedISO && (
            <Link to="/a2/skills-check" className="btn btn-ghost">
              <Icon name="target" /> {skillChecks.a2?.finishedISO ? 'A2 check results' : skillChecks.a2 ? 'Resume A2 check' : 'A2 skills check'}
            </Link>
          )}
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
                <Link key={id} to={ready ? `/grammatik/review/${id}` : isWhichSkill(id) ? '/grammatik/which' : '/grammatik'} className="left-off-row">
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

      {TOPIC_GROUP_ORDER.map((group) => {
        const groupTopics = topics.filter((t) => t.group === group);
        if (groupTopics.length === 0) return null;
        const groupProgress = groupTopics.map((t) => topicProgress(t.id));
        const groupTotal = groupProgress.reduce((sum, p) => sum + p.total, 0);
        const groupSeen = groupProgress.reduce((sum, p) => sum + p.seen, 0);
        const groupPractised = groupProgress.reduce((sum, p) => sum + p.practised, 0);
        const groupReviewed = groupProgress.reduce((sum, p) => sum + p.reviewed, 0);

        return (
          <section key={group} className="section">
            <header className="section-head">
              <div className="section-head-copy">
                <h2 className="section-title">{TOPIC_GROUP_LABELS[group]}</h2>
              </div>
              <span className="section-count">
                {groupSeen} of {groupTotal} seen · {groupPractised} practised · {groupReviewed} recalled
              </span>
            </header>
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
          </section>
        );
      })}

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
