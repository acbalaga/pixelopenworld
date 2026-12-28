import { TIDE_CLOCK as T, TIDE_FISHING } from '../content/balance/tide';
import { TIME } from '../content/balance/time';
import { getComp, destroy, query, type EntityId } from './kernel/entities';
import { emit } from './kernel/events';
import { SUBPX } from './kernel/fixed';
import { blocks } from './systems/collision';
import { currentRegion } from './region';
import { roomAt } from '../content/world/rooms';
import { arriveAt } from './doorstep';
import type { SimState } from './state';
import { DAY_TICKS, weekOf } from './time';
import { TileWorld } from './world/world';
import { Terrain } from '../content/world/tileset';

/**
 * The tide (POW-M8-04 part C, regions/03-saltreach section 3). Everything here is a pure function of
 * the world tick, so it is never saved and an offline run and an online run agree. Height runs 0
 * (lowest) to 100 (highest). A tidal tile of band `b` is under water while the height is at least
 * `b * 10`. Units: a tick is 1/60 of an in-game minute; heights are plain numbers.
 */

/** Ticks from one low to the next. */
export const TIDE_PERIOD_TICKS = T.periodMinutes * T.minuteTicks;
/** Ticks from a low to the next high, and so between every two turns. */
export const TIDE_HALF_TICKS = TIDE_PERIOD_TICKS / 2;

const WEEK_TICKS = 7 * DAY_TICKS;
/** The in-game week starts at dawn, `startMinute` real minutes before tick 0 counts a day. */
const WEEK_SHIFT = TIME.startMinute * TIME.ticksPerMinute;

/** How far the range is stretched at a tick: 1 at the spring peak, `neap` at the neap. */
function swell(tick: number): number {
  const sinceWeek = (((tick + WEEK_SHIFT) % WEEK_TICKS) + WEEK_TICKS) % WEEK_TICKS;
  const a = (2 * Math.PI * (sinceWeek - T.springAtDays * DAY_TICKS)) / WEEK_TICKS;
  return T.neap + (1 - T.neap) * (0.5 + 0.5 * Math.cos(a));
}

/** The tide height, 0 to 100, at a tick. Low at tick 0 and every `TIDE_PERIOD_TICKS` after. */
export function tideHeight(tick: number): number {
  const phase = (2 * Math.PI * tick) / TIDE_PERIOD_TICKS;
  return T.mid - T.mid * swell(tick) * Math.cos(phase);
}

/** True while a tile of this band is under water at this height. */
export function floodedAt(height: number, band: number): boolean {
  return band > 0 && height >= band * T.floodStep;
}

export type TideTurn = { tick: number; kind: 'low' | 'high'; height: number };

/** The next `n` turns of the tide after `tick`: lows and highs, in order, with time and height. */
export function nextTurns(tick: number, n: number): TideTurn[] {
  const out: TideTurn[] = [];
  let k = Math.floor(tick / TIDE_HALF_TICKS) + 1;
  while (out.length < n) {
    const at = k * TIDE_HALF_TICKS;
    out.push({ tick: at, kind: k % 2 === 0 ? 'low' : 'high', height: tideHeight(at) });
    k++;
  }
  return out;
}

/**
 * How far through the low-tide window a tick is, 0 to 1, or null at high tide. The window is the
 * half period around a low (the height below the middle), so it opens a quarter period before the
 * low and closes a quarter period after it. Kingclaw walks its line by this.
 */
export function lowWindow(tick: number): number | null {
  const p =
    (((tick + TIDE_PERIOD_TICKS / 4) % TIDE_PERIOD_TICKS) + TIDE_PERIOD_TICKS) % TIDE_PERIOD_TICKS;
  return p < TIDE_HALF_TICKS ? p / TIDE_HALF_TICKS : null;
}

/** True when the tide is coming in at this tick, false when it is going out. */
export function isRising(tick: number): boolean {
  return Math.floor(tick / TIDE_HALF_TICKS) % 2 === 0;
}

