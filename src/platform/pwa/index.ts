/**
 * The installable, offline side of the game (M2-05): service worker registration, the update
 * note, the storage persistence request, and what the System screen needs to explain installing.
 * Everything here is optional. A browser without a piece of it just plays.
 */

import type { AppIcon } from '../../content/ui/appIcons';
import { keepIcon, showIcon } from './icon';

export { chosenIcon } from './icon';

const VERSION_KEY = 'pow.version';
const PERSIST_KEY = 'pow.persistAsked';

let registration: ServiceWorkerRegistration | null = null;
let armUpdate: () => void = () => undefined;
const updateListeners = new Set<() => void>();

/** True when a newer version is installed and waiting. */
export function updateReady(): boolean {
  return registration?.waiting != null;
}

/** Whether there is a worker to ask. False in dev builds and browsers without service workers. */
export function updateSupported(): boolean {
  return registration !== null;
}

/**
 * Asks the server for a newer version and waits for it to install. Returns whether one is ready.
 * Offline or any failure just reports what was already known.
 */
export async function checkForUpdate(): Promise<boolean> {
  const r = registration;
  if (!r) return false;
  try {
    await r.update();
    const installing = r.installing;
    if (installing && !r.waiting) {
      await new Promise<void>((resolve) => {
        const done = (): void => {
          if (installing.state === 'installed' || installing.state === 'redundant') resolve();
        };
        installing.addEventListener('statechange', done);
        done();
      });
    }
  } catch {
    // Offline: keep what we know.
  }
  updateListeners.forEach((f) => f());
  return updateReady();
}

/**
 * Starts the waiting version now. The caller saves first. The page reloads itself when the new
 * worker takes control, and the old cache is dropped as it activates.
 */
export function applyUpdate(): void {
  const w = registration?.waiting;
  if (!w) return;
  armUpdate();
  w.postMessage({ type: 'skip-waiting' });
}

/** Calls `f` when update state may have changed. Returns an unsubscribe. */
export function onUpdateChange(f: () => void): () => void {
  updateListeners.add(f);
  return () => updateListeners.delete(f);
}

/** How far a download is. */
export interface Progress {
  have: number;
  total: number;
}

let offline: Progress | null = null;
let installing: Progress | null = null;

const changed = (): void => updateListeners.forEach((f) => f());

/** The download under way, for the title and System: a new version, or the other lands. Else null. */
export function downloading(): { what: 'update' | 'lands'; percent: number } | null {
  const part = (p: Progress): number => Math.min(99, Math.floor((p.have / p.total) * 100));
  if (installing && !updateReady()) return { what: 'update', percent: part(installing) };
  if (offline && offline.have < offline.total) return { what: 'lands', percent: part(offline) };
  return null;
}

/** How long one file may take before the worker is taken to be gone, and between tries, ms. */
const FILL_ANSWER_MS = 90_000;
const FILL_RETRY_MS = 15_000;
const FILL_TRIES = 20;

/**
 * Has the worker keep the lands a first visit left out, a file at a time (POW-M12-11), until all are
 * here. What is here stays, so a launch goes on where the last one stopped. Resolves true once
 * everything is kept, false where there is no worker or the tries run out.
 */
export async function fillOffline(): Promise<boolean> {
  if (!import.meta.env.PROD || !('serviceWorker' in navigator)) return false;
  const wait = (ms: number): Promise<null> => new Promise((r) => setTimeout(() => r(null), ms));
  const ready = await Promise.race([navigator.serviceWorker.ready, wait(FILL_ANSWER_MS)]);
  for (let failed = 0; ready?.active && failed < FILL_TRIES;) {
    const channel = new MessageChannel();
    const answer = new Promise<Progress | null>((r) => {
      channel.port1.onmessage = (e: MessageEvent<Progress | null>) => r(e.data);
    });
    ready.active.postMessage({ type: 'fill' }, [channel.port2]);
    const got = await Promise.race([answer, wait(FILL_ANSWER_MS)]);
    channel.port1.close();
    if (!got) {
      // A worker from before this message never answers: there is nothing to wait for.
      failed += offline ? 1 : FILL_TRIES / 4;
      await wait(FILL_RETRY_MS);
      continue;
    }
    failed = 0;
    offline = got;
    changed();
    if (got.have >= got.total) return true;
  }
  return false;
}

/**
 * Registers the worker in production builds. A failure changes nothing: the game plays online. On a
 * first visit it waits for `first`, what the page itself is downloading, so the two do not compete.
 */
