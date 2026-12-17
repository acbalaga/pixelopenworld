import { BOAT_TIERS } from '../content/balance/boats';
import { DOCK_BY_ID, HOME_DOCK } from '../content/boats';
import { getComp, query, type EntityId } from './kernel/entities';
import { SUBPX } from './kernel/fixed';
import type { SimState } from './state';
import { Solid } from './world/chunk';
import { Terrain } from '../content/world/tileset';
import type { CollisionGrid } from './systems/collision';

/**
 * Putting boats away (POW-M8-05 part B, the mooring rule). Kept small and free of the item and skill
 * code so the state loader can use it without an import cycle. A boat left anywhere but its home
 * dock goes home when the player takes a Waystone, sleeps, logs out or the session ends, and a player
 * saved aboard is placed at the home dock with the boat. A boat is never stranded.
 */

/** Stands the avatar on a tile, as a respawn does. */
export function placeOnTile(state: SimState, who: EntityId, tx: number, ty: number): void {
  const p = getComp(state.entities, who, 'pos');
  const v = getComp(state.entities, who, 'vel');
  if (!p) return;
  p.x = (tx * 16 + 8) * SUBPX;
  p.y = (ty * 16 + 15) * SUBPX;
  if (v) {
    v.x = 0;
    v.y = 0;
  }
}

/**
 * Sends every boat home and, if the player is aboard, steps them onto the home dock. Safe to call
 * for a state with no boats.
 */
export function moorBoats(state: SimState, who?: EntityId): void {
  const b = state.boats;
  if (!b) return;
  const aboard = b.aboard;
  for (const t of BOAT_TIERS) {
    const boat = b.owned[t];
    if (boat) boat.at = boat.home;
  }
  b.aboard = null;
  if (aboard === null) return;
  const dock = DOCK_BY_ID[b.owned[aboard]?.home ?? HOME_DOCK] ?? DOCK_BY_ID[HOME_DOCK];
  const id = who ?? query(state.entities, 'avatar', 'pos')[0];
  if (dock && id !== undefined) placeOnTile(state, id, dock.x, dock.y);
}

/** True while the avatar is aboard a boat. */
export const isAboard = (state: Pick<SimState, 'boats'>): boolean => state.boats?.aboard != null;

/**
 * True for a tile a boat can float on: deep `Water` and `Shallows`, and a tidal tile that is
 * flooded (the world reads it as water). Land, rocks, walls and docks block it.
 */
export function boatPassable(w: CollisionGrid, tx: number, ty: number): boolean {
  return w.solidAt(tx, ty) === Solid.Water || w.terrainAt?.(tx, ty, 0) === Terrain.Shallows;
}

const BOAT_GRIDS = new WeakMap<object, CollisionGrid>();

/** The world as a boat sees it: passable water is open, everything else is shut. Cached per world. */
export function boatGrid(w: CollisionGrid): CollisionGrid {
  let g = BOAT_GRIDS.get(w);
  if (!g) {
    g = { solidAt: (tx, ty) => (boatPassable(w, tx, ty) ? Solid.None : Solid.Full) };
    BOAT_GRIDS.set(w, g);
  }
  return g;
}
