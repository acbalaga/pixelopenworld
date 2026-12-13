import { LANTERN_BALANCE as L } from '../content/balance/lanterns';
import { ITEMS } from '../content/items';
import { isTrunkTile } from '../content/world/tileset';
import { addStack } from './stacks';
import { getComp, type EntityId } from './kernel/entities';
import { emit } from './kernel/events';
import { tileAhead } from './ahead';
import { currentRegion } from './region';
import type { SimState } from './state';
import { dayIndex } from './time';
import { CHUNK_TILES, tileIndex } from './world/chunk';

/**
 * Hung lanterns (POW-M8-02 part B). The Use button on a hanging lantern, facing a tree trunk, hangs
 * it there. The context button facing a hung lantern takes it down into the bag. Up to
 * `maxHung` hang at once. Each lasts until the next in-game week begins, then is gone.
 */

/** The item that hangs. */
export const HANGING_LANTERN = 'item.hanging_lantern';

/** One hung lantern: where (tile, region) and the in-game week it was hung in. Saved. */
export interface HungLantern {
  region: string;
  x: number;
  y: number;
  week: number;
}

/** The in-game week a tick falls in. A week begins at dawn of every seventh day. */
export function weekOf(tick: number): number {
  return Math.floor(dayIndex(tick) / L.weekDays);
}

/** Drops the lanterns from weeks gone by. */
function expire(state: SimState): void {
  const week = weekOf(state.worldTick);
  if (state.lanterns.some((l) => l.week !== week))
    state.lanterns = state.lanterns.filter((l) => l.week === week);
}

/** The lanterns hung now in a region (this week's only). */
export function liveLanterns(state: SimState, region: string = currentRegion(state)): HungLantern[] {
  const week = weekOf(state.worldTick);
  return state.lanterns.filter((l) => l.region === region && l.week === week);
}

/** True if a tile of the region being played is a tree trunk, in the chunks the stream holds. */
export function trunkAt(state: SimState, tx: number, ty: number): boolean {
  const c = state.stream?.source.chunk(Math.floor(tx / CHUNK_TILES), Math.floor(ty / CHUNK_TILES));
  if (!c) return false;
  return isTrunkTile(c.object[tileIndex(tx - c.cx * CHUNK_TILES, ty - c.cy * CHUNK_TILES)] ?? 0);
}

/** The hung lantern on the tile ahead of `who`, if there is one. */
export function lanternAhead(state: SimState, who: EntityId): HungLantern | null {
  const t = tileAhead(state, who);
  if (!t) return null;
  return liveLanterns(state).find((l) => l.x === t.tx && l.y === t.ty) ?? null;
}

/**
 * Hangs the lantern in bag `slot` on the tree trunk ahead. Returns false, using nothing, if the
 * slot holds no hanging lantern, nothing hangs there, a lantern already does, or `maxHung` are up.
 */
export function hangLantern(state: SimState, who: EntityId, slot: number): boolean {
  const inv = getComp(state.entities, who, 'inventory');
  const stack = inv?.slots[slot];
  if (!inv || !stack || stack.item !== HANGING_LANTERN) return false;
  if (getComp(state.entities, who, 'fighter')?.state !== 'idle') return false;
  const t = tileAhead(state, who);
  if (!t || !trunkAt(state, t.tx, t.ty)) {
    emit(state.events, { type: 'lanternRefused', who, reason: 'trunk' });
    return false;
  }
  expire(state);
  const region = currentRegion(state);
  if (state.lanterns.some((l) => l.region === region && l.x === t.tx && l.y === t.ty)) {
    emit(state.events, { type: 'lanternRefused', who, reason: 'taken' });
    return false;
  }
  if (state.lanterns.length >= L.maxHung) {
    emit(state.events, { type: 'lanternRefused', who, reason: 'full' });
    return false;
  }
  state.lanterns.push({ region, x: t.tx, y: t.ty, week: weekOf(state.worldTick) });
  stack.qty--;
  if (stack.qty === 0) inv.slots[slot] = null;
  emit(state.events, { type: 'lanternHung', who, x: t.tx, y: t.ty, hung: state.lanterns.length });
  return true;
}

/** Takes the lantern ahead down into the bag. False if there is none or the bag has no room. */
export function takeDownLantern(state: SimState, who: EntityId): boolean {
  const inv = getComp(state.entities, who, 'inventory');
  if (!inv || getComp(state.entities, who, 'fighter')?.state !== 'idle') return false;
  const l = lanternAhead(state, who);
  if (!l || !ITEMS[HANGING_LANTERN]) return false;
  if (addStack(inv.slots, { item: HANGING_LANTERN, qty: 1 }) > 0) {
    emit(state.events, { type: 'bagFull', id: who, item: HANGING_LANTERN });
    return false;
  }
  state.lanterns = state.lanterns.filter((o) => o !== l);
  expire(state);
  emit(state.events, { type: 'lanternTakenDown', who, x: l.x, y: l.y });
  return true;
}
