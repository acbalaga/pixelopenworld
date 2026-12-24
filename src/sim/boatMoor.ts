import { BOAT_TIERS, BOATS_BALANCE, type BoatTierId } from '../content/balance/boats';
import { DOCK_BY_ID, HOME_DOCK } from '../content/boats';
import { hazardAt, hazardBlocks, seaZoneOfChunk } from '../content/sea';
import { arriveAt } from './doorstep';
import { getComp, query, type EntityId } from './kernel/entities';
import { emit } from './kernel/events';
import { SUBPX } from './kernel/fixed';
import type { SimState } from './state';
import { CHUNK_TILES, Solid } from './world/chunk';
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
  arriveAt(state, who);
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

const RANK = { coastal: 0, open: 1, storm: 2 } as const;

/**
 * The sea zone of a tile for a region, or null where there is none: a Shallows tile is coastal, any
 * other sea takes its chunk's zone (`content/sea`).
 */
export function seaZoneAt(w: CollisionGrid, region: string, tx: number, ty: number) {
  if (w.terrainAt?.(tx, ty, 0) === Terrain.Shallows) return 'coastal' as const;
  return seaZoneOfChunk(region, Math.floor(tx / CHUNK_TILES), Math.floor(ty / CHUNK_TILES));
}

/** True when the swell turns a boat of this tier back from the tile: its zone is beyond the tier's range. */
export function zoneRefuses(
  w: CollisionGrid,
  region: string,
  tier: BoatTierId,
  tx: number,
  ty: number,
): boolean {
  const z = seaZoneAt(w, region, tx, ty);
  return z !== null && RANK[z] > RANK[BOATS_BALANCE[tier].range];
}

/** True when a rock, or a reef the tide has not covered, stands on the tile. */
export function hazardStops(w: CollisionGrid, region: string, tx: number, ty: number): boolean {
  const h = hazardAt(region, tx, ty);
  return h !== undefined && hazardBlocks(h, w.tideHeight ?? -1);
}

const BOAT_GRIDS = new WeakMap<object, Map<string, CollisionGrid>>();

/**
 * The world as a tier's boat sees it: water its tier may sail is open, everything else is shut
 * (land, rocks, reefs the tide has not covered, and the zones beyond its range). Cached per world.
 */
export function boatGrid(
  w: CollisionGrid,
  region = '',
  tier: BoatTierId = 'cutter',
): CollisionGrid {
  let m = BOAT_GRIDS.get(w);
  if (!m) BOAT_GRIDS.set(w, (m = new Map()));
  const key = `${region}/${tier}`;
  let g = m.get(key);
  if (!g) {
    g = {
      solidAt: (tx, ty) =>
        boatPassable(w, tx, ty) &&
        !hazardStops(w, region, tx, ty) &&
        !zoneRefuses(w, region, tier, tx, ty)
          ? Solid.None
          : Solid.Full,
    };
    m.set(key, g);
  }
  return g;
}

/**
 * Hits on the hull, from rocks, reefs, sea creatures and storms. The player's Health is never
 * touched aboard. A hull at 0 is holed: the player and the boat are carried to the dock they last
 * launched from with stamina 0, and nothing is lost, the hold included.
 */
export function damageHull(state: SimState, who: EntityId, amount: number): void {
  const tier = state.boats?.aboard;
  const boat = tier ? state.boats.owned[tier] : undefined;
  if (!boat || amount <= 0) return;
  boat.hull = Math.max(0, boat.hull - Math.floor(amount));
  emit(state.events, { type: 'hullHit', who, tier: boat.tier, hull: boat.hull });
  if (boat.hull > 0) return;
  boat.holed = true;
  const dock = DOCK_BY_ID[state.boats.launched ?? HOME_DOCK] ?? DOCK_BY_ID[HOME_DOCK];
  state.boats.aboard = null;
  boat.at = dock?.id ?? boat.home;
  if (dock) placeOnTile(state, who, dock.x, dock.y);
  const pools = getComp(state.entities, who, 'pools');
  if (pools) pools.sta = 0;
  emit(state.events, { type: 'boatWrecked', who, tier: boat.tier });
}

const SEA_GRIDS = new WeakMap<object, Map<string, CollisionGrid>>();

/** The world as a sea creature sees it: water and shallows are open, land and rocks are shut. */
export function seaCreatureGrid(w: CollisionGrid, region = ''): CollisionGrid {
  let m = SEA_GRIDS.get(w);
  if (!m) SEA_GRIDS.set(w, (m = new Map()));
  let g = m.get(region);
  if (!g) {
    g = {
      solidAt: (tx, ty) =>
        boatPassable(w, tx, ty) && !hazardStops(w, region, tx, ty) ? Solid.None : Solid.Full,
    };
    m.set(region, g);
  }
  return g;
}
