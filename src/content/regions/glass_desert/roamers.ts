import type { RoamerDef, RoamStop, SpawnerDef } from '../../creatures/types';

/** Where Manyfold lies folded on the glass from dawn to dusk. */
export const MANYFOLD_REST = { x: 336, y: 116 } as const;

/** Its round after dark: up the flats east of the Burning Glass, back, and out toward the dunes. */
export const MANYFOLD_ROUND: readonly (readonly [number, number])[] = [
  [MANYFOLD_REST.x, MANYFOLD_REST.y],
  [334, 72],
  [332, 108],
  [308, 119],
  [MANYFOLD_REST.x, MANYFOLD_REST.y],
];

/** Stops along the round from minute `from` to `to`, timed by distance. */
function round(from: number, to: number): RoamStop[] {
  const len = (i: number): number =>
    Math.hypot(
      MANYFOLD_ROUND[i]![0] - MANYFOLD_ROUND[i - 1]![0],
      MANYFOLD_ROUND[i]![1] - MANYFOLD_ROUND[i - 1]![1],
    );
  let total = 0;
  for (let i = 1; i < MANYFOLD_ROUND.length; i++) total += len(i);
  let run = 0;
  const out: RoamStop[] = [];
  for (let i = 1; i < MANYFOLD_ROUND.length - 1; i++) {
    run += len(i);
    const at = Math.round((from + ((to - from) * run) / total) * 100) / 100;
    out.push({ x: MANYFOLD_ROUND[i]![0], y: MANYFOLD_ROUND[i]![1], arrive: at, leave: at });
  }
  return out;
}

/**
 * Manyfold, the Glass Desert's field boss (regions/07). Times are minutes of the 48 minute day (dawn 0
 * to 4, day 4 to 34, dusk 34 to 38, night 38 to 48).
 */
export const DESERT_ROAMERS: Readonly<Record<string, RoamerDef>> = {
  'creature.manyfold': {
    creature: 'creature.manyfold',
    region: 'glass_desert',
    spawner: 'spawner.manyfold',
    estMinutes: 30,
    stops: [
      { ...MANYFOLD_REST, arrive: 0, leave: 35 },
      ...round(35, 47),
      { ...MANYFOLD_REST, arrive: 47, leave: 48 },
    ],
  },
};

export const DESERT_ROAMER_SPAWNERS: Readonly<Record<string, SpawnerDef>> = {
  'spawner.manyfold': {
    kind: 'spawner.manyfold',
    creature: 'creature.manyfold',
    cap: 1,
    respawn: 1,
    radius: 0,
    daily: true,
  },
};
