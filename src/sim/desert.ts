import { DESERT } from '../content/balance/desert';
import { campOn, inMirage, type CampDef } from '../content/world/camps';
import { heatStepAt } from '../content/world/coldGround';
import { inShadow, shadowAt, sunPct } from '../content/world/shade';
import { Terrain } from '../content/world/tileset';
import type { RoomDef } from '../content/world/fixtures';
import { roomAt } from '../content/world/rooms';
import { getComp, query, type EntityId } from './kernel/entities';
import { emit } from './kernel/events';
import { SUBPX } from './kernel/fixed';
import { activeMods, modPct } from './mods';
import { pointsOf } from './skills';
import { applyStatus } from './statuses';
import type { SimState } from './state';
import { feetTile } from './tide';
import { currentWeather, dayIndex, dayPhase, minuteOfDay } from './time';

/**
 * The Glass Desert's rules (POW-M9-06, regions/07 "Rules of the desert"): the sun fills the gauge
 * Frostspine's cold fills, shade empties it, and by night the sand is cold instead. Sand slows boots,
 * glass carries the sound of running, and the caravan city stands at a well by the day of the week.
 */
const S = DESERT.sun;
const TILE = 16;

export const inDesert = (state: SimState): boolean => state.region === 'glass_desert';

/** True while the gauge in the desert means heat and not cold. */
export const isHot = (state: SimState): boolean =>
  inDesert(state) && (sunPct(minuteOfDay(state.worldTick)) > 0 || inSunRoom(state));

const roomOf = (state: SimState, who: EntityId): RoomDef | null => {
  const p = getComp(state.entities, who, 'pos');
  if (!p) return null;
  const t = feetTile(p);
  return state.region === undefined ? null : roomAt(t.x, t.y, state.region);
};

/** True in a room with no roof to it, where the sun gets in whatever the hour (POW-M9-07). */
const inSunRoom = (state: SimState): boolean =>
  query(state.entities, 'avatar').some((who) => roomOf(state, who)?.sun !== undefined);

/** True where nothing notices `who`: a quiet room, or one still asleep (POW-M9-07). */
const hushedFor = (state: SimState, who: EntityId): boolean =>
  state.hushed !== undefined && state.hushed.includes(roomOf(state, who)?.id ?? '');

/** The well the caravan city stands at now. */
export const campNow = (state: SimState): CampDef => campOn(dayIndex(state.worldTick));

/** True where something tall stands between a point (sub-pixels, at the feet) and the sun. */
export function shadedAt(state: SimState, x: number, y: number): boolean {
  const cast = shadowAt(minuteOfDay(state.worldTick));
  const w = state.world;
  if (!cast || !w?.objectAt) return false;
  return inShadow((tx, ty) => w.objectAt!(tx, ty), x / SUBPX / TILE, (y / SUBPX - 2) / TILE, cast);
}

/** Points a second the sun, or the night, does to `who` now, before clothes. */
export function desertExposure(state: SimState, who: EntityId): number {
  const p = getComp(state.entities, who, 'pos');
  if (!p) return 0;
  const t = feetTile(p);
  if (inMirage(state.region, t.x, t.y)) return 0;
  const step = heatStepAt(state.region, t.x, t.y);
  if (step === null) return 0;
  const minute = minuteOfDay(state.worldTick);
  const sun = sunPct(minute);
  if (sun === 0) return dayPhase(state.worldTick) === 'night' ? S.night[step] : 0;
  if (shadedAt(state, p.x, p.y)) return 0;
  return (S.exposure[step] * sun * (S.sky[currentWeather(state)] ?? 100)) / 10000;
}

/** Points a second the avatar's clothes and mount keep off by day. */
export function heatWorn(state: SimState, who: EntityId): number {
  const eq = getComp(state.entities, who, 'inventory')?.equipment;
  let n = 0;
  if (eq) for (const s of Object.values(eq)) if (s) n += S.worn[s.item] ?? 0;
  const tm = state.taming;
  const mount = tm?.mounted ? tm.owned.find((o) => o.id === tm.active) : undefined;
  return n + (mount ? (S.mount[mount.kind] ?? 0) : 0);
}

