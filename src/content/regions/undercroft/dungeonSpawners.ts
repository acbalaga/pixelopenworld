import type { CreatureDef, SpawnerDef } from '../../creatures/types';
import { UC_DUNGEON_SPAWNS } from '../../world/dungeons/undercroftSpawns';

/**
 * Spawners for the Undercroft's rooms (POW-M9-09): one creature on its tile, back at the next dawn once it is
 * down. A cellar has more than one rat.
 */
export function ucDungeonSpawners(
  defs: Readonly<Record<string, CreatureDef>>,
): Record<string, SpawnerDef> {
  return Object.fromEntries(
    UC_DUNGEON_SPAWNS.map((k) => {
      const kind = `spawner.${k}`;
      const creature = `creature.${k.replace(/^ucd_/, '')}`;
      if (!defs[creature]) throw new Error(`dungeon spawner ${kind}: no ${creature}`);
      const crew = k === 'ucd_cellar_rat' ? { cap: 3, radius: 18 } : { cap: 1, radius: 0 };
      return [kind, { kind, creature, respawn: 600, daily: true, ...crew }];
    }),
  );
}
