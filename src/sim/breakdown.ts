import { RUNES } from '../content/balance/runes';
import { ITEMS } from '../content/items';
import { RECIPES } from '../content/items/recipes';
import type { ItemDef, RecipeDef } from '../content/items/types';
import { pastBench } from './benchReach';
import { crafting, stationOf } from './crafting';
import { give } from './items';
import { getComp, type EntityId } from './kernel/entities';
import { emit } from './kernel/events';
import { currentRegion } from './region';
import type { ItemStack, SimState } from './state';

/**
 * Old gear taken apart at the tinker bench (POW-M9-23, owner's pick of 2026-12-26). Part of what a
 * piece is made of comes back, and the dust runes are made with. Never more, to a shop, than the piece
 * itself was worth, so nothing is gained by making or buying gear to break it.
 */
const MADE_BY: ReadonlyMap<string, RecipeDef> = new Map(
  Object.values(RECIPES).map((r) => [r.result, r]),
);

/** Gear that can be broken down: worth something, and no place needs it back. */
const breaks = (def: ItemDef | undefined): def is ItemDef =>
  !!def &&
  (def.category === 'weapon' || def.category === 'armor' || def.category === 'tool') &&
  def.value > 0 &&
  !def.kept;

/** What a piece gives, materials first and dust last, or null if it can't be broken down. */
export function breakYield(
  stack: Pick<ItemStack, 'item' | 'affixes'>,
): { item: string; qty: number }[] | null {
  const def = ITEMS[stack.item];
  if (!breaks(def)) return null;
  const parts = (MADE_BY.get(def.id)?.ingredients ?? [])
    .filter((i) => ITEMS[i.item]?.category === 'material')
    .sort((a, b) => ITEMS[a.item]!.value - ITEMS[b.item]!.value);
  const half = parts
    .map((i) => ({ item: i.item, qty: Math.floor((i.qty * RUNES.backPct) / 100) }))
    .filter((i) => i.qty > 0);
  // One unit of the cheapest when half of each is none, unless that is all it was made of.
  const units = parts.reduce((n, i) => n + i.qty, 0);
  const back = half.length || units < 2 ? half : [{ item: parts[0]!.item, qty: 1 }];
  let worth = def.value;
  const out = back.flatMap(({ item, qty }) => {
    const each = ITEMS[item]!.value;
    const n = each > 0 ? Math.min(qty, Math.floor(worth / each)) : qty;
    worth -= n * each;
    return n > 0 ? [{ item, qty: n }] : [];
  });
  const dust = def.tier >= RUNES.brightFrom ? 'item.bright_dust' : 'item.rune_dust';
  const qty = (RUNES.dustOf[def.tier] ?? 0) + (stack.affixes?.length ?? 0) * RUNES.dustPerRune;
  return [...out, { item: dust, qty }];
}

/** Everything breaking gear can ever give, for the save's record of where things come from. */
export const breakdownItems = (): Set<string> =>
  new Set(Object.keys(ITEMS).flatMap((item) => (breakYield({ item }) ?? []).map((y) => y.item)));

/** Breaks the piece in a bag slot, at a tinker bench whose land can work its tier. */
export function breakDown(state: SimState, who: EntityId, slot: number): boolean {
  const inv = getComp(state.entities, who, 'inventory');
  const stack = inv?.slots[slot];
  const got = stack ? breakYield(stack) : null;
  if (!inv || !stack || !got || stationOf(state, who)?.craft !== 'tinkering') return false;
  if (getComp(state.entities, who, 'fighter')?.state !== 'idle' || crafting(state, who))
    return false;
  const def = ITEMS[stack.item]!;
  if (pastBench(currentRegion(state), def)) {
    emit(state.events, { type: 'denied', id: who, reason: 'bench' });
    return false;
  }
  inv.slots[slot] = null;
  for (const y of got) give(state, who, y.item, y.qty, 'breakdown');
  emit(state.events, { type: 'brokenDown', id: who, item: def.id, tier: def.tier, got });
  return true;
}
