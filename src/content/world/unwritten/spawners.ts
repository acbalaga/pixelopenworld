import type { SpawnerDef } from '../../creatures/types';
import { FAR_LIFE } from '../../balance/unwritten';
import { FAR_TWISTS, type FarTwist } from './twists';

/**
 * The spawners of made land (POW-M11-03). There are too many kinds to list, so a kind says what it is, and
 * is read when it is met: `spawner.far_9_2_rime_wolf.old` keeps two Old Rime Wolves at tier 9.
 */
const PREFIX = 'spawner.far_';

export interface FarSpawn {
  creature: string;
  tier: number;
  cap: number;
  twists: readonly FarTwist[];
}

export const farSpawnerKind = (s: FarSpawn): string =>
  `${PREFIX}${s.tier}_${s.cap}_${[s.creature.replace(/^creature\./, ''), ...s.twists].join('.')}`;

/** The spawner a kind stands for, or undefined when it is not one of these. */
export function farSpawner(kind: string): SpawnerDef | undefined {
  const m = /^spawner\.far_(\d+)_(\d+)_([a-z_]+)((?:\.[a-z]+)*)$/.exec(kind);
  if (!m) return undefined;
  const twists = (m[4] as string).split('.').filter(Boolean) as FarTwist[];
  if (twists.some((t) => !(t in FAR_TWISTS))) return undefined;
  return {
    kind,
    creature: `creature.${m[3]}`,
    cap: Number(m[2]),
    respawn: FAR_LIFE.respawn,
    radius: FAR_LIFE.radius,
    far: { tier: Number(m[1]), twists },
    ...(twists.some((t) => FAR_TWISTS[t].steals) ? { steals: true as const } : {}),
  };
}
