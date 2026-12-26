/**
 * The drift (POW-M9-08, regions/08 "The drift"): stones that carry whoever stands on them, steps from
 * one edge to the next, and falls. Everybody but the avatar takes open sky for a wall. The stones run
 * on `content/world/drift`'s timetable, so nothing about them is saved: only where the avatar is.
 */
import { CROWN } from '../content/balance/crown';
import {
  DRIFT_REGION,
  DRIFT_STONES,
  roundOf,
  spotUnder,
  stoneAt,
  untilLanding,
  type DriftStone,
} from '../content/world/drift';
import { Terrain } from '../content/world/tileset';
import { getComp, type EntityId } from './kernel/entities';
import { emit } from './kernel/events';
import { SUBPX } from './kernel/fixed';
import type { SimState } from './state';
import { moveBoxSolid, type Box, type CollisionGrid } from './systems/collision';
import { feetTile } from './tide';

const D = CROWN.drift;
const TILE = 16 * SUBPX;

/** The avatar's place in the drift. Transient: a load works it out again from where they stand. */
export interface DriftRide {
  /** The stones' clock, and the ticks each called stone is ahead of it. */
  clock: number;
  ahead: Record<string, number>;
  /** A stone on its way to whoever called it, the ticks it has left to make up, and the next call. */
  called?: { id: string; left: number } | undefined;
  callAt: number;
  /** The stone under the avatar's feet. */
  on: string | null;
  /** Where they last had something under them, sub-pixels, and ticks since. */
  edge: { x: number; y: number };
  air: number;
  /** Ticks of leaning on the edge. */
  push: number;
  /** A fall under way: ticks into it. */
  fall?: number | undefined;
}

export const inDrift = (state: SimState): boolean => state.region === DRIFT_REGION;

export function driftOf(state: SimState): DriftRide {
  return (state.drift ??= {
    clock: state.worldTick,
    ahead: {},
    callAt: 0,
    on: null,
    edge: { x: 0, y: 0 },
    air: 0,
    push: 0,
  });
}

/** Where a stone is now, sub-pixels, by the ride's own clock. */
export const stoneNow = (state: SimState, s: DriftStone): ReturnType<typeof stoneAt> => {
  const d = driftOf(state);
  return stoneAt(s, d.clock, d.ahead[s.id] ?? 0);
};

/** The stone under a point at the feet, or null. */
export function stoneUnder(state: SimState, x: number, y: number): DriftStone | null {
  const fy = y - SUBPX;
  for (const s of DRIFT_STONES) {
    const at = stoneNow(state, s);
    if (x >= at.x && x < at.x + s.w * TILE && fy >= at.y && fy < at.y + s.h * TILE) return s;
  }
  return null;
}

const isSky = (w: CollisionGrid, tx: number, ty: number): boolean =>
  w.terrainAt?.(tx, ty, 0) === Terrain.Sky;

/** True where a point at the feet has ground or a stone under it. */
export function held(state: SimState, x: number, y: number): boolean {
  const w = state.world;
  if (!w) return true;
  const t = feetTile({ x, y });
  return !isSky(w, t.x, t.y) || stoneUnder(state, x, y) !== null;
}

const SKY_GRIDS = new WeakMap<object, CollisionGrid>();
/** The world with nothing in the way of open air. */
function openAir(w: CollisionGrid): CollisionGrid {
  let g = SKY_GRIDS.get(w);
  if (!g) {
    g = { ...w, solidAt: (tx, ty) => (isSky(w, tx, ty) ? 0 : w.solidAt(tx, ty)) };
    SKY_GRIDS.set(w, g);
  }
  return g;
}

/** How far a step reaches over open air, px. */
export function reachOf(state: SimState, who: EntityId): number {
  const eq = getComp(state.entities, who, 'inventory')?.equipment;
  const tm = state.taming;
  const mount = tm?.mounted ? tm.owned.find((o) => o.id === tm.active)?.kind : undefined;
  const far =
    mount === D.skimmer || (eq && Object.values(eq).some((s) => s?.item === D.boots)) || false;
  return (far ? D.leap : D.step) * 16;
}

/**
 * The avatar's move where there is open sky about (called from `nudge`). Walking stops at the edge of
 * the land as it would at a wall, unless there is something to step onto within reach or they lean on
 * it. A dodge or a dash goes where it goes.
 */
