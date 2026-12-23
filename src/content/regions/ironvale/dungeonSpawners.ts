import type { CreatureDef, SpawnerDef } from '../../creatures/types';
import { IV_DUNGEON_SPAWNS } from '../../world/dungeons/ironvaleSpawns';

/**
 * Spawners for the rooms of Ironvale's dungeons (POW-M8-08 part B1), as Saltreach's are: one
 * creature on its tile, back at the next dawn once it is down. An `ivr_` spawner's creature rides
 * the cart on the track it stands on; an `ivu_` spawner's is a watching statue (part B2c).
 */
export function ivDungeonSpawners(
  defs: Readonly<Record<string, CreatureDef>>,
): Record<string, SpawnerDef> {
  const out: Record<string, SpawnerDef> = {};
  for (const short of IV_DUNGEON_SPAWNS) {
    const creature = `creature.${short.replace(/^iv[dru]_/, '')}`;
    if (!defs[creature]) throw new Error(`dungeon spawner ${short}: no ${creature}`);
    out[`spawner.${short}`] = {
      kind: `spawner.${short}`,
      creature,
      cap: 1,
      respawn: 600,
      radius: 0,
      daily: true,
      ...(short.startsWith('ivr_') ? { rides: true as const } : {}),
      ...(short.startsWith('ivu_') ? { unseen: true as const } : {}),
    };
  }
  return out;
}
