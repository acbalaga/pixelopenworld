/**
 * Cart riders (POW-M8-08 part B1): a creature can ride a cart. It is carried along the track and
 * follows the levers as they stand when it reaches each junction, so a lever thrown ahead of a
 * ridden cart sends it down the other branch. At a buffer (a dead end) the cart stops and the rider
 * is thrown off, stunned. The Switchyard's riders and Clatterjaw are built on this.
 *
 * Two kinds of creature board by themselves. One made by a `rides` spawner takes the cart on the
 * track it stands on as soon as it is made, and rides on until a buffer throws it. A rail charger
 * (Clatterjaw) standing on a track rides it toward a target in reach, and the crash at a buffer
 * leaves it open to hits and takes a third of its Health.
 *
 * Riders are kept on the state by entity id and are not saved: a creature is made again by its
 * spawner, on its feet.
 */
import { RAILS_BALANCE } from '../../content/balance/rails';
import { findCreature, findSpawner } from '../../content/registry';
import type { Leg, RailNet } from '../../content/world/rails/network';
import { getComp, isAlive, query, type EntityId } from '../kernel/entities';
import { emit } from '../kernel/events';
import { SUBPX } from '../kernel/fixed';
import { hasStatus } from '../mods';
import { railNet, railPoint, TILE_SUB } from '../railRide';
import { applyStatus, drain } from '../statuses';
import type { SimState } from '../state';
import { onward } from './rails';

const B = RAILS_BALANCE.rider;

/** Where a ridden cart is: on a track, how far along it from end `a`, which way, and how fast. */
export interface CartRider {
  track: number;
  s: number;
  dir: 1 | -1;
  v: number;
  /** A charge's run left, sub-pixels: at none the charger steps off where it is. Absent for a rider. */
  run?: number;
}

const lengthOf = (net: RailNet, track: number): number =>
  ((net.tracks[track]?.tiles.length ?? 1) - 1) * TILE_SUB;

/** Puts a creature in a cart on `track`, `s` along it, facing `dir`. It sets off at once. */
export function seatCreature(
  state: SimState,
  id: EntityId,
  track: number,
  s: number,
  dir: 1 | -1,
): void {
  const net = railNet(state);
  if (!net || !net.tracks[track]) return;
  (state.cartRiders ??= {})[id] = {
    track,
    s: Math.max(0, Math.min(s, lengthOf(net, track))),
    dir,
    v: 0,
  };
  emit(state.events, { type: 'cartRidden', id });
}

/** True while a creature rides a cart. */
export const ridingCart = (state: SimState, id: EntityId): boolean =>
  state.cartRiders?.[id] !== undefined;

/** Throws the rider off where the cart stands: stunned, on its feet. A rail charger crashes. */
function throwOff(state: SimState, id: EntityId): void {
  delete state.cartRiders?.[id];
  (state.cartRideEnded ??= {})[id] = state.tick;
  applyStatus(state, id, 'dazed', id, { ticks: B.stunTicks });
  applyStatus(state, id, 'rooted', id, { ticks: B.stunTicks });
  emit(state.events, { type: 'cartThrown', id });
  const ai = getComp(state.entities, id, 'ai');
  if (!ai || !findCreature(ai.creature)?.railCharger) return;
  // The crash: open to hits while it lies there, and a third of its Health gone.
  const f = getComp(state.entities, id, 'fighter');
  if (f) {
    f.state = 'stagger';
    f.t = 0;
    f.atk = null;
    f.dv = { x: 0, y: 0 };
    emit(state.events, { type: 'staggerBreak', id });
  }
  emit(state.events, { type: 'cartCrash', id });
  const pools = getComp(state.entities, id, 'pools');
  if (pools) drain(state, id, Math.ceil((pools.hpMax * B.crashPct) / 100), id, 'hazard');
}

/** The track and the place along it of a tile on the rails, or null off them. */
export function railAt(net: RailNet, tx: number, ty: number): { track: number; s: number } | null {
  for (let i = 0; i < net.tracks.length; i++) {
    const t = net.tracks[i];
    if (!t || t.tunnel) continue;
    const k = t.tiles.findIndex((p) => p.x === tx && p.y === ty);
    if (k >= 0) return { track: i, s: k * TILE_SUB };
  }
  return null;
}

/** Which way along a track faces a point, from a place on it. */
function facing(net: RailNet, track: number, s: number, to: { x: number; y: number }): 1 | -1 {
  const ahead = railPoint(net, track, Math.min(s + TILE_SUB, lengthOf(net, track)));
  const behind = railPoint(net, track, Math.max(s - TILE_SUB, 0));
  const d = (a: { x: number; y: number }): number => Math.hypot(a.x - to.x, a.y - to.y);
  return d(ahead) <= d(behind) ? 1 : -1;
}

