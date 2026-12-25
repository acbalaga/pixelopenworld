import { getComp, query, type EntityId } from '../kernel/entities';
import { SUBPX, type Vec } from '../kernel/fixed';
import type { SimState } from '../state';
import { len } from './geometry';

/**
 * What the rank 75 techniques of a fight remember (POW-M9-10B, design/16 section 5), and the two
 * marks creatures and their shots read. All of it is for the session only: a load finds no star in
 * the air and no shadow out.
 */
export interface MasteryRt {
  /** Skystep: leaps made in a row, and until which tick another is free of the cooldown. */
  leap?: { who: number; n: number; until: number };
  /** Standing Stones still up, and who raised them. */
  stones?: { id: number; who: number }[];
  /** Afterimage: the double small foes go for, and the tick a dodge may leave another. */
  double?: { x: number; y: number; until: number; from: number; ids: number[] };
  doubleRest?: number;
  /** Vanish: the fight it was last used in. */
  vanished?: number;
  /** Borrowed Shadow: the last common creature the avatar beat, and its shadow while it is out. */
  beaten?: string;
  shadow?: {
    ent: number;
    kind: string;
    who: number;
    until: number;
    nextSwing: number;
    cooldowns: number[];
  };
}

/** The point a small foe goes for instead of its target: the double a dodge left (Afterimage). */
export function doubleOf(state: SimState, id: EntityId): Vec | null {
  const d = state.mastery?.double;
  return d && state.tick < d.until && d.ids.includes(id) ? { x: d.x, y: d.y } : null;
}

/** True where a Gatehouse stands between a bolt and whoever raised it. */
export function gatehouseAt(state: SimState, at: Vec): boolean {
  for (const id of query(state.entities, 'cloud', 'pos')) {
    const c = getComp(state.entities, id, 'cloud');
    const p = getComp(state.entities, id, 'pos');
    if (c?.kind === 'gatehouse' && p)
      if (len({ x: p.x / SUBPX - at.x, y: p.y / SUBPX - at.y }) <= c.radius) return true;
  }
  return false;
}
