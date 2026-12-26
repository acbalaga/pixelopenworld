import type { CreatureDef, SpawnerDef } from '../../creatures/types';
import { CR_DUNGEON_SPAWNS } from '../../world/dungeons/crownSpawns';

/**
 * Spawners for the rooms of the Crown's dungeons (POW-M9-08 part B): one creature on its tile, back at the
 * next dawn once it is down.
 */
export function crDungeonSpawners(
  defs: Readonly<Record<string, CreatureDef>>,
): Record<string, SpawnerDef> {
  return Object.fromEntries(
    CR_DUNGEON_SPAWNS.map((k) => {
      const kind = `spawner.${k}`;
      const creature = `creature.${k.replace(/^crd_/, '')}`;
      if (!defs[creature]) throw new Error(`dungeon spawner ${kind}: no ${creature}`);
      return [kind, { kind, creature, cap: 1, respawn: 600, radius: 0, daily: true }];
    }),
  );
}
