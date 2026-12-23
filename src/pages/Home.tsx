import { Link } from 'react-router-dom';
import { Icon } from '../components/Icon';
import { SceneIcon } from '../components/SceneIcon';
import { topics, topicById, TOPIC_GROUP_DESCRIPTIONS, TOPIC_GROUP_LABELS, TOPIC_GROUP_ORDER } from '../data/topics';
import { cardsForTopic } from '../data/cards';
import { passageForTopic } from '../data/passages';
import type { Topic } from '../data/types';
import { useProgress, type TopicProgress } from '../lib/progress';
import { candidatePicks, rankPicks } from '../lib/recommend';
import { a1HomePick } from '../lib/a1Course';
import { TodaysPick } from '../components/TodaysPick';
import { DailyLesson } from '../components/DailyLesson';
import { Welcome } from '../components/HowItWorks';
import { InstallApp } from '../components/InstallApp';
import { HeroBackdrop } from '../components/HeroBackdrop';
import { getLastA2Activity, getLastTopicId } from '../lib/lastTopic';
import { hasSpeaking } from '../lib/speaking';
import { A2_LESSON_IDS, A2_STEPS, a2LessonPath, a2Lessons, a2StepsDone } from '../data/a2Lessons';

function greeting(date: Date) {
  const hour = date.getHours();
  if (hour < 11) return 'Guten Morgen';
  if (hour < 18) return 'Guten Tag';
  return 'Guten Abend';
}

function TopicTile({ topic, progress }: { topic: Topic; progress: TopicProgress }) {
  const passage = passageForTopic(topic.id);
  const speakable = hasSpeaking(topic.id);
  const { total, seen, practised } = progress;
  const allSeen = total > 0 && seen === total;
  const pct = total > 0 ? (seen / total) * 100 : 0;

  return (
    <article className={`tile${allSeen ? ' is-finished' : ''}`}>
      <Link to={`/thema/${topic.id}`} className="tile-main">
        <div className="tile-top">
          <span className="tile-icon">
            <SceneIcon name={topic.icon} />
          </span>
          {allSeen ? (
            <span className="tag tag-sage tile-status">
              <Icon name="check" />
              All seen
            </span>
          ) : (
            <span className="tile-arrow" aria-hidden="true">
              <Icon name="arrow-right" />
            </span>
          )}
        </div>
        <div>
          <h3 className="tile-title">{topic.name}</h3>
        </div>
        <p className="tile-meta">
          {total} {total === 1 ? 'card' : 'cards'}
          {topic.tagline ? ` · ${topic.tagline}` : ''}
        </p>
        {practised > 0 && (
          <p className="tile-progress-note">
            {practised} practised
          </p>
        )}
        <div className="tile-foot">
          <div className="meter">
            <span style={{ width: `${pct}%` }} />
          </div>
          <span className="tile-count">
            {seen}/{total} seen
          </span>
        </div>
      </Link>
      {(passage || speakable) && (
        <div className="tile-actions">
          {passage && (
            <Link to={`/thema/${topic.id}/passage`} className="chip-link">
              <Icon name="book-open" />
              Read passage
            </Link>
          )}
          {speakable && (
            <Link to={`/thema/${topic.id}/sprechen`} className="chip-link">
              <Icon name="mic" />
              Speak
            </Link>
          )}
        </div>
      )}
    </article>
  );
}

