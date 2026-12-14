import type { CreatureDef, SpawnerDef } from '../../creatures/types';
import { WW_DUNGEON_SPAWNS } from '../../world/dungeons/whisperwoodSpawns';

/**
 * Spawners for the rooms of Whisperwood's dungeons (POW-M8-03 part B), as Dawnmeadow's are: one
 * creature on its tile, back at the next dawn once it is down. A room's group is several singles,
 * so a dungeon room is not counted as one of the outside's packs by the fight-sim. The kinds are listed in `world/dungeons/whisperwoodSpawns`.
 */
/** Dungeon spawners whose creatures are thieves: the Lantern Hollow cellar's squirrels (wm1). */
const THIEVES: readonly string[] = ['wdg_nutcache_squirrel'];

export function wwDungeonSpawners(
  defs: Readonly<Record<string, CreatureDef>>,
): Record<string, SpawnerDef> {
  const out: Record<string, SpawnerDef> = {};
  for (const short of WW_DUNGEON_SPAWNS) {
    const creature = `creature.${short.replace(/^wdg_/, '')}`;
    if (!defs[creature]) throw new Error(`dungeon spawner ${short}: no ${creature}`);
    out[`spawner.${short}`] = {
      kind: `spawner.${short}`,
      creature,
      cap: 1,
      respawn: 600,
      radius: 0,
      daily: true,
      ...(THIEVES.includes(short) ? { steals: true as const } : {}),
    };
  }
  return out;
}
