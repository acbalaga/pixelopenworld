import { rootshod } from './undercroft';
import { FROST } from '../content/balance/frost';
import { Dir, SUBPX, type Direction } from './kernel/fixed';
import { runAtTop, runFoot, SLED_RUNS } from '../content/world/sledRuns';
import { Terrain } from '../content/world/tileset';
import { getComp, type EntityId } from './kernel/entities';
import { emit } from './kernel/events';
import { addXp } from './skills';
import type { SimState } from './state';
import { feetTile } from './tide';
import { dayIndex } from './time';

/**
 * Sleds (POW-M9-04, regions/06-frostspine section 3). Use the sled on packed snow and it runs downhill
 * by itself: the stick steers, a rock spills it, and it stops at the foot, where the snow is loose.
 * Transient: a save made on a run is a save made standing there. Best times are kept.
 */
const S = FROST.sled;

export interface SledRide {
  who: EntityId;
  /** The run being timed, or null for a ride that began partway down. */
  run: string | null;
  t: number;
  /** Tick until which it lies in the snow after a rock. */
  spilled: number;
}

export const isSledding = (state: SimState, who: EntityId): boolean => state.sled?.who === who;

const onRun = (state: SimState, who: EntityId): boolean => {
  const p = getComp(state.entities, who, 'pos');
  if (!p) return false;
  const t = feetTile(p);
  return state.world?.terrainAt?.(t.x, t.y, 0) === Terrain.SledRun;
};

/** The share of walking speed the snow underfoot leaves, percent: deep drifts, and the way back up a run. */
export function snowPct(state: SimState, who: EntityId, dir: Direction | null): number {
  if (state.region !== 'frostspine' || state.taming?.mounted || rootshod(state, who)) return 100;
  const p = getComp(state.entities, who, 'pos');
  if (!p) return 100;
  const t = feetTile(p);
  const on = state.world?.terrainAt?.(t.x, t.y, 0);
  if (on === Terrain.DeepSnow) return FROST.walk.deepSnow;
  const up = dir === Dir.N || dir === Dir.NE || dir === Dir.NW;
  return on === Terrain.SledRun && up ? FROST.walk.uphill : 100;
}

/** Gets on the sled, or off it. Refused off packed snow, in the saddle, or in a fight's grip. */
export function useSled(state: SimState, who: EntityId): boolean {
  if (isSledding(state, who)) {
    leaveSled(state, who);
    return true;
  }
  const f = getComp(state.entities, who, 'fighter');
  const p = getComp(state.entities, who, 'pos');
  if (!f || !p || f.state !== 'idle') return false;
  if (state.taming?.mounted || state.boats?.aboard || state.stilts === who) return false;
  if (!onRun(state, who)) {
    emit(state.events, { type: 'sled', who, step: 'noSnow' });
    return false;
  }
  const t = feetTile(p);
  state.sled = { who, run: runAtTop(state.region, t.x, t.y)?.id ?? null, t: 0, spilled: 0 };
  emit(state.events, { type: 'sled', who, step: 'on' });
  return true;
}

export function leaveSled(state: SimState, who: EntityId): void {
  if (!isSledding(state, who)) return;
  state.sled = undefined;
  emit(state.events, { type: 'sled', who, step: 'off' });
}

const toward = (v: number, to: number, by: number): number =>
  Math.abs(to - v) <= by ? to : v + Math.sign(to - v) * by;

/** The sled's velocity this tick, from the last one and the way the stick is held. */
export function sledVelocity(
  state: SimState,
  who: EntityId,
  v: { x: number; y: number },
  dir: Direction | null,
): { x: number; y: number } {
  const ride = state.sled;
  if (!ride) return v;
  // Whoever falls on a run falls off the sled: it does not follow them to where they wake.
  if (getComp(state.entities, who, 'fighter')?.state === 'dead') {
    leaveSled(state, who);
    return { x: 0, y: 0 };
  }
  if (state.tick < ride.spilled) return { x: 0, y: 0 };
  const snow = onRun(state, who);
  const side =
    dir === null || dir === Dir.N || dir === Dir.S
      ? 0
      : dir === Dir.E || dir === Dir.NE || dir === Dir.SE
        ? 1
        : -1;
  return {
    x: toward(v.x, side * S.steer, S.steerAccel),
    y: snow ? toward(v.y, S.top, S.accel) : toward(v.y, 0, S.drag),
  };
}

/** After the sled has moved: a rock spills it, loose snow ends it, and the foot of a run is timed. */
export function sledMoved(state: SimState, who: EntityId, blocked: boolean): void {
  const ride = state.sled;
  const p = getComp(state.entities, who, 'pos');
  const v = getComp(state.entities, who, 'vel');
  if (!ride || ride.who !== who || !p || !v) return;
  ride.t++;
  if (blocked && state.tick >= ride.spilled) {
    ride.spilled = state.tick + S.spillTicks;
    v.x = v.y = 0;
    emit(state.events, { type: 'sled', who, step: 'spill' });
    return;
  }
  const run = SLED_RUNS.find((r) => r.id === ride.run);
  if (run && Math.floor(p.y / SUBPX / 16) >= runFoot(run)) {
    const best = state.frost.runs[run.id];
    const isBest = best === undefined || ride.t < best;
    if (isBest) state.frost.runs[run.id] = ride.t;
    const day = dayIndex(state.worldTick);
    if (state.frost.paid[run.id] !== day + 1) {
      state.frost.paid[run.id] = day + 1;
      addXp(state, who, 'skill.athletics', S.xp);
    }
    emit(state.events, { type: 'sledRun', who, run: run.id, ticks: ride.t, best: isBest });
    ride.run = null;
  }
  if (state.tick >= ride.spilled && !onRun(state, who) && v.y < S.min) leaveSled(state, who);
}
