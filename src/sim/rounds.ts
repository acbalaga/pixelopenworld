import { MIRE } from '../content/balance/mire';
import { findSpawner } from '../content/registry';
import { findRound, type RoundDef, type RoundPoint } from '../content/world/rounds';
import { getComp, type EntityId } from './kernel/entities';
import type { SimState } from './state';

/**
 * Rounds (POW-M9-03 part A, the Quiet Rows): where a walker is on its round. The walk is the
 * same every time, so it can be learned.
 */
const B = MIRE.rounds;

/** A creature's place on its round: which walk it is on, and ticks since it left the first point. */
export interface RoundRun {
  alt: boolean;
  t: number;
  /** Who it can see: ahead of it, less far in the dark, and not through a wall. */
  sees: EntityId[];
}

/** The round a creature walks, by its spawner. */
export function roundOf(state: SimState, id: EntityId): RoundDef | undefined {
  const ai = getComp(state.entities, id, 'ai');
  const sp = ai && ai.spawner >= 0 ? getComp(state.entities, ai.spawner, 'spawner') : undefined;
  const round = sp ? findSpawner(sp.kind)?.round : undefined;
  return round === undefined ? undefined : findRound(round);
}

const legTicks = (a: RoundPoint, b: RoundPoint): number =>
  (Math.abs(b[0] - a[0]) + Math.abs(b[1] - a[1])) * B.ticksPerTile;

/** Ticks one walk of a path takes, back to its first point. */
export const roundTicks = (path: readonly RoundPoint[]): number =>
  path.reduce((n, p, i) => n + B.turnTicks + legTicks(p, path[(i + 1) % path.length]!), 0);

/** Where a walker is `t` ticks into a path, in tiles, and the way it faces (0 north, 2 east...). */
export function placeOn(
  path: readonly RoundPoint[],
  t: number,
): { x: number; y: number; heading: 0 | 2 | 4 | 6 } {
  let left = t % roundTicks(path);
  for (let i = 0; i < path.length; i++) {
    const a = path[i]!;
    const b = path[(i + 1) % path.length]!;
    const heading = b[0] > a[0] ? 2 : b[0] < a[0] ? 6 : b[1] > a[1] ? 4 : 0;
    // It stands a moment at each turn, already looking down the next aisle.
    if (left < B.turnTicks) return { x: a[0], y: a[1], heading };
    left -= B.turnTicks;
    const leg = legTicks(a, b);
    if (left < leg) {
      const k = left / leg;
      return { x: a[0] + (b[0] - a[0]) * k, y: a[1] + (b[1] - a[1]) * k, heading };
    }
    left -= leg;
  }
  return { x: path[0]![0], y: path[0]![1], heading: 4 };
}
