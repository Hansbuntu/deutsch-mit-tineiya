import { Link } from 'react-router-dom';
import { Icon, type UiIconName } from '../components/Icon';
import { SceneIcon } from '../components/SceneIcon';
import { topics, topicById, TOPIC_GROUP_DESCRIPTIONS, TOPIC_GROUP_LABELS, LIBRARY_GROUP_ORDER } from '../data/topics';
import { A1_UNIT_IDS } from '../data/a1Course';
import { levelStages } from '../lib/tutor';
import './Home.css';
import { passageForTopic } from '../data/passages';
import type { Topic } from '../data/types';
import { useProgress, type TopicProgress } from '../lib/progress';
import { candidatePicks, rankPicks } from '../lib/recommend';
import { a1CompletedCount, a1HomePick } from '../lib/a1Course';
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

const practiceLinks: [string, UiIconName, string][] = [
  ['/a1/essentials', 'library', 'German essentials'],
  ['/grammatik', 'target', 'Grammar Lab'],
  ['/practice/read', 'book-open', 'Guided reading'],
  ['/practice/dictation', 'volume', 'Dictation'],
  ['/practice/think', 'lightbulb', 'Think in German'],
  ['/a1/practice/talk', 'mic', 'Conversations'],
];

export function Home() {
  const { dateISO: today, tutor, totalCardsSeen, frequencyListPractised, topicProgress, recordFor, activity, a1Progress, a2Progress, grammarProgress, reviewQueue } = useProgress();
  const a2Unlocked = Boolean(a1Progress.passedISO);

  const lastTopic = topicById(getLastTopicId() ?? '');
  const continueTopic = lastTopic ?? topics[0];
  const level = a2Unlocked ? 'a2' : 'a1';
  const stages = levelStages(level);
  const done = a2Unlocked
    ? A2_LESSON_IDS.filter(id => a2StepsDone(a2Progress[id]) === A2_STEPS.length).length
    : a1CompletedCount(a1Progress);
  const total = a2Unlocked ? A2_LESSON_IDS.length : A1_UNIT_IDS.length;
  const checkpoint = !a2Unlocked && done === total;
  const levelQuery = a2Unlocked ? '?level=a2' : '';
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
  const pathPick = checkpoint ? { pick: a1HomePick(a1Progress), label: 'Next step' }
    : firstA2Pick ? { pick: firstA2Pick, label: 'Extra practice' } : undefined;

  return (
    <>
      <section className="home-today">
        <HeroBackdrop />
        <h1 className="display on-waves" lang="de">{greeting(new Date())}, <em>Tineiya</em></h1>
        <div className="surface home-plan">
          <DailyLesson />
          <nav className="home-choices" aria-label="Your course">
            {(a2Unlocked || checkpoint) && (
              <TodaysPick key={today + level} ranked={rankedPicks} todayISO={today} path={pathPick} />
            )}
            <Link to={'/' + level} className="left-off-row">
              <span className="left-off-icon"><Icon name="book-open" /></span>
              <span className="left-off-copy"><strong>{level.toUpperCase()} path</strong>
                <span>{done} of {total} lessons complete</span>
              </span>
              <Icon name="chevron-right" />
            </Link>
            <Link to={'/learn/map' + levelQuery} className="left-off-row">
              <span className="left-off-icon"><Icon name="chart" /></span>
              <span className="left-off-copy"><strong>Learning map</strong>
                <span>{stages.filter(id => tutor.skills[id]).length} of {stages.length} topics practised</span>
              </span>
              <Icon name="chevron-right" />
            </Link>
            {resume && (
              <Link to={resume.href} className="left-off-row">
                <span className="left-off-icon"><Icon name="arrow-right" /></span>
                <span className="left-off-copy"><strong>Continue</strong><span>{resume.title}</span></span>
                <Icon name="chevron-right" />
              </Link>
            )}
          </nav>
        </div>
      </section>

      <div className="home-shelves">
        <section aria-labelledby="home-browse-title">
          <h2 className="section-title" id="home-browse-title">Practise a skill</h2>
          <nav className="home-skills" aria-label="Independent practice">
            {practiceLinks.map(([to,icon,title]) =>
              <Link key={to} to={to + (to.startsWith('/practice/') ? levelQuery : '')}>
                <Icon name={icon} />{title}
              </Link>)}
          </nav>
        </section>
        <section aria-labelledby="home-library-title">
          <div className="home-library-head">
            <h2 className="section-title" id="home-library-title">Your library</h2>
            <Link to="/skript/neu"><Icon name="plus" /> Add a script</Link>
          </div>
          {LIBRARY_GROUP_ORDER.map(group => {
            const items = topics.filter(t => t.group === group);
            if (!items.length) return null;
            const progress = items.map(t => topicProgress(t.id));
            const seen = progress.reduce((n,p) => n + p.seen,0);
            const totalCards = progress.reduce((n,p) => n + p.total,0);
            if (group === 'notebook') return (
              <Link key={group} className="shelf-title" to={'/thema/' + items[0].id}>
                <Icon name="notebook" /><strong>{items[0].name}</strong>
                <span>{seen}/{totalCards} seen</span><Icon name="arrow-right" />
              </Link>
            );
            return (
              <details className="home-collection" key={group} name="collections">
                <summary className="shelf-title">
                  <Icon name={group === 'tiktok' ? 'pencil' : group === 'grammar' || group === 'flashcards' ? 'cards' : 'book-open'} />
                  <strong>{TOPIC_GROUP_LABELS[group]}</strong>
                  <span>{seen ? seen + '/' + totalCards + ' seen' : items.length + (group === 'tiktok' ? ' scripts' : group === 'flashcards' ? ' decks' : ' topics')}</span>
                  <Icon name="chevron-right" />
                </summary>
                <p className="section-desc">{TOPIC_GROUP_DESCRIPTIONS[group]}</p>
                {group === 'flashcards' ? <nav className="deck-links" aria-label="Flashcard decks">
                  {items.map((topic,i) => (
                    <Link className="left-off-row" key={topic.id} to={'/thema/' + topic.id}>
                      <span className="left-off-icon"><SceneIcon name={topic.icon} /></span>
                      <span className="left-off-copy"><strong>{topic.name}</strong>
                        <span>{progress[i].total} cards{topic.tagline && ' · ' + topic.tagline}</span>
                      </span>
                      {progress[i].seen > 0 && <span className="hint">{progress[i].seen} seen</span>}
                      <Icon name="chevron-right" />
                    </Link>
                  ))}
                </nav> : <div className="topic-grid">
                  {items.map((topic,i) => <TopicTile key={topic.id} topic={topic} progress={progress[i]} />)}
                </div>}
              </details>
            );
          })}
        </section>
      </div>
      <Welcome />
      {totalCardsSeen > 0 && <InstallApp variant="hint" />}
    </>
  );
}
