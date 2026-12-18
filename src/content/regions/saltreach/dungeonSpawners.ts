import type { CreatureDef, SpawnerDef } from '../../creatures/types';
import { SR_DUNGEON_SPAWNS } from '../../world/dungeons/saltreachSpawns';

/**
 * Spawners for the rooms of Saltreach's dungeons (POW-M8-06 part B1), as Whisperwood's are: one
 * creature on its tile, back at the next dawn once it is down. A `sdw_` spawner stands in a room
 * the tide floods and holds back until the water is out, so nothing is placed underwater.
 */
export function srDungeonSpawners(
  defs: Readonly<Record<string, CreatureDef>>,
): Record<string, SpawnerDef> {
  const out: Record<string, SpawnerDef> = {};
  for (const short of SR_DUNGEON_SPAWNS) {
    const creature = `creature.${short.replace(/^sd[gw]_/, '')}`;
    if (!defs[creature]) throw new Error(`dungeon spawner ${short}: no ${creature}`);
    out[`spawner.${short}`] = {
      kind: `spawner.${short}`,
      creature,
      cap: 1,
      respawn: 600,
      radius: 0,
      daily: true,
      ...(creature === 'creature.gull_raider' ? { steals: true as const } : {}),
      ...(short.startsWith('sdw_') ? { tide: 'low' as const } : {}),
    };
  }
  return out;
}
