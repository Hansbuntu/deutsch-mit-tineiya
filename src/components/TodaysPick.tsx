import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Icon } from './Icon';
import { pickForThisVisit, rememberShown, type TodayPick } from '../lib/recommend';

/**
 * The recommended thing to do, picked from the learner's own patterns. It stays the
 * same for this visit (going back to Home doesn't reshuffle it).
 */
export function TodaysPick({ ranked: latest, todayISO }: { ranked: TodayPick[]; todayISO: string }) {
  // Freeze the ranking for this view: recording a pick as shown lowers its score, and a
  // re-ranked list would otherwise swap the card out from under the learner.
  const [pick] = useState(() => {
    const keptId = pickForThisVisit();
    const kept = latest.find((p) => p.id === keptId);
    if (kept && (!latest[0]?.due || kept.due)) return kept;
    if (latest[0]) rememberShown(latest[0].id, todayISO);
    return latest[0];
  });

  if (!pick) return null;

  return (
    <article className="pick-card" aria-labelledby="todays-pick-title">
      <div className="pick-head">
        <span className="pick-label">
          <Icon name="sparkles" />
          Today’s Pick
        </span>
        <span className="pick-time">about {pick.minutes} min</span>
      </div>

      <div className="pick-main">
        <span className="pick-icon" aria-hidden="true">
          <Icon name={pick.icon} />
        </span>
        <h2 className="pick-title" id="todays-pick-title">
          {pick.title}
        </h2>
      </div>

      <p className="pick-reason">
        <Icon name="lightbulb" />
        <span>{pick.reason}</span>
      </p>

      <div className="pick-actions">
        <Link to={pick.to} className="btn btn-primary">
          {pick.action}
          <Icon name="arrow-right" />
        </Link>
      </div>
    </article>
  );
}
