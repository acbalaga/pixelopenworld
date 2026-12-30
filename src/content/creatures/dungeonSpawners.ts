import type { CreatureDef, SpawnerDef } from './types';

/**
 * Spawners for the rooms of a region's dungeons: one creature on its tile, back at the next dawn once
 * it is down. A kind is a prefix and the creature's name (`crd_echo` spawns `creature.echo`). `more`
 * adds what a few of them do differently.
 */
export function dungeonSpawners(
  kinds: readonly string[],
  defs: Readonly<Record<string, CreatureDef>>,
  more: (kind: string) => Partial<SpawnerDef> = () => ({}),
): Record<string, SpawnerDef> {
  return Object.fromEntries(
    kinds.map((k) => {
      const kind = `spawner.${k}`;
      const creature = `creature.${k.replace(/^[a-z]+_/, '')}`;
      if (!defs[creature]) throw new Error(`dungeon spawner ${kind}: no ${creature}`);
      return [kind, { kind, creature, cap: 1, respawn: 600, radius: 0, daily: true, ...more(k) }];
    }),
  );
}
