/**
 * What a save remembers of land that never ends (POW-M11-07, design/17, Save and phone). Of the ground
 * itself: which chests were opened, and what was opened in the rooms below, one letter pair to each. What was
 * gathered is remembered until it has grown back, as anywhere else, and nothing else is.
 */
export interface FarState {
  /** What was opened for good, by chunk: two letters to a tile (`tileCode`). */
  done: Record<string, string>;
  /** The furthest from the Continent anybody has walked, chunks. */
  furthest: number;
  /** The outposts and the places with a name that were found, by id, in the order they were. */
  seen: string[];
  /** The clues that were read, by id. */
  read: string[];
  /** Tall grass that was cut, by tile (`x,y`), and the world tick it has grown back by. */
  cut?: Record<string, number>;
  /** The kinds of land that were walked in (POW-M11-08). */
  lands?: string[];
  /** The great foes, by their land: how often each was settled, and the in-game day of the last time. One
   * that was only heard of was settled no times. */
  foes?: Record<string, { n: number; day: number }>;
  /** What stands at a few odd spots, as it was when the player came by: by block, which of two. */
  odd?: Record<string, number>;
}

export const newFarState = (): FarState => ({ done: {}, furthest: 0, seen: [], read: [] });
/** Whether there is anything in it to save. */
export const hasFar = (f: FarState | undefined): f is FarState =>
  f !== undefined &&
  (f.cut !== undefined ||
    f.lands !== undefined ||
    f.foes !== undefined ||
    f.odd !== undefined ||
    f.furthest > 0 ||
    f.seen.length > 0 ||
    f.read.length > 0 ||
    Object.keys(f.done).length > 0);

const strings = (v: unknown): string[] =>
  Array.isArray(v) ? [...new Set(v)].filter((s): s is string => typeof s === 'string') : [];

const cutOf = (v: unknown): Pick<FarState, 'cut'> => {
  if (!v || typeof v !== 'object') return {};
  const kept = Object.entries(v).filter(([k, t]) => /^-?\d+,-?\d+$/.test(k) && Number.isInteger(t));
  return kept.length > 0 ? { cut: Object.fromEntries(kept) } : {};
};

const entries = (v: unknown): [string, unknown][] =>
  v && typeof v === 'object' ? Object.entries(v) : [];
const whole = (v: unknown): v is number => Number.isInteger(v) && (v as number) >= 0;

/** What POW-M11-08 added, each left out while there is none of it. */
function laterOf(raw: FarState): Partial<FarState> {
  const lands = strings(raw.lands);
  const foes = entries(raw.foes).flatMap(([k, f]) => {
    const { n, day } = (f ?? {}) as { n?: unknown; day?: unknown };
    return whole(n) && whole(day) ? [[k, { n, day }] as const] : [];
  });
  const odd = entries(raw.odd).filter(([, n]) => n === 0 || n === 1) as [string, number][];
  return {
    ...(lands.length > 0 ? { lands } : {}),
    ...(foes.length > 0 ? { foes: Object.fromEntries(foes) } : {}),
    ...(odd.length > 0 ? { odd: Object.fromEntries(odd) } : {}),
  };
}

/** What a save holds of it, made whole. The save's own checks say whether it is true. */
export function normalFar(raw: FarState | undefined): FarState | undefined {
  if (!raw || typeof raw !== 'object') return undefined;
  const done = Object.entries(raw.done ?? {}).filter(([, v]) => typeof v === 'string');
  return {
    done: Object.fromEntries(done),
    furthest: Number.isInteger(raw.furthest) && raw.furthest > 0 ? raw.furthest : 0,
    seen: strings(raw.seen),
    read: strings(raw.read),
    ...cutOf(raw.cut),
    ...laterOf(raw),
  };
}
