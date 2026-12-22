/**
 * Cart riders (POW-M8-08 part B1): a creature can ride a cart. It is carried along the track and
 * follows the levers as they stand when it reaches each junction, so a lever thrown ahead of a
 * ridden cart sends it down the other branch. At a buffer (a dead end) the cart stops and the rider
 * is thrown off, stunned. The Switchyard's riders and Clatterjaw are built on this.
 *
 * Riders are kept on the state by entity id and are not saved: a creature is made again by its
 * spawner, on its feet.
 */
import { RAILS_BALANCE } from '../../content/balance/rails';
import type { Leg, RailNet } from '../../content/world/rails/network';
import { getComp, isAlive, type EntityId } from '../kernel/entities';
import { emit } from '../kernel/events';
import { railNet, railPoint, TILE_SUB } from '../railRide';
import { applyStatus } from '../statuses';
import type { SimState } from '../state';
import { onward } from './rails';

const B = RAILS_BALANCE.rider;

/** Where a ridden cart is: on a track, how far along it from end `a`, which way, and how fast. */
export interface CartRider {
  track: number;
  s: number;
  dir: 1 | -1;
  v: number;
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
  (state.cartRiders ??= {})[id] = { track, s: Math.max(0, Math.min(s, lengthOf(net, track))), dir, v: 0 };
  emit(state.events, { type: 'cartRidden', id });
}

/** True while a creature rides a cart. */
export const ridingCart = (state: SimState, id: EntityId): boolean =>
  state.cartRiders?.[id] !== undefined;

/** Throws the rider off where the cart stands: stunned, on its feet. */
function throwOff(state: SimState, id: EntityId): void {
  delete state.cartRiders?.[id];
  applyStatus(state, id, 'dazed', id, { ticks: B.stunTicks });
  applyStatus(state, id, 'rooted', id, { ticks: B.stunTicks });
  emit(state.events, { type: 'cartThrown', id });
}

/** Once per tick, after the player's cart: rolls every ridden cart and holds its rider in it. */
export function cartRiderSystem(state: SimState): void {
  const riders = state.cartRiders;
  if (!riders) return;
  const net = railNet(state);
  for (const key of Object.keys(riders)) {
    const id = Number(key);
    const r = riders[id];
    if (!r) continue;
    const alive = isAlive(state.entities, id) && getComp(state.entities, id, 'fighter')?.state !== 'dead';
    if (!net || !alive) {
      delete riders[id];
      continue;
    }
    r.v = Math.min(B.topSpeed, r.v + B.accel);
    let left = r.v;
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
  }
  if (Object.keys(riders).length === 0) state.cartRiders = undefined;
}
