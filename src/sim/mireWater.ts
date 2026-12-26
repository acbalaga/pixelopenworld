import { rootshod } from './undercroft';
import { MIRE } from '../content/balance/mire';
import { TAMEABLES } from '../content/taming';
import { Terrain } from '../content/world/tileset';
import { getComp, type EntityId } from './kernel/entities';
import type { SimState } from './state';
import { onStilts } from './stilts';
import { feetTile } from './tide';
import { DAY_MINUTES, minuteOfDay } from './time';

/**
 * Sunken Mire's water (POW-M9-02, regions/05-sunken-mire section 3). Knee-deep water slows whoever
 * wades and gives them away while they move. Bad water poisons whoever stands in it, and at night
 * it comes over the low ground. Stilts walk above both. Where water stands is a pure function of the
 * terrain and the world tick, so an offline run and an online run agree.
 */

/** Minutes of the day (dawn is 0 to 4) that the bad water rises over, at dusk, and falls over, at dawn. */
const RISE = { from: 34, to: 38 } as const;
const FALL = { from: 0, to: 4 } as const;

/** Each tile of low ground goes under at its own moment, 0 to 1 through the rise, and so it creeps. */
function creep(tx: number, ty: number): number {
  const h = (Math.imul(tx, 73856093) ^ Math.imul(ty, 19349663)) >>> 0;
  return ((h ^ (h >>> 13)) % 997) / 997;
}

/** True while the bad water is over this tile of low ground at a world tick. */
export function lowGroundUnder(tick: number, tx: number, ty: number): boolean {
  const m = minuteOfDay(tick) % DAY_MINUTES;
  const c = creep(tx, ty);
  if (m >= RISE.to) return true;
  if (m >= RISE.from) return m >= RISE.from + c * (RISE.to - RISE.from);
  return m < FALL.from + c * (FALL.to - FALL.from);
}

/** True where a cleanser holds the water clean. */
export function clearedAt(state: SimState, tx: number, ty: number): boolean {
  const r = MIRE.bad.clearRadius;
  return state.mire.cleared.some(
    (c) =>
      c.region === state.region &&
      c.until > state.worldTick &&
      Math.hypot(c.x - tx, c.y - ty) <= r + 0.5,
  );
}

/** True where a drained channel has left bad water standing (POW-M9-03 part A, the Weir). */
const dregsAt = (state: SimState, tx: number, ty: number): boolean =>
  state.dregs?.some((r) => tx >= r.x && tx < r.x + r.w && ty >= r.y && ty < r.y + r.h) ?? false;

/** True where the tile is bad water now: a standing pool, or low ground after dark. */
export function badWaterAt(state: SimState, tx: number, ty: number): boolean {
  if (dregsAt(state, tx, ty)) return !clearedAt(state, tx, ty);
  const t = state.world?.terrainAt?.(tx, ty, 0);
  if (t !== Terrain.Murk && t !== Terrain.LowBog) return false;
  if (t === Terrain.LowBog && !lowGroundUnder(state.worldTick, tx, ty)) return false;
  return !clearedAt(state, tx, ty);
}

/** True where the tile is water to wade in: knee-deep, bad, or low ground after dark. */
export function wadingAt(state: SimState, tx: number, ty: number): boolean {
  const t = state.world?.terrainAt?.(tx, ty, 0);
  if (t === Terrain.Wade || t === Terrain.Murk || dregsAt(state, tx, ty)) return true;
  return t === Terrain.LowBog && lowGroundUnder(state.worldTick, tx, ty);
}

/** The tile under an entity's feet is water to wade in. */
export function inWater(state: SimState, who: EntityId): boolean {
  const p = getComp(state.entities, who, 'pos');
  if (!p) return false;
  const t = feetTile(p);
  return wadingAt(state, t.x, t.y);
}

/** True while the player rides a mount that wades at its full speed (the Fen Ox). */
function ridingWader(state: SimState): boolean {
  const tm = state.taming;
  if (!tm?.mounted || tm.active < 0) return false;
  const c = tm.owned.find((o) => o.id === tm.active);
  return c !== undefined && TAMEABLES[c.kind]?.wades === true;
}

/** The percent of its speed `who` keeps where it stands: less in water, none lost on stilts or a wader. */
export function wadePct(state: SimState, who: EntityId): number {
  const wet = inWater(state, who);
  if (onStilts(state, who)) return wet ? MIRE.stilts.speedPct : MIRE.stilts.landPct;
  if (!wet || ridingWader(state) || rootshod(state, who)) return 100;
  return MIRE.wade.speedPct;
}

/** True while `who` sends out ripples: wading, and moving. Standing still sends none. */
export function rippling(state: SimState, who: EntityId): boolean {
  if (onStilts(state, who) || state.boats?.aboard) return false;
  const v = getComp(state.entities, who, 'vel');
  return v !== undefined && (v.x !== 0 || v.y !== 0) && inWater(state, who);
}

/** Percent of its notice range `by` has for `who`: farther for ripples, if it stands in water too. */
export function ripplePct(state: SimState, who: EntityId, by: EntityId): number {
  return rippling(state, who) && inWater(state, by) ? MIRE.wade.noticePct : 100;
}

/** True if bad water does nothing to `who`: on stilts, in the saddle, in waxed waders, or on an antidote. */
export function badWaterProof(state: SimState, who: EntityId): boolean {
  if (onStilts(state, who) || state.taming?.mounted) return true;
  if ((state.poisonProof?.[who] ?? 0) > state.worldTick) return true;
  return getComp(state.entities, who, 'inventory')?.equipment.legs?.item === 'item.waders_waxed';
}
