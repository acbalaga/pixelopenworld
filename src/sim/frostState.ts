import { DESERT } from '../content/balance/desert';

/** What Frostspine saves (POW-M9-04): how cold the avatar is, and best sled times. Kept apart so the state module can load it. */
export interface FrostState {
  /** The cold gauge, 0 to `FROST.cold.full`. */
  cold: number;
  /** World tick until which a tonic keeps the cold off, and at which a hand warmer is hot again. */
  tonicUntil: number;
  warmerAt: number;
  /** Best time down each sled run, in ticks, by run id. */
  runs: Record<string, number>;
  /** The in-game day a run last paid Athletics, by run id. */
  paid: Record<string, number>;
  /** Drinks left in the water skin (POW-M9-06). */
  skin: number;
}

export const newFrost = (): FrostState => ({
  cold: 0,
  tonicUntil: 0,
  warmerAt: 0,
  runs: {},
  paid: {},
  skin: 0,
});

const count = (n: unknown): number =>
  typeof n === 'number' && Number.isFinite(n) && n > 0 ? Math.floor(n) : 0;

function counts(raw: unknown): Record<string, number> {
  const out: Record<string, number> = {};
  if (raw && typeof raw === 'object')
    for (const [k, v] of Object.entries(raw)) if (count(v) > 0) out[k] = count(v);
  return out;
}

export function normalFrost(raw: Partial<FrostState> | undefined): FrostState {
  if (!raw || typeof raw !== 'object') return newFrost();
  return {
    cold: count(raw.cold),
    tonicUntil: count(raw.tonicUntil),
    warmerAt: count(raw.warmerAt),
    runs: counts(raw.runs),
    paid: counts(raw.paid),
    skin: Math.min(DESERT.sun.skinDrinks, count(raw.skin)),
  };
}

/** True while there is anything to save: an older save reads as it did until the player goes up there. */
export const hasFrost = (f: FrostState): boolean =>
  f.cold > 0 ||
  f.tonicUntil > 0 ||
  f.warmerAt > 0 ||
  f.skin > 0 ||
  Object.keys(f.runs).length > 0 ||
  Object.keys(f.paid).length > 0;
