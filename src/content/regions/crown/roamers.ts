import type { RoamerDef, SpawnerDef } from '../../creatures/types';

/** Where Overcast lies, low over the top of the storm rim, from dawn to dusk. */
export const OVERCAST_REST_AT = { x: 56, y: 33 } as const;

/** Its round after dark: over the storm rim and back, a slow lap, seen first as a shadow. */
export const OVERCAST_ROUND: readonly (readonly [number, number, number])[] = [
  [46, 44, 36.5],
  [66, 47, 39.5],
  [39, 43, 43],
  [50, 45, 44.5],
];

/**
 * Overcast, the Crown's field boss (regions/08 "Creatures"). Times are minutes of the 48 minute day
 * (dawn 0 to 4, day 4 to 34, dusk 34 to 38, night 38 to 48).
 */
export const CROWN_ROAMERS: Readonly<Record<string, RoamerDef>> = {
  'creature.overcast': {
    creature: 'creature.overcast',
    region: 'crown',
    spawner: 'spawner.overcast',
    estMinutes: 30,
    stops: [
      { ...OVERCAST_REST_AT, arrive: 0, leave: 34.5 },
      ...OVERCAST_ROUND.map(([x, y, at]) => ({ x, y, arrive: at, leave: at })),
      { ...OVERCAST_REST_AT, arrive: 46, leave: 48 },
    ],
  },
};

export const CROWN_ROAMER_SPAWNERS: Readonly<Record<string, SpawnerDef>> = {
  'spawner.overcast': {
    kind: 'spawner.overcast',
    creature: 'creature.overcast',
    cap: 1,
    respawn: 1,
    radius: 0,
    daily: true,
  },
};
