/**
 * The shell's side of startup (design/09 Startup, POW-M7-12). Runs before the game code arrives:
 * asks the browser to preload the art and the sprite table, so they download beside the game
 * chunk instead of after it, and drives the splash bar from the game's stage events.
 */
import manifestUrl from '../../baked/manifest.json?url';
import coreUrl from '../../baked/atlas-core.png?url';
// Whisperwood's creatures (POW-M8-03) have their own atlas, so the core one keeps its room.
import region2Url from '../../baked/atlas-region-2.png?url';
import uiUrl from '../../baked/atlas-ui.png?url';
import { BOOT_CELLS, BOOT_CREEP_MS, BOOT_EVENT, BOOT_STAGES, type BootStage } from '../shared/boot';

/** Preload hints for what the game fetches first. Each matches how the game later asks for it. */
export function preloadArt(): void {
  const add = (href: string, as: 'fetch' | 'image'): void => {
    const l = document.createElement('link');
    l.rel = 'preload';
    l.as = as;
    l.href = href;
    // `fetch()` is a CORS request; the hint must say so or the browser fetches twice.
    if (as === 'fetch') l.crossOrigin = 'anonymous';
    document.head.appendChild(l);
  };
  add(manifestUrl, 'fetch');
  // Only what the game reads at once. The panel frames are drawn only when a panel opens, and a
  // preload unused for a few seconds is a console warning.
  for (const u of [coreUrl, uiUrl, region2Url]) add(u, 'image');
}

/** Lights the bar to `stage`. Stages only move forward. */
function light(splash: HTMLElement, stage: BootStage): void {
  const n = BOOT_CELLS[stage];
  const had = Number(splash.dataset.cells ?? '0');
  if (n <= had) return;
  splash.dataset.cells = String(n);
  splash.querySelectorAll('.boot-bar i').forEach((c, i) => c.classList.toggle('on', i < n));
}

/** Fades the splash out and removes it. With reduced motion it goes at once. */
export function dropSplash(): void {
  const splash = document.getElementById('boot-splash');
  if (!splash || splash.classList.contains('boot-done')) return;
  light(splash, 'title');
  splash.classList.add('boot-done');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduced) splash.remove();
  else window.setTimeout(() => splash.remove(), 220);
}

/** Wires the splash to the game's stage events. `title` drops it. */
export function startSplash(): void {
  const splash = document.getElementById('boot-splash');
  if (!splash) return;
  light(splash, 'shell');
  // The game code is the long wait on a slow line. The bar creeps a cell at a time while it
  // downloads, but never reaches the cell that means the code is here.
  const creep = window.setInterval(() => {
    const had = Number(splash.dataset.cells ?? '0');
    if (had >= BOOT_CELLS.code - 1 || splash.classList.contains('boot-failed')) {
      window.clearInterval(creep);
      return;
    }
    splash.dataset.cells = String(had + 1);
    splash.querySelectorAll('.boot-bar i').forEach((c, i) => c.classList.toggle('on', i <= had));
  }, BOOT_CREEP_MS);
  // Safety net: the moment the game puts any screen into its UI layer, the splash goes, even on a
  // path that forgot to report. A splash over a screen would leave the player unable to tap it.
  const watch = new MutationObserver(() => {
    if (!splash.isConnected || splash.classList.contains('boot-done')) watch.disconnect();
    else if (document.querySelector('#ui-root > :not([hidden])')) {
      watch.disconnect();
      dropSplash();
    }
  });
  watch.observe(document.body, { childList: true, subtree: true });
  document.addEventListener(BOOT_EVENT, (e) => {
    const stage = (e as CustomEvent<unknown>).detail;
    if (!(BOOT_STAGES as readonly unknown[]).includes(stage)) return;
    if (stage === 'title') dropSplash();
    else light(splash, stage as BootStage);
  });
}

/** The game code could not be fetched: the bar turns red and a reload button shows. */
export function failSplash(): void {
  const splash = document.getElementById('boot-splash');
  if (!splash) return;
  splash.classList.add('boot-failed');
  const retry = document.getElementById('boot-retry');
  if (retry) {
    retry.hidden = false;
    retry.addEventListener('click', () => location.reload());
    retry.focus();
  }
}
