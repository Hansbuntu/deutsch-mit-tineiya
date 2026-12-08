// Offline support: registers the service worker (src/service-worker.js,
// built to dist/sw.js) and lets the learner save every pronunciation clip
// ahead of time. Production builds only — in dev there is no sw.js.

/** Must match AUDIO_CACHE in src/service-worker.js. */
const AUDIO_CACHE = 'audio-v1';
const CONCURRENCY = 6;

export function offlineSupported(): boolean {
  return import.meta.env.PROD && 'serviceWorker' in navigator && 'caches' in window;
}

export function registerServiceWorker() {
  if (!offlineSupported()) return;
  const start = () => { void getRegistration().catch(() => {}); };
  if (document.readyState === 'complete') start();
  else window.addEventListener('load', start, { once: true });
}

let registrationPromise: Promise<ServiceWorkerRegistration> | undefined;
let waitingWorker: ServiceWorker | null = null;
const updateListeners = new Set<() => void>();

function syncWaiting(registration: ServiceWorkerRegistration) {
  // A first install has no existing version to replace.
  const next = registration.active ? registration.waiting : null;
  if (next === waitingWorker) return;
  waitingWorker = next;
  updateListeners.forEach((listener) => listener());
}

function getRegistration() {
  registrationPromise ??= navigator.serviceWorker
    .register(new URL('sw.js', document.baseURI), { updateViaCache: 'none' })
    .then((registration) => {
      const sync = () => syncWaiting(registration);
      const watchInstall = () => registration.installing?.addEventListener('statechange', sync);
      registration.addEventListener('updatefound', watchInstall);
      navigator.serviceWorker.addEventListener('controllerchange', sync);
      watchInstall();
      sync();

      const check = () => {
        if (document.visibilityState === 'visible' && navigator.onLine) {
          void checkForAppUpdate().catch(() => {});
        }
      };
      document.addEventListener('visibilitychange', check);
      window.addEventListener('online', check);
      window.addEventListener('pageshow', (event) => { if (event.persisted) check(); });
      check();
      return registration;
    })
    .catch((error: unknown) => {
      registrationPromise = undefined;
      throw error;
    });
  return registrationPromise;
}

export const getWaitingUpdate = () => waitingWorker;

export function subscribeToUpdates(listener: () => void) {
  updateListeners.add(listener);
  return () => {
    updateListeners.delete(listener);
  };
}

let checkInProgress: Promise<boolean> | undefined;

export function checkForAppUpdate() {
  checkInProgress ??= (async () => {
    const registration = await getRegistration();
    if (!registration.waiting) {
      if (!navigator.onLine) throw new Error('Offline');
      await registration.update();
    }
    const worker = registration.installing;
    if (worker) {
      await new Promise<void>((resolve, reject) => {
        const timeout = window.setTimeout(() => finish(new Error('Update download timed out')), 30000);
        const finish = (error?: Error) => {
          window.clearTimeout(timeout);
          worker.removeEventListener('statechange', stateChanged);
          if (error) reject(error);
          else resolve();
        };
        const stateChanged = () => {
          if (worker.state === 'redundant') finish(new Error('Update could not install'));
          else if (worker.state !== 'installing') finish();
        };
        worker.addEventListener('statechange', stateChanged);
        stateChanged();
      });
    }
    syncWaiting(registration);
    return waitingWorker !== null;
  })().finally(() => { checkInProgress = undefined; });
  return checkInProgress;
}

/** Switch to the downloaded version and reload after it takes control. */
export async function applyUpdate() {
  const registration = await getRegistration();
  const worker = registration.waiting;
  if (worker) {
    await new Promise<void>((resolve, reject) => {
      const workers = navigator.serviceWorker;
      const switched = () => {
        if (workers.controller !== worker) return;
        cleanup();
        resolve();
      };
      const cleanup = () => {
        window.clearTimeout(timeout);
        workers.removeEventListener('controllerchange', switched);
      };
      const timeout = window.setTimeout(() => {
        cleanup();
        reject(new Error('Update activation timed out'));
      }, 12000);
      workers.addEventListener('controllerchange', switched);
      try {
        worker.postMessage({ type: 'SKIP_WAITING' });
      } catch (error) {
        cleanup();
        reject(error);
      }
    });
  }
  window.location.reload();
}

const clipUrl = (file: string) => new URL(`audio/${file}`, document.baseURI).href;

async function clipList(): Promise<string[]> {
  const response = await fetch(new URL('audio-manifest.json', document.baseURI).href, { cache: 'no-cache' });
  if (!response.ok) throw new Error('No audio manifest');
  return response.json() as Promise<string[]>;
}

export interface AudioStatus {
  saved: number;
  total: number;
}

/** How many of the app's clips are already saved on this device. */
export async function audioStatus(): Promise<AudioStatus | null> {
  if (!offlineSupported()) return null;
  try {
    const [files, cache] = await Promise.all([clipList(), caches.open(AUDIO_CACHE)]);
    const savedUrls = new Set((await cache.keys()).map((r) => r.url));
    return { saved: files.filter((f) => savedUrls.has(clipUrl(f))).length, total: files.length };
  } catch {
    return null;
  }
}

/** Download every clip that isn't saved yet. Resolves with the final status; stops early if `signal` aborts. */
export async function saveAllAudio(onProgress: (status: AudioStatus) => void, signal?: AbortSignal): Promise<AudioStatus> {
  const [files, cache] = await Promise.all([clipList(), caches.open(AUDIO_CACHE)]);
  const savedUrls = new Set((await cache.keys()).map((r) => r.url));
  const missing = files.filter((f) => !savedUrls.has(clipUrl(f)));
  let saved = files.length - missing.length;
  onProgress({ saved, total: files.length });

  let next = 0;
  const worker = async () => {
    while (next < missing.length && !signal?.aborted) {
      const url = clipUrl(missing[next++]);
      try {
        const response = await fetch(url, { signal });
        if (response.ok) {
          await cache.put(url, response);
          saved++;
          onProgress({ saved, total: files.length });
        }
      } catch {
        if (signal?.aborted) return;
        // one failed clip (flaky connection) shouldn't stop the rest; it'll download when played
      }
    }
  };
  await Promise.all(Array.from({ length: CONCURRENCY }, worker));
  return { saved, total: files.length };
}
