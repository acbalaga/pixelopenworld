import { T75 } from '../content/balance/techniques75';
import { RECIPES } from '../content/items/recipes';
import { mastered } from './combat/knowledge';
import { FROST } from '../content/balance/frost';
import { coldStepAt, WARM_TYPES } from '../content/world/coldGround';
import { FIXTURES } from '../content/world/fixtures';
import { roomAt } from '../content/world/rooms';
import { desertExposure, heatFill, heatWorn, inDesert, isHot } from './desert';
import { isPresent } from './fixturePresent';
import { farSim } from './far/hook';
import { flameKeeps } from './flame';
import { getComp, query, type EntityId } from './kernel/entities';
import { emit } from './kernel/events';
import { SUBPX } from './kernel/fixed';
import { activeMods, hasStatus, modAdd } from './mods';
import type { SimState } from './state';
import { feetTile } from './tide';
import { currentWeather, dayPhase } from './time';

/**
 * Frostspine's cold (POW-M9-04, regions/06-frostspine section 3). A gauge fills while the avatar is
 * outdoors: faster higher up, at night, in snow and when wet, and a blizzard doubles it. Clothes keep
 * points of it off. A fire, a Waystone, a hut or a ledge brings it down. Half full, Stamina comes back
 * slowly; full, Health drains, slowly enough to reach shelter.
 */
const C = FROST.cold;
const TILE = 16;

/** True where a fire, a Waystone or a bed keeps whoever stands there warm. */
export function warmAt(state: SimState, x: number, y: number): boolean {
  for (const id of query(state.entities, 'fixture', 'pos')) {
    const f = getComp(state.entities, id, 'fixture');
    const def = f ? FIXTURES[f.kind] : undefined;
    const reach = def ? (def.warm ?? WARM_TYPES[def.type]) : undefined;
    if (!def || !reach || (def.warmLit && !f?.open)) continue;
    if (def.when && !isPresent(state, id, def)) continue;
    const p = getComp(state.entities, id, 'pos');
    if (p && Math.hypot(p.x - x, p.y - y) <= reach * TILE * SUBPX) return true;
  }
  return false;
}

/** What a tailor makes. */
const TAILORED: ReadonlySet<string> = new Set(
  Object.values(RECIPES)
    .filter((r) => r.craft === 'tailoring')
    .map((r) => r.result),
);

/** Lined (POW-M9-10B): what clothes of the player's own making keep off besides, heat and cold alike. */
export function linedKeeps(state: SimState, who: EntityId): number {
  const eq = getComp(state.entities, who, 'inventory')?.equipment;
  if (!eq || !mastered(state, who, 'skill.tailoring')) return 0;
  let n = 0;
  for (const s of [eq.head, eq.body, eq.legs])
    if (s?.mark === 1 && TAILORED.has(s.item)) n += T75.linedKeeps;
  return n;
}

/** Points a second the avatar's clothes, mount, elixir and tonic keep off. */
export function coldKept(state: SimState, who: EntityId): number {
  const eq = getComp(state.entities, who, 'inventory')?.equipment;
  let n = linedKeeps(state, who);
  // In the sun other clothes count, and a flame is no help (POW-M9-06).
  if (isHot(state))
    return (
      n + heatWorn(state, who) + (state.frost.tonicUntil > state.worldTick ? C.tonic.keeps : 0)
    );
  if (eq) for (const s of Object.values(eq)) if (s) n += C.worn[s.item] ?? 0;
  if (modAdd(activeMods(state, who), 'chillProof') > 0) n += C.coldBlood;
  if (state.frost.tonicUntil > state.worldTick) n += C.tonic.keeps;
  const tm = state.taming;
  const mount = tm?.mounted ? tm.owned.find((o) => o.id === tm.active) : undefined;
  if (mount) n += C.mount[mount.kind] ?? 0;
  return n + flameKeeps(state, who);
}

/**
 * Points a second the cold does to `who` now, before clothes: 0 where there is none (another region,
 * under the ground, in a room with a roof).
 */
export function exposureOf(state: SimState, who: EntityId): number {
  const p = getComp(state.entities, who, 'pos');
  if (!p || state.region === undefined) return 0;
  const t = feetTile(p);
  const room = roomAt(t.x, t.y, state.region);
  // Under the ground the cold is the room's own, whatever the sky is doing (POW-M9-05).
  if (room?.sun) return room.sun;
  if (room && !room.outdoors)
    return room.chill ? room.chill + (hasStatus(state, who, 'wet') ? C.wet : 0) : 0;
  if (inDesert(state)) return desertExposure(state, who);
  const step =
    farSim(state)?.exposure(state, t.x, t.y) ?? coldStepAt(state.region, t.x, t.y);
  if (step === null) return 0;
  const w = currentWeather(state);
  let n: number = C.exposure[step];
  if (dayPhase(state.worldTick) === 'night') n += C.night;
  if (w === 'snow' || w === 'blizzard') n += C.snow;
  if (hasStatus(state, who, 'wet')) n += C.wet;
  return w === 'blizzard' ? (n * C.blizzardPct) / 100 : n;
}

/** True while the gauge is past half, so Stamina comes back slowly. */
export const isChilledThrough = (state: SimState): boolean => state.frost.cold >= C.half;

/** How fast the gauge fills, percent, whatever fills it (POW-M9-06). */
export const fillPct = (state: SimState, who: EntityId): number =>
  isHot(state) ? heatFill(state, who) : 100;

/** Takes `points` off the gauge. */
export function warmBy(state: SimState, points: number): void {
  state.frost.cold = Math.max(0, state.frost.cold - points);
}

/** A cooked dish warms whoever eats it, and the tonic keeps the cold off for a while. */
export function warmedByFood(state: SimState, item: string, dish: boolean): void {
  if (item === (isHot(state) ? 'item.cooling_tonic' : 'item.warming_tonic')) {
    state.frost.tonicUntil = state.worldTick + C.tonic.ticks;
    warmBy(state, C.tonic.gives);
  } else if (dish) warmBy(state, C.dish);
}

/** Holds the hand warmer. False, with nothing done, while it is still heating or nobody is cold. */
export function useHandWarmer(state: SimState, who: EntityId): boolean {
  if (state.frost.cold <= 0 || state.worldTick < state.frost.warmerAt) {
    emit(state.events, { type: 'handWarmer', who, ok: false });
    return false;
  }
  warmBy(state, C.handWarmer.gives);
  state.frost.warmerAt = state.worldTick + C.handWarmer.restTicks;
  emit(state.events, { type: 'handWarmer', who, ok: true });
  return true;
}
