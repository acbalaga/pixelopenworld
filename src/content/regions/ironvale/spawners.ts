import type { SpawnerDef } from '../../creatures/types';

/**
 * Tunnel Rats come only from the cart depot's sheds (regions/04-ironvale section 3), at all hours.
 * The spawners stand on the slate apron in front of the shed doors, inside the rail yards' stamp,
 * so they are authored placements and not held to the zone clearance rule.
 */
export const IRONVALE_SHED_SPAWNERS: Readonly<Record<string, SpawnerDef>> = {
  'spawner.iv_depot_rats': {
    kind: 'spawner.iv_depot_rats',
    creature: 'creature.tunnel_rat',
    cap: 3,
    respawn: 900,
    radius: 24,
    step: 'a',
  },
};

/** Where the Rimeback stands: open ground on the high pass approach, clear of both roads. */
export const IRONVALE_PASS = { x: 163, y: 53 } as const;

/**
 * The Rimeback (regions/04-ironvale section 3): one tier 5 visitor on the high pass approach, at
 * all hours, back the next day. Its zone's roster names it too, but the pass is so narrow that no
 * zone spot fits there, so it was never placed and "What Came Down the Pass" could not be done
 * (POW-M8-30).
 */
export const IRONVALE_PASS_SPAWNERS: Readonly<Record<string, SpawnerDef>> = {
  'spawner.rimeback': {
    kind: 'spawner.rimeback',
    creature: 'creature.rimeback',
    cap: 1,
    respawn: 900,
    radius: 0,
    step: 'c',
    daily: true,
  },
};
