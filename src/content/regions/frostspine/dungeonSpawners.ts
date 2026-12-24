import type { CreatureDef, SpawnerDef } from '../../creatures/types';
import { FS_DUNGEON_SPAWNS } from '../../world/dungeons/frostspineSpawns';

/**
 * Spawners for the rooms of Frostspine's dungeons (POW-M9-05 part A): one creature on its tile, back
 * at the next dawn once it is down.
 */
export function fsDungeonSpawners(
  defs: Readonly<Record<string, CreatureDef>>,
): Record<string, SpawnerDef> {
  return Object.fromEntries(
    FS_DUNGEON_SPAWNS.map((k) => {
      const kind = `spawner.${k}`;
      const creature = `creature.${k.replace(/^fsd_/, '')}`;
      if (!defs[creature]) throw new Error(`dungeon spawner ${kind}: no ${creature}`);
      return [kind, { kind, creature, cap: 1, respawn: 600, radius: 0, daily: true }];
    }),
  );
}
