import type { RoamerDef, RoamStop, SpawnerDef } from '../../creatures/types';

/** The Ashhawk Spire's top, where Cinderwing roosts at night (the m4 mini-dungeon stands under it). */
export const IRONVALE_ROOST = { x: 84, y: 76 } as const;
/** The minute of the day Cinderwing leaves its roost: the end of dawn. */
export const ROOST_LEAVES = 4;

/**
 * Cinderwing's way out from the roost and back, in region tiles: open ground 12 or more from every
 * road, wall and stamp, joined by straight legs that keep to it (the bake checks every half minute
 * of the day). Ironvale's rock leaves one such stretch near the Spire, east across the quarry flats.
 */
const OUT: readonly (readonly [number, number])[] = [
  [IRONVALE_ROOST.x, IRONVALE_ROOST.y],
  [83, 71],
  [84, 70],
  [88, 70],
  [88, 73],
  [98, 73],
  [98, 69],
  [114, 71],
  [115, 72],
  [123, 71],
  [123, 63],
  [125, 57],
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

/**
 * Cinderwing, Ironvale's field boss (regions/04-ironvale sections 3 and 8): a quarry drake that
 * roosts on the Ashhawk Spire through the night, sets off at dawn, works the quarry flats east of
 * the Spire through the day and is back on its roost by dusk. A player who watches its route can go
 * round it, and one with Taming 30 and a whole roast can calm it while it roosts. Times are minutes
 * of the 48 minute day (dawn 0 to 4, day 4 to 34, dusk 34 to 38, night 38 to 48).
 */
export const IRONVALE_ROAMERS: Readonly<Record<string, RoamerDef>> = {
  'creature.cinderwing': {
    creature: 'creature.cinderwing',
    region: 'ironvale',
    spawner: 'spawner.cinderwing',
    estMinutes: 30,
    stops: [
      // The roost until dawn ends.
      { x: IRONVALE_ROOST.x, y: IRONVALE_ROOST.y, arrive: 0, leave: ROOST_LEAVES },
      // Out across the flats, a long stay at the far end, and back.
      ...along(OUT, 4, 16),
      { x: 125, y: 57, arrive: 16, leave: 22 },
      ...along([...OUT].reverse(), 22, 34),
      // Back on the roost from dusk through the night.
      { x: IRONVALE_ROOST.x, y: IRONVALE_ROOST.y, arrive: 34, leave: 48 },
    ],
  },
};

/** Cinderwing's spawner. It stands on its roost; the drake follows its route. */
export const IRONVALE_ROAMER_SPAWNERS: Readonly<Record<string, SpawnerDef>> = {
  'spawner.cinderwing': {
    kind: 'spawner.cinderwing',
    creature: 'creature.cinderwing',
    cap: 1,
    respawn: 1,
    radius: 0,
    daily: true,
  },
};