/** The tick of the lowest low in an in-game week (`weekOf`). */
export function lowestOfWeek(week: number): number {
  const start = week * WEEK_TICKS - WEEK_SHIFT;
  let best = -1;
  let bestH = Infinity;
  for (
    let k = Math.ceil(start / TIDE_PERIOD_TICKS);
    k * TIDE_PERIOD_TICKS < start + WEEK_TICKS;
    k++
  ) {
    const at = k * TIDE_PERIOD_TICKS;
    const h = tideHeight(at);
    if (h < bestH) {
      bestH = h;
      best = at;
    }
  }
  return best;
}

/**
 * True from one in-game hour before the week's lowest low to one hour after. Content that waits on
 * the lowest tide (the Tidewell grotto, the tide-gated door) asks this and never reads the height.
 */
export function isLowestTide(tick: number): boolean {
  const low = lowestOfWeek(weekOf(tick));
  return Math.abs(tick - low) <= T.lowestWindowMinutes * T.minuteTicks;
}

/** The tick a band first floods on the way up at or after `tick`, searched to the next high. */
export function nextFloodTick(tick: number, band: number): number | null {
  const stop = tick + TIDE_PERIOD_TICKS;
  for (let t = tick; t <= stop; t++)
    if (floodedAt(tideHeight(t), band) && !floodedAt(tideHeight(t - 1), band)) return t;
  return null;
}

/** The tide band of a tile of the loaded world (0 when it never floods). */
export function tideBandOf(state: SimState, tx: number, ty: number): number {
  return state.world?.tideBandAt?.(tx, ty) ?? 0;
}

/**
 * True while a tidal tile is under water. Collision, movement, spawners, Travelers, the map and the
 * renderer all read this one answer (the loaded world carries the same height, set once a tick).
 */
export function isFlooded(state: SimState, tx: number, ty: number): boolean {
  return floodedAt(heightAtRow(state, ty), tideBandOf(state, tx, ty));
}

/**
 * The water height that governs a row of tiles: the tide, or the level a sluice holds in its own
 * rows (POW-M8-06 part B1). Without a loaded tile world it is the tide.
 */
export function heightAtRow(state: SimState, ty: number): number {
  const w = state.world;
  const hold = w instanceof TileWorld ? w.hold : null;
  return hold && ty >= hold.y0 && ty < hold.y1 ? hold.height : tideHeight(state.worldTick);
}

/** True while the map object `id` (a node or a fixture) stands on a flooded tile. */
export function entityFlooded(state: SimState, id: EntityId): boolean {
  const p = getComp(state.entities, id, 'pos');
  if (!p) return false;
  const tx = Math.floor(p.x / SUBPX / 16);
  const ty = Math.floor((p.y / SUBPX - 1) / 16);
  return floodedAt(heightAtRow(state, ty), tideBandOf(state, tx, ty));
}

/** The tile under a body's feet. */
export function feetTile(p: { x: number; y: number }): { x: number; y: number } {
  return { x: Math.floor(p.x / SUBPX / 16), y: Math.floor((p.y / SUBPX - 1) / 16) };
}

/** True if the tile is water the avatar can swim: Shallows, or a tidal tile under the tide. */
export function swimmableAt(state: SimState, tx: number, ty: number): boolean {
  const w = state.world;
  if (!w) return false;
  return w.terrainAt?.(tx, ty, 0) === Terrain.Shallows || isFlooded(state, tx, ty);
}

export const NSEW: readonly (readonly [number, number])[] = [
  [0, -1],
  [1, 0],
  [0, 1],
  [-1, 0],
];

export const tileKey = (x: number, y: number): number => (y + 100000) * 200003 + (x + 100000);

/**
 * Whether the `ok` tiles that (x, y) is one of run on to `need` of them. `small` keeps the tiles of
 * those that do not, so each is counted once a search.
 */
export function runsOn(
  x: number,
  y: number,
  need: number,
  ok: (x: number, y: number) => boolean,
  small: Set<number>,
): boolean {
  if (small.has(tileKey(x, y))) return false;
  const got = [[x, y] as const];
  const had = new Set([tileKey(x, y)]);
  for (const [gx, gy] of got) {
    if (got.length >= need) return true;
    for (const [dx, dy] of NSEW) {
      const k = tileKey(gx + dx, gy + dy);
      if (had.has(k) || !ok(gx + dx, gy + dy)) continue;
      had.add(k);
      got.push([gx + dx, gy + dy]);
    }
  }
  for (const k of had) small.add(k);
  return got.length >= need;
}

