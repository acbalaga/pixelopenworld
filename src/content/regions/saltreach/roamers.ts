import type { RoamerDef, SpawnerDef } from '../../creatures/types';

/**
 * Kingclaw, Saltreach's field boss (regions/03-saltreach sections 3 and 8): a saltcrab the size of a
 * fishing boat that walks the tide line from the salt pans to the dunes at every low tide and digs
 * in at high tide. The tide is the clock, not the hour: the line is walked evenly across the first
 * four fifths of each low-tide window (`TIDE_WALK_SHARE`), and it waits at the dunes end for the
 * rest. At high tide its spawner is out of its hours and it is gone from the sand (`tide: 'low'`).
 * Positions are region tiles on bare sand 12 or more tiles from the roads, stamps and docks.
 */
export const SALTREACH_ROAMERS: Readonly<Record<string, RoamerDef>> = {
  'creature.kingclaw': {
    creature: 'creature.kingclaw',
    region: 'saltreach',
    spawner: 'spawner.kingclaw',
    estMinutes: 30,
    tide: true,
    stops: [
      { x: 112, y: 200, arrive: 0, leave: 0 },
      { x: 70, y: 238, arrive: 0, leave: 0 },
    ],
  },
};

/** Kingclaw's spawner. It stands at a baked tile; the crab follows the tide line. */
export const SALTREACH_ROAMER_SPAWNERS: Readonly<Record<string, SpawnerDef>> = {
  'spawner.kingclaw': {
    kind: 'spawner.kingclaw',
    creature: 'creature.kingclaw',
    cap: 1,
    respawn: 1,
    radius: 0,
    daily: true,
    tide: 'low',
  },
};