export function registerServiceWorker(first: Promise<unknown> = Promise.resolve()): void {
  if (!import.meta.env.PROD || !('serviceWorker' in navigator)) return;
  const go = (): void => {
    navigator.serviceWorker
      .register('/sw.js')
      .then((r) => {
        registration = r;
        // A version that finished installing while this one runs is waiting for the player.
        const follow = (): void => {
          const w = r.installing;
          w?.addEventListener('statechange', () => {
            // Installed or failed: either way it is not on its way any more.
            if (w.state !== 'installing') installing = null;
            changed();
          });
        };
        r.addEventListener('updatefound', follow);
        // The browser may have found one on its own before this page asked.
        follow();
        updateListeners.forEach((f) => f());
      })
      .catch(() => undefined);
  };
  // After the player asks for the update, the new worker takes control and the page restarts on it.
  let updating = false;
  navigator.serviceWorker.addEventListener('controllerchange', () => {
    if (updating) location.reload();
  });
  armUpdate = () => {
    updating = true;
  };
  navigator.serviceWorker.addEventListener('message', (e: MessageEvent<unknown>) => {
    const m = e.data as ({ type?: string } & Progress) | null;
    if (m?.type !== 'installing') return;
    installing = { have: m.have, total: m.total };
    changed();
  });
  const start = (): void => {
    if (document.readyState === 'complete') go();
    else window.addEventListener('load', go, { once: true });
  };
  if (navigator.serviceWorker.controller) start();
  else void first.then(start, start);
}

/**
 * True once when this launch runs a different build than the last one the player saw. A new
 * version installs in the background and starts on the next launch, so this is where the player
 * learns it changed. Storage that is blocked reads as no change.
 */
export function takeUpdateNote(buildId: string): boolean {
  try {
    const before = localStorage.getItem(VERSION_KEY);
    localStorage.setItem(VERSION_KEY, buildId);
    return before !== null && before !== buildId;
  } catch {
    return false;
  }
}

export type Persistence = 'granted' | 'denied' | 'unsupported';

/** Whether this origin's storage is already protected from eviction. */
export async function persistenceState(): Promise<Persistence> {
  try {
    if (!navigator.storage?.persisted) return 'unsupported';
    return (await navigator.storage.persisted()) ? 'granted' : 'denied';
  } catch {
    return 'unsupported';
  }
}

/** True if the request has been made on this device before. It is made once. */
export function persistenceAsked(): boolean {
  try {
    return localStorage.getItem(PERSIST_KEY) !== null;
  } catch {
    return true;
  }
}

/** Asks the browser to keep this origin's storage, and remembers that we asked. */
export async function requestPersistence(): Promise<Persistence> {
  try {
    localStorage.setItem(PERSIST_KEY, '1');
  } catch {
    // Ask anyway.
  }
  try {
    if (!navigator.storage?.persist) return 'unsupported';
    return (await navigator.storage.persist()) ? 'granted' : 'denied';
  } catch {
    return 'unsupported';
  }
}

/** The moments to ask (tech/01): after the first Trial, or after this many seconds of play. */
export const PERSIST_AFTER_SECONDS = 15 * 60;

interface InstallEvent extends Event {
  prompt(): Promise<unknown>;
}
let deferred: InstallEvent | null = null;
const installListeners = new Set<() => void>();

/** Keeps the browser's install prompt for the System screen's button, where the browser offers one. */
export function captureInstallPrompt(): void {
  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    deferred = e as InstallEvent;
    installListeners.forEach((f) => f());
  });
  window.addEventListener('appinstalled', () => {
    deferred = null;
    installListeners.forEach((f) => f());
  });
}

/**
 * Sets the icon the game is installed with. A browser with an install dialog looks at the page
 * again when its manifest changes and offers the dialog anew, so the offer it made before is let go.
 * Where the game is installed already, Chrome asks the player before it changes the icon.
 */
export function chooseIcon(id: AppIcon): void {
  keepIcon(id);
  deferred = null;
  showIcon(id);
  installListeners.forEach((f) => f());
}

const isIos = (): boolean => {
  const ua = navigator.userAgent;
  return /iPad|iPhone|iPod/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1);
};

/** An iPhone or iPad keeps the icon the game was added with, so there is nothing to choose there. */
export function iconIsFixed(): boolean {
  return installHint() === 'installed' && isIos();
}

export type InstallHint = 'installed' | 'prompt' | 'ios' | 'other';

/** What to tell the player about installing, for this browser. iOS has no prompt API. */
export function installHint(): InstallHint {
  const standalone =
    window.matchMedia?.('(display-mode: standalone)').matches ||
    (navigator as Navigator & { standalone?: boolean }).standalone === true;
  if (standalone) return 'installed';
  if (deferred) return 'prompt';
  return isIos() ? 'ios' : 'other';
}

/** Shows the browser's install dialog, if it gave us one. */
export async function promptInstall(): Promise<void> {
  const d = deferred;
  if (!d) return;
  deferred = null;
  await d.prompt();
  installListeners.forEach((f) => f());
}

/** Calls `f` when the install state may have changed. Returns an unsubscribe. */
export function onInstallChange(f: () => void): () => void {
  installListeners.add(f);
  return () => installListeners.delete(f);
}
