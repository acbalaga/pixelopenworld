import { SPAWNS } from '../balance/world';
import { ROSTERS, type SpawnStep } from './rosters';
import type { CreatureDef, SpawnerDef } from '../creatures/types';

/**
 * The spawner kind the baker places in a zone for one creature at one step and time of day, for
 * example `spawner.zb_n_bramble_boar` (step b, by night). No time of day means all hours (`a`).
 */
export function zoneSpawnerKind(creature: string, step: SpawnStep, when?: 'day' | 'night'): string {
  const w = when === 'day' ? 'd' : when === 'night' ? 'n' : 'a';
  return `spawner.z${step}_${w}_${creature.replace(/^creature\./, '')}`;
}

/** Every spawner kind a roster's zones can hold. */
export function rosterSpawnerKinds(rosterId: string): string[] {
  const r = ROSTERS[rosterId];
  if (!r?.step) return [];
  const step = r.step;
  if (!r.night) return r.creatures.map((c) => zoneSpawnerKind(c, step));
  return [
    ...r.creatures.map((c) => zoneSpawnerKind(c, step, 'day')),
    ...r.night.map((c) => zoneSpawnerKind(c, step, 'night')),
  ];
}

/**
 * One spawner kind for every creature, step and time of day that a region's rosters with a step
 * name. A region's rosters share an id prefix (`roster.dm_`, `roster.ww_`), and `creatures` is its
 * pack's creature table: a pack or flock creature keeps a bigger group. `thieves` are creatures
 * whose spawners snatch from the bag, as the Fox Hollow foxes do (POW-M4-11).
 */
export function zoneSpawners(
  prefix: string,
  creatures: Readonly<Record<string, CreatureDef>>,
  thieves: readonly string[] = [],
): Record<string, SpawnerDef> {
  const out: Record<string, SpawnerDef> = {};
  for (const r of Object.values(ROSTERS)) {
    const step = r.step;
    if (!step || !r.id.startsWith(prefix)) continue;
    const lists: ['day' | 'night' | undefined, readonly string[]][] = r.night
      ? [
          ['day', r.creatures],
          ['night', r.night],
        ]
      : [[undefined, r.creatures]];
    for (const [when, list] of lists)
      for (const creature of list) {
        const kind = zoneSpawnerKind(creature, step, when);
        out[kind] = {
          kind,
          creature,
          cap: creatures[creature]?.pack !== undefined ? SPAWNS.packCap : SPAWNS.cap,
          respawn: SPAWNS.respawn,
          radius: SPAWNS.radius,
          step,
          // A roster with no night list spawns its day list at all hours.
          ...(when ? { when } : {}),
          ...(thieves.includes(creature) ? { steals: true as const } : {}),
        };
      }
  }
  return out;
}
