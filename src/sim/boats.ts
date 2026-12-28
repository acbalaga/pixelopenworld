import {
  BOATS_BALANCE,
  BOAT_BUILT_FLAG,
  BOAT_RULES,
  BOAT_TIERS,
  type BoatTierId,
} from '../content/balance/boats';
import { DOCKS, DOCK_BY_ID, DRY_DOCK, SEA_CROSSING, type Dock } from '../content/boats';
import { Terrain } from '../content/world/tileset';
import { boatPassable, hazardStops, isAboard, moorBoats, placeOnTile } from './boatMoor';
import { newBoat, type OwnedBoat } from './boatState';
import { getComp, type EntityId } from './kernel/entities';
import { emit } from './kernel/events';
import { addXp, pointsOf } from './skills';
import { countItem, removeItem } from './items';
import { addStack } from './stacks';
import { currentRegion } from './region';
import type { SimState } from './state';
import { NSEW, feetTile, isFlooded, runsOn, tileKey } from './tide';

/**
 * Boats (POW-M8-05 part B). A boat is registered to the player, not an item. Every refusal says why
 * through a `boatRefused` event, so the log can tell the player. Nothing here makes or loses an item
 * except the materials a build or a repair uses up.
 */
export type BoatRefusal =
  | 'noDock'
  | 'noBoat'
  | 'absent'
  | 'holed'
  | 'water'
  | 'flooded'
  | 'aboard'
  | 'notAboard'
  | 'busy'
  | 'noBay'
  | 'owned'
  | 'rank'
  | 'materials'
  | 'noHold'
  | 'holdFull'
  | 'noHull';

export type BoatCommand = {
  type: 'boat';
  op: 'build' | 'repair' | 'board' | 'leave' | 'put' | 'take';
  tier?: BoatTierId;
  slot?: number;
};

function refuse(state: SimState, who: EntityId, reason: BoatRefusal): false {
  emit(state.events, { type: 'boatRefused', who, reason });
  return false;
}

const tileOf = (state: SimState, who: EntityId): { x: number; y: number } | null => {
  const p = getComp(state.entities, who, 'pos');
  return p ? feetTile(p) : null;
};

/**
 * The dock or landing within reach of the avatar, nearest first, or null. Aboard, the water a boat lies
 * in there is within reach of it too: Port Brine's pier runs out farther than a step, and nobody could
 * land at their own home dock (POW-M9-28).
 */
export function dockNear(state: SimState, who: EntityId): Dock | null {
  const t = tileOf(state, who);
  if (!t || state.region === undefined) return null;
  let best: Dock | null = null;
  let bestD = BOAT_RULES.reachTiles ** 2 + 1;
  for (const d of DOCKS) {
    if (d.region !== currentRegion(state)) continue;
    let dd = (d.x - t.x) ** 2 + (d.y - t.y) ** 2;
    const out = BOAT_RULES.reachTiles + BOAT_RULES.berthSearch;
    if (dd >= bestD && dd <= out * out && isAboard(state)) {
      const b = berthTile(state, d);
      if (b) dd = (b.x - t.x) ** 2 + (b.y - t.y) ** 2;
    }
    if (dd < bestD) {
      bestD = dd;
      best = d;
    }
  }
  return best;
}

/** True when the avatar stands inside the shipwright's dry dock bay (or at its edge). */
export function inDryDock(state: SimState, who: EntityId): boolean {
  const t = tileOf(state, who);
  if (!t || state.region !== DRY_DOCK.region) return false;
  return (
    t.x >= DRY_DOCK.x - 1 &&
    t.x <= DRY_DOCK.x + DRY_DOCK.w &&
    t.y >= DRY_DOCK.y - 1 &&
    t.y <= DRY_DOCK.y + DRY_DOCK.h
  );
}

/**
 * The water a boat floats in at a dock or landing: the nearest tile a boat can float on, searched
 * breadth first from the dock's tile through anything (a pier, a beach, the shallows), ties north,
 * east, south, west. A pool that low water left behind is passed over for the sea beyond it, and a rock
 * is no berth (POW-M9-28). Null if there is no water in reach.
 */
export function berthTile(state: SimState, dock: Dock): { x: number; y: number } | null {
  const w = state.world;
  if (!w) return null;
  const seen = new Set<number>();
  const floats = (x: number, y: number): boolean =>
    boatPassable(w, x, y) && !hazardStops(w, dock.region, x, y);
  const pools = new Set<number>();
  let pool: { x: number; y: number } | null = null;
  const q: { x: number; y: number; d: number }[] = [{ x: dock.x, y: dock.y, d: 0 }];
  seen.add(tileKey(dock.x, dock.y));
  for (let i = 0; i < q.length; i++) {
    const c = q[i] as { x: number; y: number; d: number };
    if (floats(c.x, c.y)) {
      if (runsOn(c.x, c.y, BOAT_RULES.openWater, floats, pools)) return { x: c.x, y: c.y };
      pool ??= { x: c.x, y: c.y };
    }
    if (c.d >= BOAT_RULES.berthSearch) continue;
    for (const [dx, dy] of NSEW) {
      const x = c.x + dx;
      const y = c.y + dy;
      if (seen.has(tileKey(x, y))) continue;
      seen.add(tileKey(x, y));
      q.push({ x, y, d: c.d + 1 });
    }
  }
  return pool;
}