export function Home() {
  const { dateISO: today, totalCardsSeen, frequencyListPractised, topicProgress, recordFor, activity, a1Progress, a2Progress, grammarProgress, reviewQueue } = useProgress();
  const a2Unlocked = Boolean(a1Progress.passedISO);

  const lastTopic = topicById(getLastTopicId() ?? '');
  const continueTopic = lastTopic ?? topics[0];
  const notebook = topics.find((t) => t.group === 'notebook')!;
  const notebookCards = cardsForTopic(notebook.id);
  const notebookProgress = topicProgress(notebook.id);
  const lastA2 = getLastA2Activity();
  const previousA2 = !lastTopic && A2_LESSON_IDS.find((id) => {
    const done = a2StepsDone(a2Progress[id]);
    return done > 0 && done < A2_STEPS.length;
  });
  const resumeA2 = lastA2 && (a2StepsDone(a2Progress[lastA2.id]) < A2_STEPS.length || a2Progress[lastA2.id]?.planningFirstTurn)
    ? lastA2 : null;
  const resumeLesson = resumeA2?.id || previousA2;
  const resume = resumeLesson
    ? { href: a2LessonPath(resumeLesson, resumeA2?.skill), title: a2Lessons[resumeLesson].title }
    : lastTopic ? { href: `/thema/${lastTopic.id}`, title: lastTopic.name } : null;
  const a2Started = A2_LESSON_IDS.some((id) => {
    const record = a2Progress[id];
    return record?.opened?.length || record?.planningFirstTurn || a2StepsDone(record) > 0;
  });

  // Today's pick: scored from the learner's own patterns, rotated so each visit brings something new.
  const rankedPicks = a2Unlocked ? rankPicks(
    candidatePicks({
      topicProgress,
      recordFor,
      activity,
      continueTopicId: continueTopic.id,
      frequencyPractised: frequencyListPractised,
      todayISO: today,
      a2Progress,
      grammarProgress,
      reviewQueue,
    }).filter((pick) => !resumeLesson || pick.to !== a2LessonPath(resumeLesson)),
    today,
  ) : [];
  const firstA2Pick = !a2Started ? rankedPicks.find((pick) => pick.id === 'a2:making-plans') : undefined;
  const pathPick = !a2Unlocked ? { pick: a1HomePick(a1Progress), label: 'A1 path' }
    : firstA2Pick ? { pick: firstA2Pick, label: 'A2 path' } : undefined;

  return (
    <>
      <section className="hero hero-today">
        <HeroBackdrop />
        <div className="hero-intro on-waves">
          <span className="eyebrow">{greeting(new Date())}, Tineiya</span>
          <h1 className="display">Practise German</h1>
        </div>
        <DailyLesson />
        <nav className="surface home-choices" aria-label="More ways to learn">
          <TodaysPick key={`${today}-${pathPick?.label ?? 'adaptive'}`} ranked={rankedPicks} todayISO={today} path={pathPick} />
          <Link to={a2Unlocked ? '/learn/map?level=a2' : '/learn/map'} className="left-off-row">
            <span className="left-off-icon"><Icon name="chart" /></span>
            <span className="left-off-copy"><strong>Learning map</strong><span>Topics, progress and mistakes</span></span>
            <Icon name="chevron-right" />
          </Link>
          {a2Unlocked && resume && (
            <Link to={resume.href} className="left-off-row">
              <span className="left-off-icon"><Icon name="arrow-right" /></span>
              <span className="left-off-copy"><strong>Continue</strong><span>{resume.title}</span></span>
              <Icon name="chevron-right" />
            </Link>
          )}
        </nav>
      </section>

      <section className="section" aria-labelledby="home-browse-title">
        <h2 className="section-title" id="home-browse-title">Browse practice</h2>
        <div className="home-study-links">
          <Link to="/a1/essentials" className="btn btn-ghost home-a2-link"><Icon name="library" /> German essentials</Link>
          <Link to={a2Unlocked ? '/a2' : '/a1'} className="btn btn-ghost home-a2-link">
            <Icon name="book-open" /> {a2Unlocked ? 'View A2 path' : 'View A1 path'}
          </Link>
          <Link to="/grammatik" className="btn btn-ghost home-a2-link"><Icon name="target" /> Grammar Lab</Link>
          <Link to="/practice/read" className="btn btn-ghost home-a2-link"><Icon name="book-open" /> Guided reading</Link>
          <Link to="/practice/dictation" className="btn btn-ghost home-a2-link"><Icon name="type" /> Dictation</Link>
          <Link to="/practice/think" className="btn btn-ghost home-a2-link"><Icon name="lightbulb" /> Think in German</Link>
          <Link to="/generieren" className="btn btn-ghost home-a2-link"><Icon name="sparkles" /> Random sentence</Link>
          <Link to="/generieren?mode=listen" className="btn btn-ghost home-a2-link"><Icon name="volume" /> Listening practice</Link>
        </div>
      </section>

      {TOPIC_GROUP_ORDER.map((group) => {
        const groupTopics = topics.filter((t) => t.group === group);
        if (groupTopics.length === 0) return null;
        const cardTotal = groupTopics.reduce((sum, t) => sum + cardsForTopic(t.id).length, 0);

        if (group === 'notebook') {
          return (
            <section key={group} className="section rise-3">
              <Link to={`/thema/${notebook.id}`} className="feature">
                <div>
                  <span className="eyebrow">{TOPIC_GROUP_LABELS.notebook}</span>
                  <h2 className="feature-title">{notebook.name}</h2>
                  <p className="feature-desc">
                    All {notebookCards.length} verbs from your handwritten flashcards — each with a picture, an example
                    sentence and the full present-tense conjugation.
                  </p>
                  <div className="feature-foot">
                    <span className="feature-cta">
                      Study the verbs <Icon name="arrow-right" />
                    </span>
                    <span className="feature-progress">
                      <span className="meter">
                        <span style={{ width: `${(notebookProgress.seen / notebookCards.length) * 100}%` }} />
                      </span>
                      {notebookProgress.seen} of {notebookCards.length} seen
                      {notebookProgress.practised > 0 && ` · ${notebookProgress.practised} practised`}
                    </span>
                  </div>
                </div>
                <div className="feature-art" aria-hidden="true">
                  <SceneIcon name={notebook.icon} />
                </div>
              </Link>
            </section>
          );
        }

        return (
          <section key={group} className="section">
            <header className="section-head">
              <div className="section-head-copy">
                <h2 className="section-title">{TOPIC_GROUP_LABELS[group]}</h2>
                <p className="section-desc">{TOPIC_GROUP_DESCRIPTIONS[group]}</p>
              </div>
              <span className="section-count">
                {groupTopics.length} topics · {cardTotal} cards
              </span>
            </header>
            <div className="topic-grid" data-count={groupTopics.length + (group === 'tiktok' ? 1 : 0)}>
              {groupTopics.map((topic) => (
                <TopicTile key={topic.id} topic={topic} progress={topicProgress(topic.id)} />
              ))}
              {group === 'tiktok' && (
                // Each new TikTok becomes a topic of its own here.
                <Link to="/skript/neu" className="tile tile-add">
                  <span className="tile-add-icon" aria-hidden="true">
                    <Icon name="plus" />
                  </span>
                  <span className="tile-title">Add a script</span>
                  <span className="tile-meta">Turn your next TikTok into cards, drills and speaking practice.</span>
                </Link>
              )}
            </div>
          </section>
        );
      })}
      <Welcome />
      {totalCardsSeen > 0 && <InstallApp variant="hint" />}
    </>
  );
}
