import { MIRE } from '../content/balance/mire';
import { MOVEMENT } from '../content/balance/movement';
import { diveTo } from '../content/world/dives';
import { FIXTURES } from '../content/world/fixtures';
import { getComp, query, type EntityId } from './kernel/entities';
import { emit } from './kernel/events';
import { SUBPX } from './kernel/fixed';
import { pointsOf } from './skills';
import type { SimState } from './state';
import { onStilts } from './stilts';
import { swimSpeedPct } from './swim';

/**
 * Diving (POW-M9-02, regions/05-sunken-mire section 3): Use at a dark hole swims down and comes up at
 * its other end, on Stamina. If it runs out the diver surfaces where they went in, tired and unhurt.
 * The body stays at the way in until the dive is done, so a save made on the way down is a save made
 * at the hole, and nothing can reach a diver. Transient: never saved.
 */
export interface DiveRun {
  who: EntityId;
  from: { x: number; y: number };
  /** The far hole, in sub-pixels, as feet stand. */
  to: { x: number; y: number };
  tiles: number;
  /** Ticks under so far, and ticks the whole way takes. */
  t: number;
  total: number;
}

const TILE = 16;

/** Ticks a dive of `tiles` takes at an Athletics point total. */
export function diveTicks(tiles: number, points: number): number {
  const perTick =
    (MOVEMENT.walkSpeed * swimSpeedPct(points) * MIRE.dive.speedPct) / 10000 / SUBPX / TILE;
  return Math.max(1, Math.ceil(tiles / perTick));
}

/** True while `who` is under the water. */
export const isDiving = (state: SimState, who: EntityId): boolean => state.dive?.who === who;

/**
 * Where a dive from the hole `target` comes up: its pair's other end in the table of the region's
 * long dives, or the other hole of the pair standing close by (a dungeon's own).
 */
function farEnd(
  state: SimState,
  target: EntityId,
  d: { pair: string; end: 'a' | 'b' },
): { x: number; y: number; tiles: number } | null {
  const known = diveTo(d.pair, d.end);
  if (known) return known;
  const from = getComp(state.entities, target, 'pos');
  for (const id of query(state.entities, 'fixture', 'pos')) {
    const o = FIXTURES[getComp(state.entities, id, 'fixture')?.kind ?? '']?.dive;
    const p = getComp(state.entities, id, 'pos');
    if (!from || !p || o?.pair !== d.pair || o.end === d.end) continue;
    const t = SUBPX * TILE;
    const tiles = Math.max(1, Math.round(Math.hypot(p.x - from.x, p.y - from.y) / t));
    return { x: Math.floor(p.x / t), y: Math.floor((p.y - 1) / t), tiles };
  }
  return null;
}

/** Starts a dive at the hole `target`. Refused in a fight's grip, on stilts, or with an empty bar. */
export function startDive(state: SimState, who: EntityId, target: EntityId): boolean {
  const f = getComp(state.entities, target, 'fixture');
  const def = f ? FIXTURES[f.kind]?.dive : undefined;
  const p = getComp(state.entities, who, 'pos');
  const pools = getComp(state.entities, who, 'pools');
  const to = def ? farEnd(state, target, def) : null;
  if (!def || !p || !pools || !to || state.dive || state.taming?.mounted || onStilts(state, who))
    return false;
  if (pools.sta <= 0) {
    emit(state.events, { type: 'denied', id: who, reason: 'stamina' });
    return true;
  }
  const v = getComp(state.entities, who, 'vel');
  if (v) v.x = v.y = 0;
  state.dive = {
    who,
    from: { x: p.x, y: p.y },
    to: { x: (to.x * TILE + 8) * SUBPX, y: (to.y * TILE + TILE - 1) * SUBPX },
    tiles: to.tiles,
    t: 0,
    total: diveTicks(to.tiles, pointsOf(state, who, 'skill.athletics')),
  };
  emit(state.events, { type: 'dive', who, step: 'down' });
  return true;
}

/** Where the diver is under the water, in sub-pixels, for the camera and the bubbles. */
export function divePoint(d: DiveRun): { x: number; y: number } {
  const k = Math.min(1, d.t / d.total);
  return { x: d.from.x + (d.to.x - d.from.x) * k, y: d.from.y + (d.to.y - d.from.y) * k };
}
