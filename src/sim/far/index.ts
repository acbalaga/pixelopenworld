import { FAR, FAR_GROUND, FAR_STONE, FAR_WARN } from '../../content/balance/unwritten';
import type { FarLand } from '../../content/world/unwritten/lands';
import { ATTACKS } from '../../content/combat/attacks';
import { tilesetId } from '../../content/world/tileset';
import { ITEMS } from '../../content/items';
import { weaponTier } from '../combat/outmatched';
import { DAY_TICKS } from '../time';
import { emit } from '../kernel/events';
import { dirStep } from '../kernel/fixed';
import { getComp, query, type EntityId } from '../kernel/entities';
import type { SimState } from '../state';
import { feetTile } from '../tide';
import { throughStair } from '../world/far/below';
import { newFarState } from '../farState';
import { CLUE_LOOK, isClue } from '../../content/world/unwritten/ids';
import { madeIn } from '../world/far/places';
import { isBelow } from '../../content/world/unwritten/slot';
import { outpostIn } from '../world/far/outposts';
import { farDistance, farTier, landAt, wallAt } from '../world/far/place';
import { dress, holds, noticed, sightPct, takes, turn } from './creatures';
import { claim, claimCoin, clears, giveUp, outpostHere, whyNotClaim, whyNotGiveUp } from './claims';
import { absent, foesIn, foesSystem, hearFoe, heard, leaving, unseen } from './foes';
import { huntsIn } from './hunt';
import { keepOdd, oddsIn, passer } from './odd';
import type { FarSim } from './hook';

/** The rules of the Unwritten's lands (POW-M11-02, design/17), built on the ones the Continent has. */

const TALL = new Set([0, 1, 2].map((v) => tilesetId(`tile.long_grass_${v}`)));

/** The land of the last tile asked for: the sky, the cold and every creature's eyes ask many times a tick. */
let last: { x: number; y: number; land: FarLand } | null = null;
function landOf(x: number, y: number): FarLand {
  if (last?.x !== x || last.y !== y) last = { x, y, land: landAt(x, y) };
  return last.land;
}

function landNow(state: SimState): FarLand | null {
  const who = query(state.entities, 'avatar', 'pos')[0];
  const p = who === undefined ? undefined : getComp(state.entities, who, 'pos');
  if (!p) return null;
  const t = feetTile(p);
  // No sky, no wind and no sun in the rooms below.
  return isBelow(t.y) ? null : landOf(t.x, t.y);
}

/** Whether somebody stands in grass taller than they are. */
export function inTallGrass(state: SimState, who: EntityId): boolean {
  const p = getComp(state.entities, who, 'pos');
  if (!p) return false;
  const t = feetTile(p);
  return tallAt(state, t.x, t.y);
}

const tallAt = (state: SimState, x: number, y: number): boolean =>
  TALL.has(state.world?.objectAt?.(x, y) ?? 0) && !state.far?.cut?.[`${x},${y}`];

function cut(state: SimState, x: number, y: number): void {
  if (tallAt(state, x, y))
    ((state.far ??= newFarState()).cut ??= {})[`${x},${y}`] = state.worldTick + DAY_TICKS;
}

/**
 * A swing in tall grass cuts what is ahead, three wide, and a roll lays flat what it goes through. The way
 * stays open for a day (design/17, Long Grass).
 */
function cuts(state: SimState): void {
  for (const who of query(state.entities, 'avatar', 'fighter', 'pos')) {
    if (getComp(state.entities, who, 'fighter')?.state !== 'dodge') continue;
    const t = feetTile(getComp(state.entities, who, 'pos')!);
    cut(state, t.x, t.y);
  }
  for (const e of state.events.list) {
    if (e.type !== 'attackStarted' || ATTACKS[e.attack]?.projectile) continue;
    const a = getComp(state.entities, e.id, 'avatar');
    const p = getComp(state.entities, e.id, 'pos');
    if (!a || !p) continue;
    const t = feetTile(p);
    const d = dirStep(a.facing);
    for (const [x, y] of [
      [t.x, t.y],
      ...[-1, 0, 1].map((n) => [t.x + d.x - n * d.y, t.y + d.y + n * d.x]),
    ] as [number, number][])
      cut(state, x, y);
  }
}

/** Lets cut grass grow back, and forgets the oldest past what a save keeps. */
function grows(state: SimState): void {
  const far = state.far;
  if (!far?.cut) return;
  const kept = Object.entries(far.cut)
    .filter(([, t]) => t > state.worldTick)
    .slice(-FAR_GROUND.cutKept);
  if (kept.length > 0) far.cut = Object.fromEntries(kept);
  else delete far.cut;
}

