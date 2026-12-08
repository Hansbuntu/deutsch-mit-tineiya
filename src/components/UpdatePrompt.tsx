import { useState, useSyncExternalStore } from 'react';
import { Icon } from './Icon';
import { applyUpdate, checkForAppUpdate, getWaitingUpdate, offlineSupported, subscribeToUpdates } from '../lib/offline';

function UpdateButton({ onError }: { onError: (failed: boolean) => void }) {
  const [applying, setApplying] = useState(false);

  const update = async () => {
    setApplying(true);
    onError(false);
    try {
      await applyUpdate();
    } catch {
      onError(true);
    } finally {
      setApplying(false);
    }
  };

  return (
    <button type="button" className="btn btn-primary" onClick={update} disabled={applying}>
      <Icon name="refresh" />
      {applying ? 'Updating…' : 'Update now'}
    </button>
  );
}

export function UpdatePrompt() {
  const worker = useSyncExternalStore(subscribeToUpdates, getWaitingUpdate);
  const [dismissed, setDismissed] = useState<ServiceWorker | null>(null);
  const [failed, setFailed] = useState(false);

  if (!worker || worker === dismissed) return null;
  return (
    <div className="update-toast">
      <p role="status">{failed ? 'The update couldn’t open. Try again.' : 'App update ready'}</p>
      <div className="update-actions">
        <UpdateButton onError={setFailed} />
        <button type="button" className="btn btn-ghost" onClick={() => { setDismissed(worker); setFailed(false); }}>Later</button>
      </div>
    </div>
  );
}

export function AppUpdates() {
  const worker = useSyncExternalStore(subscribeToUpdates, getWaitingUpdate);
  const [status, setStatus] = useState<'idle' | 'checking' | 'current' | 'check-error' | 'update-error'>('idle');

  if (!offlineSupported()) return null;

  const check = async () => {
    setStatus('checking');
    try {
      setStatus(await checkForAppUpdate() ? 'idle' : 'current');
    } catch {
      setStatus('check-error');
    }
  };

  const message = status === 'update-error' ? 'The update couldn’t open. Try again.'
    : worker ? 'A new version is ready to install.'
    : status === 'checking' ? 'Looking for a new version…'
    : status === 'current' ? 'You’re up to date.'
    : status === 'check-error' ? 'Couldn’t check for updates. Reconnect and try again.'
    : 'Check for a new version of this app.';

  return (
    <section className="section" aria-labelledby="app-updates-title">
      <div className="surface offline-card">
        <span className="offline-icon"><Icon name="refresh" /></span>
        <div className="offline-copy">
          <h2 className="offline-title" id="app-updates-title">App updates</h2>
          <p className="offline-sub" role="status">{message}</p>
        </div>
        {worker ? <UpdateButton onError={(failed) => setStatus(failed ? 'update-error' : 'idle')} /> : (
          <button type="button" className="btn btn-ghost" onClick={check} disabled={status === 'checking'}>
            Check for updates
          </button>
        )}
      </div>
    </section>
  );
}
