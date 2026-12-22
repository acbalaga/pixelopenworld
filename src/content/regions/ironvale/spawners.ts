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

/** The depot's shed aprons, as offsets in the rail yards' stamp (`stamps/anvilRest.ts`). */
export const DEPOT_RAT_SPOTS: readonly { x: number; y: number }[] = [
  { x: 28, y: 34 },
  { x: 41, y: 34 },
];