export function driftMove(
  state: SimState,
  id: EntityId,
  grid: CollisionGrid,
  from: Box,
  dx: number,
  dy: number,
  others: readonly Box[],
): Box {
  const air = openAir(grid);
  const to = moveBoxSolid(air, from, dx, dy, others);
  const foot = (b: Box): { x: number; y: number } => ({ x: b.x + (b.w >> 1), y: b.y + b.h });
  const ok = (b: Box): boolean => held(state, foot(b).x, foot(b).y);
  if (ok(to)) return to;
  const f = getComp(state.entities, id, 'fighter');
  if (f && (f.state === 'dodge' || (f.state === 'attack' && (f.dv.x !== 0 || f.dv.y !== 0))))
    return to;
  const d = driftOf(state);
  // In the air already: on toward wherever the step was going. `stonesSystem` ends it.
  if (d.air > 0) return to;
  const len = Math.hypot(dx, dy);
  const at = foot(from);
  const reach = reachOf(state, id) + D.slack;
  for (let n = 4; n <= reach; n += 2)
    if (held(state, at.x + (dx / len) * n * SUBPX, at.y + (dy / len) * n * SUBPX)) return to;
  if (d.push >= D.pushTicks) return to;
  // Along the edge, if that is what the stick meant.
  for (const [ax, ay] of [
    [dx, 0],
    [0, dy],
  ] as const) {
    if (ax === 0 && ay === 0) continue;
    const slid = moveBoxSolid(air, from, ax, ay, others);
    if (ok(slid) && (slid.x !== from.x || slid.y !== from.y)) {
      d.push = Math.max(0, d.push - 1);
      return slid;
    }
  }
  d.push += 2;
  return from;
}

/**
 * Calls the nearest stone (the stone caller, tier 8): it leaves its round and comes to the landing
 * nearest whoever called. False, with nothing done, when none can hear it or it is still resting.
 */
export function callStone(state: SimState, who: EntityId): boolean {
  const p = getComp(state.entities, who, 'pos');
  if (!p) return false;
  const d = inDrift(state) ? driftOf(state) : null;
  const no = (why: 'far' | 'rest'): boolean => {
    emit(state.events, { type: 'stoneCalled', who, ok: false, why });
    return false;
  };
  if (!d) return no('far');
  if (d.callAt > state.tick || d.called) return no('rest');
  let best: { s: DriftStone; end: 'a' | 'b' } | null = null;
  let bd = D.caller.hears * TILE;
  for (const s of DRIFT_STONES)
    for (const end of ['a', 'b'] as const) {
      const l = s[end];
      const dist = Math.hypot((l.x + s.w / 2) * TILE - p.x, (l.y + s.h / 2) * TILE - p.y);
      if (dist < bd && d.on !== s.id) {
        bd = dist;
        best = { s, end };
      }
    }
  if (!best) return no('far');
  const left = untilLanding(best.s, d.clock, best.end, d.ahead[best.s.id] ?? 0);
  d.called = { id: best.s.id, left };
  d.callAt = state.tick + D.caller.restTicks;
  emit(state.events, { type: 'stoneCalled', who, ok: true, stone: best.s.id });
  return true;
}

/** A called stone makes up its time, a few ticks to the tick. */
export function flyCalled(d: DriftRide): void {
  const c = d.called;
  if (!c) return;
  const s = DRIFT_STONES.find((x) => x.id === c.id) as DriftStone;
  const n = Math.min(c.left, D.caller.speed);
  d.ahead[c.id] = ((d.ahead[c.id] ?? 0) + n) % roundOf(s);
  c.left -= n + 1;
  if (c.left <= 0) d.called = undefined;
}

/** Where whoever stepped off at a point comes down: the undercity's landing under it, sub-pixels. */
export function landingUnder(x: number, y: number): { x: number; y: number } {
  const t = feetTile({ x, y });
  const l = spotUnder(t.x, t.y).land;
  return { x: l.x * TILE + 8 * SUBPX, y: l.y * TILE + 14 * SUBPX };
}

/** The nearest open ground to a point over the sky: where a load that finds nobody a stone puts them. */
export function groundNear(state: SimState, x: number, y: number): { x: number; y: number } | null {
  const w = state.world;
  if (!w) return null;
  const t = feetTile({ x, y });
  for (let r = 1; r < 40; r++)
    for (let dy = -r; dy <= r; dy++)
      for (let dx = -r; dx <= r; dx++) {
        if (Math.max(Math.abs(dx), Math.abs(dy)) !== r) continue;
        if (w.solidAt(t.x + dx, t.y + dy) !== 0 || isSky(w, t.x + dx, t.y + dy)) continue;
        return { x: (t.x + dx) * TILE + 8 * SUBPX, y: (t.y + dy) * TILE + 14 * SUBPX };
      }
  return null;
}