/** The tiles that something solid and standing covers the middle of: a shut gate, a node, a stall. */
function builtOn(state: SimState): Set<number> {
  const out = new Set<number>();
  const c = state.entities.comps;
  const tile = 16 * SUBPX;
  for (const id of query(state.entities, 'pos', 'body')) {
    const b = c.body[id];
    const p = c.pos[id];
    if (!b?.solid || !p || c.ai[id] || c.avatar[id]) continue;
    const x0 = Math.ceil((p.x - b.w / 2) / tile - 0.5);
    const x1 = Math.floor((p.x + b.w / 2) / tile - 0.5);
    const y0 = Math.ceil((p.y - b.h) / tile - 0.5);
    const y1 = Math.floor(p.y / tile - 0.5);
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) out.add(tileKey(x, y));
  }
  return out;
}

/**
 * Where the sea sets someone down: the nearest shore that is dry now and was reachable on foot at low
 * water, searched breadth first through tiles that are walkable at low tide (a flooded tile is
 * walkable at low tide, open sea, walls and shut gates are not), ties broken north, east, south, west.
 *
 * Out of doors a shore has `shoreTiles` dry tiles together, so nobody is left on a rock in the flats
 * with water all round (POW-M9-28). Where there is none, and indoors, the nearest dry tile will do.
 * Null past `maxTiles` tiles searched.
 */
export function nearestDryTile(
  state: SimState,
  from: { x: number; y: number },
  maxTiles: number = T.shoreSearch,
): { x: number; y: number; steps: number } | null {
  const w = state.world;
  if (!w) return null;
  const built = builtOn(state);
  const low = (x: number, y: number): boolean =>
    blocks(w.lowSolidAt?.(x, y) ?? w.solidAt(x, y)) || built.has(tileKey(x, y));
  const dry = (x: number, y: number): boolean =>
    !low(x, y) && !swimmableAt(state, x, y) && !blocks(w.solidAt(x, y));
  const room = state.region === undefined ? null : roomAt(from.x, from.y, currentRegion(state));
  const need = room && !room.outdoors ? 1 : T.shoreTiles;
  // Dry ground looked at already and found too small.
  const small = new Set<number>();
  let first: { x: number; y: number; steps: number } | null = null;
  const seen = new Set<number>();
  const q: { x: number; y: number; d: number }[] = [{ ...from, d: 0 }];
  seen.add(tileKey(from.x, from.y));
  for (let i = 0; i < q.length && i < maxTiles; i++) {
    const c = q[i] as { x: number; y: number; d: number };
    if (dry(c.x, c.y)) {
      const at = { x: c.x, y: c.y, steps: c.d };
      if (runsOn(c.x, c.y, need, dry, small)) return at;
      first ??= at;
    }
    for (const [dx, dy] of NSEW) {
      const x = c.x + dx;
      const y = c.y + dy;
      const k = tileKey(x, y);
      if (seen.has(k) || low(x, y)) continue;
      seen.add(k);
      q.push({ x, y, d: c.d + 1 });
    }
  }
  return first;
}

/** Transient: when a search for a shore last found none, so an idle swimmer costs no search a tick. */
const NO_SHORE = new WeakMap<SimState, number>();

/**
 * Washes the avatar ashore: moves it to the nearest shore when it is in water with no stamina
 * left (swimming, or a tile flooding under it with nothing in the bar). Stamina stays 0, no loss of
 * Health or items, never drowned. A mounted avatar moves with its mount (the mount is a state of
 * the avatar, not a body of its own). Returns true if it moved. `cause` is `tide` when the tile it
 * stood on is a tidal tile under water, `swim` when it was swimming the shallows.
 */
