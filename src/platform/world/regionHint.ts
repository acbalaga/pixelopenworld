/**
 * Which region to start in (POW-M8-10 part A). The save says where the avatar stands, but the
 * region's content and map have to be fetched before the save is read, so the last region played
 * is also kept as a plain hint. It is only a hint: a save that disagrees wins, and the game reloads
 * once into the save's region. A crossing leaves a second, one-time note for the page it reloads
 * into, so that start goes straight back into the world under a travel card.
 */
const HINT = 'pow.region';
const CROSSING = 'pow.crossing';
const RETRY = 'pow.regionRetry';

const safe = <T>(f: () => T, fallback: T): T => {
  try {
    return f();
  } catch {
    return fallback;
  }
};

const valid = (r: string | null): r is string => !!r && /^[a-z][a-z0-9_]*$/.test(r);

/** The region played last, or null. */
export const regionHint = (): string | null =>
  safe(() => {
    const r = localStorage.getItem(HINT);
    return valid(r) ? r : null;
  }, null);

export const setRegionHint = (region: string): void =>
  safe(() => localStorage.setItem(HINT, region), undefined);

/** Notes, for the page about to load, that it starts after a crossing into `region`. */
export const markCrossing = (region: string): void =>
  safe(() => sessionStorage.setItem(CROSSING, region), undefined);

/** The region a crossing just led into, once: reading it clears it. */
export const takeCrossing = (): string | null =>
  safe(() => {
    const r = sessionStorage.getItem(CROSSING);
    sessionStorage.removeItem(CROSSING);
    return valid(r) ? r : null;
  }, null);

/**
 * True the first time a boot finds the save in another region than it started in, so it reloads
 * there once; false if it already tried, so a broken hint can never loop.
 */
export const mayRetryRegion = (): boolean =>
  safe(() => {
    if (sessionStorage.getItem(RETRY)) {
      sessionStorage.removeItem(RETRY);
      return false;
    }
    sessionStorage.setItem(RETRY, '1');
    return true;
  }, false);

/** Forgets the retry mark once a start has gone into the right region. */
export const clearRegionRetry = (): void => safe(() => sessionStorage.removeItem(RETRY), undefined);
