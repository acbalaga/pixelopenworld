import type { RoamerDef, SpawnerDef } from '../../creatures/types';

/**
 * Greymaw, Whisperwood's field boss (regions/02-whisperwood sections 3 and 8): an old fog bear on a
 * nightly route. It sleeps out the day in a den in the old wood, sets off at dusk, rounds the deep
 * wood through the night and is back by dawn. The route runs down the middle of its walk
 * (`GREYMAW_WALK` in the region spec), a trodden track 12 tiles or more from the roads, camps and
 * stamps, so a player can watch it from the Lookout Pine and go round it. Positions are region
 * tiles, times are minutes of the 48 minute day (dusk 34, night 38 to 48).
 */
export const WHISPERWOOD_ROAMERS: Readonly<Record<string, RoamerDef>> = {
  'creature.greymaw': {
    creature: 'creature.greymaw',
    region: 'whisperwood',
    spawner: 'spawner.greymaw',
    estMinutes: 30,
    stops: [
      // The den, in the old wood east of the Lodge.
      { x: 212, y: 52, arrive: 2, leave: 34 },
      { x: 228, y: 52, arrive: 35, leave: 36 },
      { x: 228, y: 84, arrive: 37, leave: 38 },
      // The far end of the deep wood, below the Fog Ring.
      { x: 300, y: 84, arrive: 40, leave: 41 },
      { x: 196, y: 84, arrive: 44, leave: 45 },
      { x: 196, y: 52, arrive: 47, leave: 48 },
    ],
  },
};

/** Greymaw's spawner. It stands at a baked tile; the bear follows its route. */
export const WHISPERWOOD_ROAMER_SPAWNERS: Readonly<Record<string, SpawnerDef>> = {
  'spawner.greymaw': {
    kind: 'spawner.greymaw',
    creature: 'creature.greymaw',
    cap: 1,
    respawn: 1,
    radius: 0,
    daily: true,
  },
};