export function strandAvatar(state: SimState, who: EntityId): boolean {
  const p = getComp(state.entities, who, 'pos');
  // A boat floats: the tide never strands a player aboard.
  if (!p || state.boats?.aboard) return false;
  const { x: tx, y: ty } = feetTile(p);
  if (!swimmableAt(state, tx, ty)) return false;
  const cause = isFlooded(state, tx, ty) ? 'tide' : 'swim';
  const since = state.tick - (NO_SHORE.get(state) ?? -Infinity);
  if (since >= 0 && since < T.shoreRetryTicks) return false;
  const to = nearestDryTile(state, { x: tx, y: ty });
  if (!to) {
    NO_SHORE.set(state, state.tick);
    return false;
  }
  p.x = (to.x * 16 + 8) * SUBPX;
  p.y = (to.y * 16 + 16 - 1) * SUBPX;
  arriveAt(state, who);
  const pools = getComp(state.entities, who, 'pools');
  if (pools) pools.sta = 0;
  // They get their breath back before they can go in again (`movement`).
  const a = getComp(state.entities, who, 'avatar');
  if (a) a.winded = true;
  emit(state.events, { type: 'tideStranded', who, cause });
  return true;
}

/** Creatures standing on a tile of a band that just flooded despawn with a splash. Nothing drops. */
function sweepCreatures(state: SimState, lo: number, hi: number): void {
  for (const id of query(state.entities, 'ai', 'pos')) {
    const p = getComp(state.entities, id, 'pos');
    if (!p) continue;
    // An amphibious creature wades; a held level (the sluice) is not rising.
    if (getComp(state.entities, id, 'body')?.amphibious) continue;
    const ty = Math.floor((p.y / SUBPX - 1) / 16);
    const w = state.world;
    const held = w instanceof TileWorld && w.hold !== null && ty >= w.hold.y0 && ty < w.hold.y1;
    if (held) continue;
    const band = tideBandOf(state, Math.floor(p.x / SUBPX / 16), ty);
    if (band <= lo || band > hi) continue;
    emit(state.events, { type: 'tideSplash', x: p.x / SUBPX, y: p.y / SUBPX });
    destroy(state.entities, id);
  }
}

/**
 * Runs first in a tick, after the stream. It sets the tide height on the loaded world, so every
 * collision query this tick sees the same tide, then strands the avatar, sweeps creatures off a band
 * that just flooded, and rings the bells (Port Brine's at every turn, Lampwick's an hour before the
 * causeway floods and at the flood).
 */
export function tideSystem(state: SimState): void {
  const w = state.world;
  if (!(w instanceof TileWorld)) return;
  const tick = state.worldTick;
  const h = tideHeight(tick);
  w.tideHeight = h;
  // A tile flooding under the avatar starts a swim (swimSystem). Only an empty bar strands it.
  for (const id of query(state.entities, 'avatar', 'pos', 'pools'))
    if ((getComp(state.entities, id, 'pools')?.sta ?? 1) <= 0) strandAvatar(state, id);
  const lvl = Math.floor(h / T.floodStep);
  const prev = Math.floor(tideHeight(tick - 1) / T.floodStep);
  if (lvl > prev) sweepCreatures(state, prev, lvl);
  if (state.region === undefined || currentRegion(state) !== 'saltreach') return;
  if (tick % TIDE_HALF_TICKS === 0)
    emit(state.events, {
      type: 'tideBell',
      bell: 'harbor',
      kind: Math.floor(tick / TIDE_HALF_TICKS) % 2 === 0 ? 'low' : 'high',
    });
  const band = T.bands.causeway;
  const warnAt = T.warnMinutes * T.minuteTicks;
  if (floodedAt(tideHeight(tick + warnAt), band) && !floodedAt(tideHeight(tick + warnAt - 1), band))
    emit(state.events, { type: 'tideBell', bell: 'lampwick', kind: 'warn' });
  if (floodedAt(h, band) && !floodedAt(tideHeight(tick - 1), band))
    emit(state.events, { type: 'tideBell', bell: 'lampwick', kind: 'flood' });
}

export type TideState = keyof typeof TIDE_FISHING.fishingBitePct;

/** Where the tide is in its turn: near low, rising, near high or falling. */
export function tideState(tick: number): TideState {
  const h = tideHeight(tick);
  if (h <= TIDE_FISHING.nearPct) return 'low';
  if (h >= 100 - TIDE_FISHING.nearPct) return 'high';
  return isRising(tick) ? 'rising' : 'falling';
}

/**
 * The percent a bite's chance changes by the tide (regions/03 section 3: more bites near high
 * tide). Every value is 0 until POW-M8-06 fills `TIDE_FISHING.fishingBitePct`.
 */
export function tideFishingBitePct(tick: number): number {
  return TIDE_FISHING.fishingBitePct[tideState(tick)];
}
