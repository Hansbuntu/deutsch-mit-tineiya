import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Icon } from './Icon';
import { pickForThisVisit, rememberShown, type TodayPick } from '../lib/recommend';

/**
 * The recommended thing to do, picked from the learner's own patterns. It stays the
 * same for this visit (going back to Home doesn't reshuffle it).
 */
export function TodaysPick({ ranked: latest, todayISO, path }: {
  ranked: TodayPick[]; todayISO: string; path?: { pick: TodayPick; label: string };
}) {
  // Freeze the ranking for this view: recording a pick as shown lowers its score, and a
  // re-ranked list would otherwise swap the card out from under the learner.
  const [pick] = useState(() => {
    if (path) return path.pick;
    const keptId = pickForThisVisit();
    const kept = latest.find((p) => p.id === keptId);
    if (kept && (!latest[0]?.due || kept.due)) return kept;
    if (latest[0]) rememberShown(latest[0].id, todayISO);
    return latest[0];
  });

  const selected = path?.pick ?? pick;
  if (!selected) return null;

  return (
    <article className="pick-card" aria-labelledby="todays-pick-title">
      <div className="pick-head">
        <span className="pick-label">
          <Icon name="sparkles" />
          {path?.label ?? 'Today’s Pick'}
        </span>
        <span className="pick-time">about {selected.minutes} min</span>
      </div>

      <div className="pick-main">
        <span className="pick-icon" aria-hidden="true">
          <Icon name={selected.icon} />
        </span>
        <h2 className="pick-title" id="todays-pick-title">
          {selected.title}
        </h2>
      </div>

      <p className="pick-reason">
        <Icon name="lightbulb" />
        <span>{selected.reason}</span>
      </p>

      <div className="pick-actions">
        <Link to={selected.to} className="btn btn-primary">
          {selected.action}
          <Icon name="arrow-right" />
        </Link>
      </div>
    </article>
  );
}