/** Forgets the warnings of tiers well past where the player is now: they are met again on the next trip. */
function forget(state: SimState): void {
  const who = query(state.entities, 'avatar', 'pos')[0];
  const p = who === undefined ? undefined : getComp(state.entities, who, 'pos');
  if (!p || !state.farMet) return;
  const t = feetTile(p);
  const here = farTier(Math.floor(t.x / 32), Math.floor(t.y / 32));
  for (const k of Object.keys(state.farMet))
    if (Number(k) >= here + FAR_WARN.forget) delete state.farMet[Number(k)];
}

/** The tier of land that what somebody wears and holds is good for: the weapon counts as much as the armor. */
export function gearTier(state: SimState, who: EntityId): number {
  const worn = getComp(state.entities, who, 'inventory')?.equipment;
  const of = (s: 'head' | 'body' | 'legs'): number => ITEMS[worn?.[s]?.item ?? '']?.tier ?? 0;
  return Math.floor((weaponTier(state, who) + (of('head') + of('body') + of('legs')) / 3) / 2);
}

function tells(state: SimState, who: EntityId): void {
  const p = getComp(state.entities, who, 'pos');
  if (!p) return;
  const t = feetTile(p);
  const tier = farTier(Math.floor(t.x / 32), Math.floor(t.y / 32));
  emit(state.events, { type: 'landTold', who, tier, gear: gearTier(state, who) });
  hearFoe(state, who);
}

/** How far out the player has been, and the outposts they have come to. Once a second is often enough. */
function record(state: SimState): void {
  const who = query(state.entities, 'avatar', 'pos')[0];
  const p = who === undefined ? undefined : getComp(state.entities, who, 'pos');
  if (who === undefined || !p) return;
  const t = feetTile(p);
  const [cx, cy] = [Math.floor(t.x / 32), Math.floor(t.y / 32)];
  if (isBelow(t.y)) return;
  const far = (state.far ??= newFarState());
  far.furthest = Math.max(far.furthest, farDistance(cx, cy));
  const land = landOf(t.x, t.y);
  if (!wallAt(t.x, t.y) && !(far.lands ??= []).includes(land)) far.lands.push(land);
  const o = outpostIn(cx, cy);
  if (o && Math.max(Math.abs(o.x - t.x), Math.abs(o.y - t.y)) <= FAR_STONE.found)
    find(state, who, o.id);
  const made = madeIn(cx, cy)?.made;
  if (made && Math.max(Math.abs(made.x - t.x), Math.abs(made.y - t.y)) <= FAR_STONE.found)
    find(state, who, made.id);
}

/** Notes a clue down as read, the first time. */
function reads(state: SimState): void {
  for (const e of state.events.list) {
    if (e.type !== 'lookedAt' || !e.look.startsWith(CLUE_LOOK)) continue;
    const id = e.look.slice(CLUE_LOOK.length);
    const far = (state.far ??= newFarState());
    if (isClue(id) && !far.read.includes(id)) far.read.push(id);
  }
}

/** Notes a place down as found, the first time. */
export function find(state: SimState, who: EntityId, place: string): void {
  const far = (state.far ??= newFarState());
  if (far.seen.includes(place)) return;
  far.seen.push(place);
  emit(state.events, { type: 'farFound', who, place });
}

export const FAR_SIM: FarSim = {
  clears: (state, c) => {
    clears(state, c);
    oddsIn(state, c);
    foesIn(state, c);
    huntsIn(state, c);
  },
  absent,
  heard,
  passer,
  claims: { here: outpostHere, coin: claimCoin, whyNotClaim, claim, whyNotGiveUp, giveUp },
  tells,
  through: throughStair,
  system: (state) => {
    reads(state);
    cuts(state);
    foesSystem(state);
    if (state.tick % 30 !== 0) return;
    grows(state);
    forget(state);
    record(state);
    keepOdd(state);
  },
  landNow,
  exposure: (_state, tx, ty) => {
    if (isBelow(ty)) return null;
    const land = landOf(tx, ty);
    if (land !== 'white_fells' && land !== 'red_waste') return null;
    const tier = farTier(Math.floor(tx / 32), Math.floor(ty / 32));
    return tier >= FAR.bands.harsh ? 'c' : 'b';
  },
  dress,
  turn: (state, id, ai, def) => leaving(state, id, ai) || turn(state, id, ai, def),
  holds,
  noticed,
  notices: (state, by, who) =>
    unseen(state, by, who)
      ? 0
      : (sightPct(state, by) * (inTallGrass(state, who) ? FAR_GROUND.grassNotice : 100)) / 100,
  takes,
};