/** The boat of a tier, if the player owns one. */
export const boatOf = (state: SimState, tier: BoatTierId): OwnedBoat | undefined =>
  state.boats.owned[tier];

/** The tier the avatar is aboard, with its boat. */
export function aboardBoat(state: SimState): OwnedBoat | null {
  const t = state.boats.aboard;
  return t ? (state.boats.owned[t] ?? null) : null;
}

/** True when the avatar is in water (swimming) and so cannot step aboard. */
function inWater(state: SimState, who: EntityId): boolean {
  const t = tileOf(state, who);
  const w = state.world;
  if (!t || !w) return false;
  return w.terrainAt?.(t.x, t.y, 0) === Terrain.Shallows || isFlooded(state, t.x, t.y);
}

/** Steps aboard the boat of `tier` at the dock or landing in reach. */
export function board(state: SimState, who: EntityId, tier: BoatTierId): boolean {
  if (isAboard(state)) return refuse(state, who, 'aboard');
  const f = getComp(state.entities, who, 'fighter');
  if (f && f.state !== 'idle') return refuse(state, who, 'busy');
  if (inWater(state, who)) return refuse(state, who, 'water');
  const dock = dockNear(state, who);
  if (!dock) return refuse(state, who, 'noDock');
  const boat = boatOf(state, tier);
  if (!boat) return refuse(state, who, 'noBoat');
  // The boat has to be here, or this has to be its home dock (it is moored there).
  if (boat.at !== dock.id && boat.home !== dock.id) return refuse(state, who, 'absent');
  if (boat.holed) return refuse(state, who, 'holed');
  // At Driftwood Cove the boat sails back the way it came, to Saltreach (POW-M8-10 part A).
  if (dock.id === SEA_CROSSING.to) {
    const back = DOCK_BY_ID[SEA_CROSSING.back];
    if (!back || state.crossing) return refuse(state, who, 'busy');
    const crossing = { tier, berth: back.id };
    state.crossing = { region: back.region, x: back.x, y: back.y, boat: crossing };
    emit(state.events, { type: 'boatBoarded', who, tier, dock: dock.id });
    emit(state.events, {
      type: 'regionCross',
      who,
      region: back.region,
      x: back.x,
      y: back.y,
      boat: crossing,
    });
    return true;
  }
  const berth = berthTile(state, dock);
  if (!berth) return refuse(state, who, 'noDock');
  placeOnTile(state, who, berth.x, berth.y);
  if (state.taming) state.taming.mounted = false;
  boat.at = null;
  state.boats.aboard = tier;
  state.boats.launched = dock.id;
  emit(state.events, { type: 'boatBoarded', who, tier, dock: dock.id });
  return true;
}

/** Steps off onto the dock or landing in reach. */
export function leave(state: SimState, who: EntityId): boolean {
  const boat = aboardBoat(state);
  if (!boat) return refuse(state, who, 'notAboard');
  const dock = dockNear(state, who);
  if (!dock) return refuse(state, who, 'noDock');
  const w = state.world;
  // The landing tile must be dry land: not water, not under the tide.
  if (w && isFlooded(state, dock.x, dock.y)) return refuse(state, who, 'flooded');
  if (!w || boatPassable(w, dock.x, dock.y) || w.solidAt(dock.x, dock.y) !== 0)
    return refuse(state, who, 'water');
  placeOnTile(state, who, dock.x, dock.y);
  boat.at = dock.id;
  state.boats.aboard = null;
  emit(state.events, { type: 'boatLeft', who, tier: boat.tier, dock: dock.id });
  return true;
}

/** Builds a boat at the dry dock. One of each tier at most. */
export function build(state: SimState, who: EntityId, tier: BoatTierId): boolean {
  const inv = getComp(state.entities, who, 'inventory');
  if (!inv) return false;
  if (isAboard(state)) return refuse(state, who, 'aboard');
  if (!inDryDock(state, who)) return refuse(state, who, 'noBay');
  if (boatOf(state, tier)) return refuse(state, who, 'owned');
  const b = BOATS_BALANCE[tier];
  if (pointsOf(state, who, 'skill.woodworking') < b.rank) return refuse(state, who, 'rank');
  if (b.build.some(([item, n]) => countItem(inv, item) < n)) return refuse(state, who, 'materials');
  for (const [item, n] of b.build) removeItem(inv, item, n);
  state.boats.owned[tier] = newBoat(tier);
  addXp(state, who, 'skill.woodworking', BOAT_RULES.buildXp[BOAT_TIERS.indexOf(tier)] ?? 0);
  // The first keel is a Thread step (POW-M8-06 part C2b): the journal remembers each tier built.
  const j = getComp(state.entities, who, 'journal');
  const flag = `${BOAT_BUILT_FLAG}.${tier}`;
  if (j && !j.flags.includes(flag)) j.flags.push(flag);
  emit(state.events, { type: 'boatBuilt', who, tier });
  return true;
}

