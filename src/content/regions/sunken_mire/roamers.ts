import type { RoamerDef, RoamStop, SpawnerDef } from '../../creatures/types';

/** Gulper's wallow in the quaking bog, where it lies from dawn to dusk. */
export const GULPER_WALLOW = { x: 46, y: 258 } as const;

/** Its way out over the bog after dark and back, in region tiles: open ground the whole way. */
const OUT: readonly (readonly [number, number])[] = [
  [GULPER_WALLOW.x, GULPER_WALLOW.y],
  [51, 289],
  [55, 293],
  [62, 293],
  [66, 298],
  [112, 300],
];

/** Stops along `legs` from minute `from` to `to`, timed by distance, with no wait between. */
function along(legs: readonly (readonly [number, number])[], from: number, to: number): RoamStop[] {
  const len = (i: number): number =>
    Math.hypot(legs[i]![0] - legs[i - 1]![0], legs[i]![1] - legs[i - 1]![1]);
  let total = 0;
  for (let i = 1; i < legs.length; i++) total += len(i);
  let run = 0;
  const out: RoamStop[] = [];
  for (let i = 1; i < legs.length - 1; i++) {
    run += len(i);
    const at = Math.round((from + ((to - from) * run) / total) * 100) / 100;
    out.push({ x: legs[i]![0], y: legs[i]![1], arrive: at, leave: at });
  }
  return out;
}

const FAR = OUT[OUT.length - 1]!;

/**
 * Gulper, Sunken Mire's field boss (regions/05-sunken-mire sections 3 and 8): a bullfrog the size of
 * a hut. It lies in its wallow by day, sets off at dusk, works the bog through the night and is back
 * by dawn. Times are minutes of the 48 minute day (dawn 0 to 4, day 4 to 34, dusk 34 to 38, night 38
 * to 48).
 */
export const MIRE_ROAMERS: Readonly<Record<string, RoamerDef>> = {
  'creature.gulper': {
    creature: 'creature.gulper',
    region: 'sunken_mire',
    spawner: 'spawner.gulper',
    estMinutes: 30,
    stops: [
      { ...GULPER_WALLOW, arrive: 0, leave: 34 },
      ...along(OUT, 34, 39),
      { x: FAR[0], y: FAR[1], arrive: 39, leave: 42 },
      ...along([...OUT].reverse(), 42, 47),
      { ...GULPER_WALLOW, arrive: 47, leave: 48 },
    ],
  },
};

/** Gulper's spawner. It stands in the wallow; the frog follows its route. */
export const MIRE_ROAMER_SPAWNERS: Readonly<Record<string, SpawnerDef>> = {
  'spawner.gulper': {
    kind: 'spawner.gulper',
    creature: 'creature.gulper',
    cap: 1,
    respawn: 1,
    radius: 0,
    daily: true,
  },
};
