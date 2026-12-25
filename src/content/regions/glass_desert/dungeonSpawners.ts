import type { CreatureDef, SpawnerDef } from '../../creatures/types';
import { GD_DUNGEON_SPAWNS } from '../../world/dungeons/glassDesertSpawns';

/**
 * Spawners for the rooms of the Glass Desert's dungeons (POW-M9-07 part A): one creature on its tile,
 * back at the next dawn once it is down.
 */
export function gdDungeonSpawners(
  defs: Readonly<Record<string, CreatureDef>>,
): Record<string, SpawnerDef> {
  return Object.fromEntries(
    GD_DUNGEON_SPAWNS.map((k) => {
      const kind = `spawner.${k}`;
      const creature = `creature.${k.replace(/^gdd_/, '')}`;
      if (!defs[creature]) throw new Error(`dungeon spawner ${kind}: no ${creature}`);
      return [kind, { kind, creature, cap: 1, respawn: 600, radius: 0, daily: true }];
    }),
  );
}