/** Repairs a boat at the dry dock: the full hull back, the hole closed. */
export function repair(state: SimState, who: EntityId, tier: BoatTierId): boolean {
  const inv = getComp(state.entities, who, 'inventory');
  if (!inv) return false;
  if (isAboard(state)) return refuse(state, who, 'aboard');
  if (!inDryDock(state, who)) return refuse(state, who, 'noBay');
  const boat = boatOf(state, tier);
  if (!boat) return refuse(state, who, 'noBoat');
  const b = BOATS_BALANCE[tier];
  if (boat.hull >= b.hull && !boat.holed) return refuse(state, who, 'noHull');
  if (pointsOf(state, who, 'skill.woodworking') < b.rank) return refuse(state, who, 'rank');
  if (b.repair.some(([item, n]) => countItem(inv, item) < n))
    return refuse(state, who, 'materials');
  for (const [item, n] of b.repair) removeItem(inv, item, n);
  boat.hull = b.hull;
  boat.holed = false;
  boat.at = boat.home;
  emit(state.events, { type: 'boatRepaired', who, tier });
  return true;
}

export { damageHull } from './boatMoor';

/** Moves a bag stack into the hold (`put`) or a hold stack into the bag (`take`). Ledger-neutral. */
export function moveHold(
  state: SimState,
  who: EntityId,
  tier: BoatTierId,
  dir: 'put' | 'take',
  slot: number,
): boolean {
  const inv = getComp(state.entities, who, 'inventory');
  const boat = boatOf(state, tier);
  if (!inv || !boat) return refuse(state, who, 'noBoat');
  if (boat.hold.length === 0) return refuse(state, who, 'noHold');
  // Reachable aboard, or at the berth (standing at the dock the boat lies at).
  const reach =
    state.boats.aboard === tier ||
    (state.boats.aboard === null && boat.at !== null && dockNear(state, who)?.id === boat.at);
  if (!reach) return refuse(state, who, 'absent');
  const from = dir === 'put' ? inv.slots : boat.hold;
  const to = dir === 'put' ? boat.hold : inv.slots;
  const stack = from[slot];
  if (!stack) return false;
  const left = addStack(to, { ...stack });
  const moved = stack.qty - left;
  if (moved === 0) return refuse(state, who, 'holdFull');
  if (left === 0) from[slot] = null;
  else stack.qty = left;
  emit(state.events, { type: 'boatHold', who, tier });
  return true;
}

/** The boat command, from `applyAvatarCommand`. */
export function boatCommand(state: SimState, who: EntityId, c: BoatCommand): void {
  const tier = c.tier;
  if (c.op === 'leave') {
    leave(state, who);
    return;
  }
  if (!tier || !BOAT_TIERS.includes(tier)) return;
  if (c.op === 'board') board(state, who, tier);
  else if (c.op === 'build') build(state, who, tier);
  else if (c.op === 'repair') repair(state, who, tier);
  else if (c.slot !== undefined) moveHold(state, who, tier, c.op, c.slot);
}

/**
 * The interact press that is a boat's: aboard, at a dock where one of the player's boats lies (or is
 * moored), or in the dry dock bay. It opens the boat sheet (the sheet sends the board, leave, build,
 * repair and hold commands). Returns true if the press was a boat's. A press that has nothing to do
 * with a boat goes on to whatever else is in front.
 */
export function interactDock(state: SimState, who: EntityId): boolean {
  const mode = boatSheetMode(state, who);
  if (!mode) return false;
  emit(state.events, { type: 'boatSheet', who, mode });
  return true;
}

export type BoatSheetMode = 'aboard' | 'dock' | 'yard';

/** Which boat sheet a press would open here, or null. */
export function boatSheetMode(state: SimState, who: EntityId): BoatSheetMode | null {
  if (isAboard(state)) return 'aboard';
  if (inDryDock(state, who)) return 'yard';
  const dock = dockNear(state, who);
  if (!dock) return null;
  for (const t of BOAT_TIERS) {
    const boat = boatOf(state, t);
    if (boat && (boat.at === dock.id || boat.home === dock.id)) return 'dock';
  }
  return null;
}

/** Sends every boat home: a Waystone, sleep, logging out. */
export const moor = moorBoats;

/** Where the player's boat floats while it lies at a dock: for drawing the berth. */
export function berthedAt(
  state: SimState,
): { tier: BoatTierId; x: number; y: number; dock: string }[] {
  const out: { tier: BoatTierId; x: number; y: number; dock: string }[] = [];
  if (state.region === undefined) return out;
  for (const t of BOAT_TIERS) {
    const boat = boatOf(state, t);
    const dock = boat?.at ? DOCK_BY_ID[boat.at] : undefined;
    if (!boat || !dock || dock.region !== currentRegion(state)) continue;
    const b = berthTile(state, dock);
    if (b) out.push({ tier: t, x: b.x, y: b.y, dock: dock.id });
  }
  return out;
}