/** How fast the heat fills the gauge, percent: a Cool Head elixir halves it. */
export const heatFill = (state: SimState, who: EntityId): number =>
  Math.max(0, 100 + modPct(activeMods(state, who), 'heatFillPct'));

/** Drinks from the water skin. False, with nothing done, when it is empty or nobody is hot. */
export function drinkSkin(state: SimState, who: EntityId): boolean {
  const f = state.frost;
  if (f.skin <= 0 || f.cold <= 0) {
    emit(state.events, { type: 'waterSkin', who, left: f.skin, ok: false });
    return false;
  }
  f.skin--;
  f.cold = Math.max(0, f.cold - S.drink);
  emit(state.events, { type: 'waterSkin', who, left: f.skin, ok: true });
  return true;
}

/** Drinks at a well, and fills a water skin that is carried. */
export function useWell(state: SimState, who: EntityId, wets = false): void {
  const f = state.frost;
  f.cold = Math.max(0, f.cold - S.drink);
  const inv = getComp(state.entities, who, 'inventory');
  const filled =
    f.skin < S.skinDrinks && (inv?.slots.some((s) => s?.item === 'item.water_skin') ?? false);
  if (filled) f.skin = S.skinDrinks;
  emit(state.events, { type: 'well', who, filled });
  // A trough to put your arms in (the Salt Maze, POW-M9-07).
  if (!wets) return;
  applyStatus(state, who, 'wet', who, { ticks: DESERT.rooms.wetTicks });
  emit(state.events, { type: 'handsWet', who });
}

/** The share of walking speed soft sand leaves, percent. A camel does not mind it. */
export function dunePct(state: SimState, who: EntityId): number {
  if (!inDesert(state)) return 100;
  const tm = state.taming;
  if (tm?.mounted && tm.owned.find((o) => o.id === tm.active)?.kind === 'creature.saltback_camel')
    return 100;
  const p = getComp(state.entities, who, 'pos');
  if (!p) return 100;
  const t = feetTile(p);
  return state.world?.terrainAt?.(t.x, t.y, 0) === Terrain.Dune && !inMirage(state.region, t.x, t.y)
    ? DESERT.duneWalk
    : 100;
}

/**
 * How far off a creature notices `who`, percent: glass rings under anybody running on it, and a room
 * that is hushed hears nothing.
 */
export function glassPct(state: SimState, who: EntityId): number {
  if (!inDesert(state)) return 100;
  if (hushedFor(state, who)) return 0;
  if (!getComp(state.entities, who, 'avatar')?.sprinting) return 100;
  const p = getComp(state.entities, who, 'pos');
  if (!p) return 100;
  const t = feetTile(p);
  return state.world?.terrainAt?.(t.x, t.y, 0) === Terrain.Glass ? DESERT.glassNotice : 100;
}

/** What a way out that is not a road asks for, or null when this avatar may take it now. */
export function wayShut(
  state: SimState,
  who: EntityId,
  needs: 'ford' | 'glide',
): 'ox' | 'taming' | 'wet' | 'gale' | 'still' | null {
  const w = currentWeather(state);
  if (needs === 'glide') {
    if (pointsOf(state, who, 'skill.gale') < DESERT.ways.glide.gale) return 'gale';
    return w === 'snow' || w === 'blizzard' ? null : 'still';
  }
  const tm = state.taming;
  const ox = tm?.mounted ? tm.owned.find((o) => o.id === tm.active) : undefined;
  if (ox?.kind !== DESERT.ways.ford.mount) return 'ox';
  if (pointsOf(state, who, 'skill.taming') < DESERT.ways.ford.taming) return 'taming';
  return w === 'rain' || w === 'storm' ? 'wet' : null;
}
