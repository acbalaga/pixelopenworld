import type { RoamerDef, RoamStop, SpawnerDef } from '../../creatures/types';

/** Underwhite's drift in avalanche valley, where it lies from dawn to dusk. */
export const FROST_BURROW = { x: 312, y: 243 } as const;

/** Its way round under the snow after dark and back, in region tiles: open ground the whole way. */
const OUT: readonly (readonly [number, number])[] = [
  [FROST_BURROW.x, FROST_BURROW.y],
  [306, 265],
  [280, 274],
  [270, 300],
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
 * Underwhite, Frostspine's field boss (regions/06-frostspine sections 3 and 8). It lies in its drift by
 * day, sets off at dusk, works down the valley to the pasture's edge and the herds and is back by dawn. Times are minutes
 * of the 48 minute day (dawn 0 to 4, day 4 to 34, dusk 34 to 38, night 38 to 48).
 */
export const FROST_ROAMERS: Readonly<Record<string, RoamerDef>> = {
  'creature.underwhite': {
    creature: 'creature.underwhite',
    region: 'frostspine',
    spawner: 'spawner.underwhite',
    estMinutes: 30,
    stops: [
      { ...FROST_BURROW, arrive: 0, leave: 34 },
      ...along(OUT, 34, 39),
      { x: FAR[0], y: FAR[1], arrive: 39, leave: 42 },
      ...along([...OUT].reverse(), 42, 47),
      { ...FROST_BURROW, arrive: 47, leave: 48 },
    ],
  },
};

/** Where the Rimeback comes up from the south: open pasture, clear of the road and the huts. */
export const RIMEBACK_PASTURE = { x: 240, y: 308 } as const;

/** Underwhite's spawner, which stands in the drift while the pike follows its route, and the Rimeback's. */
export const FROST_ROAMER_SPAWNERS: Readonly<Record<string, SpawnerDef>> = {
  'spawner.underwhite': {
    kind: 'spawner.underwhite',
    creature: 'creature.underwhite',
    cap: 1,
    respawn: 1,
    radius: 0,
    daily: true,
  },
  'spawner.fs_rimeback': {
    kind: 'spawner.fs_rimeback',
    creature: 'creature.pasture_rimeback',
    cap: 1,
    respawn: 900,
    radius: 0,
    step: 'a',
    daily: true,
  },
};