/**
 * Creatures that board by themselves: a `rides` spawner's creature once, as it is made, and a rail
 * charger whenever it stands on a track with a target in reach. Every few ticks, for the few there are.
 */
function boardByThemselves(state: SimState, net: RailNet): void {
  if (state.tick % 3 !== 0) return;
  for (const id of query(state.entities, 'ai', 'pos', 'fighter')) {
    if (state.cartRiders?.[id]) continue;
    const ai = getComp(state.entities, id, 'ai');
    const f = getComp(state.entities, id, 'fighter');
    const p = getComp(state.entities, id, 'pos');
    if (!ai || !f || !p || f.state === 'dead' || f.state === 'stagger') continue;
    const def = findCreature(ai.creature);
    const sp = ai.spawner >= 0 ? getComp(state.entities, ai.spawner, 'spawner') : undefined;
    const rides = sp ? findSpawner(sp.kind)?.rides === true : false;
    if (!def?.railCharger && !rides) continue;
    if (hasStatus(state, id, 'dazed') || hasStatus(state, id, 'rooted')) continue;
    const ended = state.cartRideEnded?.[id];
    // A rider boards once; a charger again after a breath.
    if (rides && !def?.railCharger && ended !== undefined) continue;
    if (ended !== undefined && state.tick - ended < B.chargeGapTicks) continue;
    const tile = 16 * SUBPX;
    const on = railAt(net, Math.floor(p.x / tile), Math.floor((p.y - 1) / tile));
    if (!on) continue;
    let dir: 1 | -1;
    if (def?.railCharger) {
      if (ai.target === null) continue;
      const tp = getComp(state.entities, ai.target, 'pos');
      if (!tp) continue;
      const far = Math.hypot(tp.x - p.x, tp.y - p.y) / tile;
      if (far > B.chargeTiles) continue;
      dir = facing(net, on.track, on.s, tp);
    } else {
      // A rider sets off along the track the way with more of it ahead.
      dir = on.s * 2 >= lengthOf(net, on.track) ? -1 : 1;
    }
    f.atk = null;
    f.state = 'idle';
    seatCreature(state, id, on.track, on.s, dir);
    const seat = state.cartRiders?.[id];
    if (seat && def?.railCharger) seat.run = B.chargeRunTiles * TILE_SUB;
  }
}

/** Once per tick, after the player's cart: rolls every ridden cart and holds its rider in it. */
export function cartRiderSystem(state: SimState): void {
  const net0 = railNet(state);
  if (net0) boardByThemselves(state, net0);
  const ended = state.cartRideEnded;
  if (ended && state.tick % 300 === 0)
    for (const k of Object.keys(ended))
      if (!isAlive(state.entities, Number(k))) delete ended[Number(k)];
  const riders = state.cartRiders;
  if (!riders) return;
  const net = net0;
  for (const key of Object.keys(riders)) {
    const id = Number(key);
    const r = riders[id];
    if (!r) continue;
    const alive =
      isAlive(state.entities, id) && getComp(state.entities, id, 'fighter')?.state !== 'dead';
    if (!net || !alive) {
      delete riders[id];
      continue;
    }
    r.v = Math.min(B.topSpeed, r.v + B.accel);
    let left = r.run === undefined ? r.v : Math.min(r.v, r.run);
    if (r.run !== undefined) r.run -= left;
    let thrown = false;
    while (left > 0) {
      const toEnd = r.dir > 0 ? lengthOf(net, r.track) - r.s : r.s;
      const by = Math.min(left, toEnd);
      r.s += by * r.dir;
      left -= by;
      if (by < toEnd) break;
      // The end of a length: on by the levers as they stand now, or a buffer.
      const next: Leg | null = onward(state, net, { track: r.track, dir: r.dir });
      if (!next || net.tracks[next.track]?.tunnel) {
        thrown = true;
        break;
      }
      r.track = next.track;
      r.dir = next.dir;
      r.s = next.dir > 0 ? 0 : lengthOf(net, next.track);
    }
    const p = getComp(state.entities, id, 'pos');
    const at = railPoint(net, r.track, r.s);
    if (p) {
      p.x = at.x;
      p.y = at.y;
    }
    const v = getComp(state.entities, id, 'vel');
    if (v) {
      v.x = 0;
      v.y = 0;
    }
    if (thrown) throwOff(state, id);
    else if (r.run !== undefined && r.run <= 0) {
      // The charge has spent itself on open track: it steps off, on its feet.
      delete riders[id];
      (state.cartRideEnded ??= {})[id] = state.tick;
    }
  }
  if (Object.keys(riders).length === 0) state.cartRiders = undefined;
}
