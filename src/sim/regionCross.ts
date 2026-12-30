/**
 * Crossing between regions (POW-M8-10 part A). Each region is its own baked map with its own tile
 * coordinates, so a crossing is a change of map: the region the avatar leaves folds what the player
 * changed there into its deltas and keeps them aside, and the region it enters takes up its own.
 *
 * What crosses with the avatar: the avatar (the bag, storage, skills, journal and ledger live on
 * it), its companions, and what it owns lying loose in the world (drops, a death echo holding
 * coin), which are set down by the arrival point so nothing is lost. Everything else in
 * the entity store belonged to the region left behind (its fixtures, nodes, spawners, creatures,
 * projectiles, the promoted Travelers) and goes: the region entered places its own as its chunks
 * stream in. The game saves and starts the region entered the way it starts any region.
 */
import { destroy } from './kernel/entities';
import { px } from './kernel/fixed';
import { moorBoats } from './boatMoor';
import type { BoatTierId } from '../content/balance/boats';
import { arriveAt } from './doorstep';
import { currentRegion } from './region';
import type { SimState } from './state';
import { dematerializeAll } from './world/stream';

/** The region the avatar stands in, as saved. Every save from before crossings is in Dawnmeadow. */
export const placeOf = (state: Pick<SimState, 'place'>): string => state.place ?? 'dawnmeadow';

/** Feet position, sub-pixel units, for a tile: the middle of its bottom edge, as a respawn is. */
const feet = (t: { x: number; y: number }): { x: number; y: number } => ({
  x: px(t.x * 16 + 8),
  y: px(t.y * 16 + 14),
});

/** True for what goes along with the avatar rather than staying with the region it leaves. */
function crosses(state: SimState, id: number): boolean {
  const c = state.entities.comps;
  const kind = c.interactable[id]?.kind;
  return (
    c.avatar[id] !== null ||
    c.pickup[id] !== null ||
    c.echo[id] !== null ||
    (kind !== undefined && kind.startsWith('companion:'))
  );
}

/**
 * Moves the state from the region it is in to `to`, standing the avatar on tile `at` of `to`.
 * Deterministic; the caller saves and reloads the world around it.
 */
export function crossRegion(
  state: SimState,
  to: string,
  at: { x: number; y: number },
  boat?: { tier: BoatTierId; berth: string },
): void {
  const from = currentRegion(state);
  const e = state.entities;
  const c = e.comps;
  // A boat goes home to its dock, and a cart goes back to its yard, as on a Waystone trip.
  moorBoats(state);
  // A boat sailed across lies at its berth on the far side until it goes home (POW-M8-10).
  const owned = boat ? state.boats.owned[boat.tier] : undefined;
  if (owned && boat) owned.at = boat.berth;
  state.rail = undefined;
  state.cartRiders = undefined;
  // Fold the map's objects into this region's deltas, as streaming does when their chunks leave.
  dematerializeAll(state);
  for (let id = 0; id < e.capacity; id++) {
    if (!e.alive[id] || crosses(state, id)) continue;
    destroy(e, id);
  }
  // Swap the deltas: this region's go aside, the region entered takes up its own.
  const aside = { ...(state.elsewhere ?? {}) };
  if (Object.keys(state.deltas).length > 0) aside[from] = state.deltas;
  else delete aside[from];
  state.deltas = aside[to] ?? {};
  delete aside[to];
  state.elsewhere = Object.keys(aside).length > 0 ? aside : undefined;
  const seen = new Set(state.visited ?? []);
  for (const r of [from, to]) if (r !== 'dawnmeadow') seen.add(r);
  state.visited = seen.size > 0 ? [...seen].sort() : undefined;
  // Heat and cold share a gauge, and neither follows the avatar over a border (POW-M9-06).
  state.frost.cold = 0;
  state.place = to;
  state.region = to;
  state.crossing = undefined;
  state.farMet = undefined;
  if (state.stream) {
    state.stream.live.clear();
    state.stream.adopted = false;
    state.stream.pending = true;
  }
  // Everything that crossed stands at the arrival point. The avatar wakes there if it falls before
  // touching a Waystone in the new region.
  const to2 = feet(at);
  for (let id = 0; id < e.capacity; id++) {
    if (!e.alive[id]) continue;
    const p = c.pos[id];
    if (p) {
      p.x = to2.x;
      p.y = to2.y;
    }
    const f = c.fixture[id];
    if (f && p) f.home = { x: p.x, y: p.y };
    const v = c.vel[id];
    if (v) {
      v.x = 0;
      v.y = 0;
    }
    const a = c.avatar[id];
    if (a) {
      a.respawn = { ...to2 };
      a.intent = null;
      arriveAt(state, id);
    }
    c.gather[id] = null;
    const fighter = c.fighter[id];
    if (fighter) fighter.lock = null;
    const d = c.deeds[id];
    if (d) d.near = [];
  }
}
