import type { CreatureDef, SpawnerDef } from '../../creatures/types';
import { WW_DUNGEON_SPAWNS } from '../../world/dungeons/whisperwoodSpawns';

/**
 * Spawners for the rooms of Whisperwood's dungeons (POW-M8-03 part B), as Dawnmeadow's are: one
 * creature on its tile, or a pack of three within a short reach, back at the next dawn once all are
 * down. The kinds are listed in `world/dungeons/whisperwoodSpawns`.
 */
/** Dungeon spawners whose creatures are thieves: the Lantern Hollow cellar's squirrels (wm1). */
const THIEVES: readonly string[] = ['wdg_nutcache_squirrel'];

export function wwDungeonSpawners(
  defs: Readonly<Record<string, CreatureDef>>,
): Record<string, SpawnerDef> {
  const out: Record<string, SpawnerDef> = {};
  for (const short of WW_DUNGEON_SPAWNS) {
    const m = /^(wdgp?)_(.+)$/.exec(short) as RegExpExecArray;
    const creature = `creature.${m[2]}`;
    if (!defs[creature]) throw new Error(`dungeon spawner ${short}: no ${creature}`);
    const pack = m[1] === 'wdgp';
    out[`spawner.${short}`] = {
      kind: `spawner.${short}`,
      creature,
      cap: pack ? 3 : 1,
      respawn: 600,
      radius: pack ? 40 : 0,
      daily: true,
      ...(THIEVES.includes(short) ? { steals: true as const } : {}),
    };
  }
  return out;
}
