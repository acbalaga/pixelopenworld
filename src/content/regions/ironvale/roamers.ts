import type { RoamerDef, SpawnerDef } from '../../creatures/types';

/** The Ashhawk Spire's top, where Cinderwing roosts at night (the m4 mini-dungeon stands under it). */
export const IRONVALE_ROOST = { x: 84, y: 76 } as const;

/**
 * Cinderwing, Ironvale's field boss (regions/04-ironvale sections 3 and 8): a quarry drake that
 * roosts on the Ashhawk Spire through the night, sets off at dawn, works the quarries and the Fells
 * through the day and is back on its roost by dusk. A player who watches its route can go round it,
 * and one with Taming 30 and a whole roast can calm it while it roosts. Positions are region tiles
 * 12 or more from the roads and stamps; times are minutes of the 48 minute day (dawn 0 to 4, day 4
 * to 34, dusk 34 to 38, night 38 to 48).
 */
export const IRONVALE_ROAMERS: Readonly<Record<string, RoamerDef>> = {
  'creature.cinderwing': {
    creature: 'creature.cinderwing',
    region: 'ironvale',
    spawner: 'spawner.cinderwing',
    estMinutes: 30,
    stops: [
      // The roost (the Ashhawk Spire, in the quarries north of the Quarry Cut) until dawn ends.
      { x: IRONVALE_ROOST.x, y: IRONVALE_ROOST.y, arrive: 0, leave: 4 },
      // Down the quarries' west side, then up over the Fells and back.
      { x: 50, y: 112, arrive: 8, leave: 12 },
      { x: 150, y: 52, arrive: 18, leave: 22 },
      { x: 240, y: 58, arrive: 27, leave: 30 },
      // Back on the roost from dusk through the night.
      { x: IRONVALE_ROOST.x, y: IRONVALE_ROOST.y, arrive: 36, leave: 48 },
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
