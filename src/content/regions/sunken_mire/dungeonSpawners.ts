import type { CreatureDef, SpawnerDef } from '../../creatures/types';
import { SM_DUNGEON_SPAWNS, SM_ROUND_SPAWNS } from '../../world/dungeons/sunkenMireSpawns';

/**
 * Spawners for the rooms of Sunken Mire's dungeons (POW-M9-03 part A): one creature on its tile,
 * back at the next dawn once it is down. The Row Sentries of the Quiet Rows each walk a round.
 */
export function smDungeonSpawners(
  defs: Readonly<Record<string, CreatureDef>>,
): Record<string, SpawnerDef> {
  const one = (kind: string, creature: string): SpawnerDef => {
    if (!defs[creature]) throw new Error(`dungeon spawner ${kind}: no ${creature}`);
    return { kind, creature, cap: 1, respawn: 600, radius: 0, daily: true };
  };
  return Object.fromEntries(
    [
      ...SM_DUNGEON_SPAWNS.map((k) => one(`spawner.${k}`, `creature.${k.replace(/^smd_/, '')}`)),
      ...SM_ROUND_SPAWNS.map((r) => ({ ...one(r.kind, 'creature.row_sentry'), round: r.round })),
    ].map((s) => [s.kind, s]),
  );
}
