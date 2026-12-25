import { SHOP_BALANCE as B } from '../../content/balance/shop';
import { findShop } from '../../content/registry';
import { ITEMS } from '../../content/items';
import type { BagFilter, Quality } from '../../content/items/types';
import { helpOf, helpReady } from '../../sim/friendship';
import { countItem } from '../../sim/items';
import type { Command } from '../../sim/kernel/commands';
import { quiverOf, roomFor } from '../../sim/quiver';
import { wantedItems } from '../../sim/requestLog';
import { addStack, sameStack, stackSize } from '../../sim/stacks';
import type { ItemStack, SimState } from '../../sim/state';
import { lotReach } from '../../sim/lot';
import { dayIndex } from '../../sim/time';
import {
  keeper,
  lotLines,
  mendCost,
  openBuy,
  openSell,
  payable,
  soldHere,
  shopPurse,
  shopTakes,
  type LotAsk,
} from '../../sim/trade';
import { EQUIP_SLOTS } from '../../content/items/types';
import { itemName } from './recipeModel';

/**
 * What the shop sheets show and what a basket may hold (POW-M8-28). Pure: it reads the sim and
 * returns rows, limits and the commands to send. A basket is sent as the same `buy` and `sell`
 * commands a single tap always sent, at the opening price, so a stack traded at once comes to the
 * coin it would come to one by one.
 */

/** Row key to units picked. */
export type Basket = ReadonlyMap<string, number>;

/** The most one `buy` or `sell` command carries (`validateCommand`). */
export const COMMAND_QTY_MAX = 99;

const total = (basket: Basket, each: (key: string) => number, skip?: string): number => {
  let n = 0;
  for (const [key, qty] of basket) if (key !== skip) n += each(key) * qty;
  return n;
};

// ---- What the player should think twice about ----

/** The Keep mark's id for a stack: the item, and its quality when it has one. */
export const keepId = (item: string, q = 0): string => (q > 0 ? `${item}#${q}` : item);

// ---- Selling ----

export type SellSort = 'bag' | 'worth' | 'name';
export type SellShow = 'all' | BagFilter;

/** A thing in the Bag the shop buys: every stack of it that is worth the same, on one row. */
export interface SellRow {
  key: string;
  item: string;
  q: Quality;
  marked: boolean;
  affixes: readonly string[];
  /** Bag slots that hold it, in the order they are sold: most worn first, then the smallest stack. */
  slots: readonly { slot: number; qty: number }[];
  qty: number;
  each: number;
  bag: BagFilter;
  /** Units a request still wants. */
  wanted: number;
  /** The player marked it to keep. It cannot be picked until they take the mark off. */
  kept: boolean;
  quick: boolean;
  /** The only tool of its kind in the Bag. */
  onlyTool: boolean;
}

export interface SellPrefs {
  keep?: readonly string[];
  quick?: readonly string[];
  sort?: SellSort;
  show?: SellShow;
}

/** What the shop would buy from the Bag. Worn gear is never listed: it is not in the Bag. */
export function sellRows(
  state: SimState,
  who: number,
  shopId: string,
  prefs: SellPrefs = {},
): SellRow[] {
  const inv = state.entities.comps.inventory[who];
  if (!inv) return [];
  const wants = wantedItems(state, who);
  const tools = new Map<string, number>();
  for (const s of inv.slots) {
    const kind = s ? ITEMS[s.item]?.tool?.kind : undefined;
    if (s && kind) tools.set(kind, (tools.get(kind) ?? 0) + s.qty);
  }
  const groups = new Map<string, { stack: ItemStack; slots: { slot: number; qty: number }[] }>();
  inv.slots.forEach((s, slot) => {
    if (!s || !shopTakes(shopId, s.item)) return;
    // Wear does not change the price, so pieces that differ only in wear share a row.
    const key = [s.item, s.q ?? 0, s.mark ?? 0, ...(s.affixes ?? [])].join('|');
    const g = groups.get(key);
    if (g) g.slots.push({ slot, qty: s.qty });
    else groups.set(key, { stack: s, slots: [{ slot, qty: s.qty }] });
  });
  const wear = (slot: number): number => inv.slots[slot]?.dur ?? 0;
  const out: SellRow[] = [];
  for (const [key, { stack, slots }] of groups) {
    const q = (stack.q ?? 0) as Quality;
    const each = openSell(shopId, stack.item, q);
    const def = ITEMS[stack.item];
    if (each <= 0 || !def) continue;
    out.push({
      key,
      item: stack.item,
      q,
      marked: stack.mark === 1,
      affixes: stack.affixes ?? [],
      slots: [...slots].sort(
        (a, b) => wear(a.slot) - wear(b.slot) || a.qty - b.qty || a.slot - b.slot,
      ),
      qty: slots.reduce((n, s) => n + s.qty, 0),
      each,
      bag: def.bag,
      wanted: wants.get(stack.item) ?? 0,
      kept: prefs.keep?.includes(keepId(stack.item, q)) ?? false,
      quick: prefs.quick?.includes(stack.item) ?? false,
      onlyTool: def.tool !== undefined && tools.get(def.tool.kind) === 1,
    });
  }
  const show = prefs.show ?? 'all';
  const by: Record<SellSort, (a: SellRow, b: SellRow) => number> = {
    bag: () => 0,
    worth: (a, b) => b.each * b.qty - a.each * a.qty,
    name: (a, b) => itemName(a.item).localeCompare(itemName(b.item)),
  };
  // Kept things go last, whatever the order. The sort is stable, so ties stay in bag order.
  return out
    .filter((r) => show === 'all' || r.bag === show)
    .sort((a, b) => Number(a.kept) - Number(b.kept) || by[prefs.sort ?? 'bag'](a, b));
}

const sellEach =
  (rows: readonly SellRow[]) =>
  (key: string): number =>
    rows.find((r) => r.key === key)?.each ?? 0;

export const sellTotal = (rows: readonly SellRow[], basket: Basket): number =>
  total(basket, sellEach(rows));

/** The most of a row the basket can take: what the Bag holds and the shopkeeper can still pay for. */
export function sellMax(
  state: SimState,
  shopId: string,
  rows: readonly SellRow[],
  basket: Basket,
  key: string,
): number {
  const r = rows.find((x) => x.key === key);
  if (!r || r.kept) return 0;
  const purse = shopPurse(state, shopId) - total(basket, sellEach(rows), key);
  return Math.max(0, Math.min(r.qty, Math.floor(purse / r.each)));
}

/** How many a first tap picks: the whole row, less what a request wants while that leaves any. */
export const sellPick = (r: { qty: number; wanted: number }): number =>
  r.qty > r.wanted ? r.qty - r.wanted : 1;

export function sellCommands(
  shopId: string,
  rows: readonly SellRow[],
  basket: Basket,
): Extract<Command, { type: 'sell' }>[] {
  const out: Extract<Command, { type: 'sell' }>[] = [];
  for (const [key, qty] of basket) {
    let left = qty;
    for (const s of rows.find((r) => r.key === key)?.slots ?? []) {
      let here = Math.min(left, s.qty);
      left -= here;
      for (; here > 0; here -= COMMAND_QTY_MAX)
        out.push({
          type: 'sell',
          shop: shopId,
          slot: s.slot,
          qty: Math.min(here, COMMAND_QTY_MAX),
        });
      if (left <= 0) break;
    }
  }
  return out;
}

/** The lot to haggle over for a basket to sell: one line a slot. */
export const sellLot = (rows: readonly SellRow[], basket: Basket): LotAsk[] => {
  const by = new Map<number, number>();
  for (const c of sellCommands('', rows, basket)) by.set(c.slot, (by.get(c.slot) ?? 0) + c.qty);
  return [...by].map(([slot, qty]) => ({ slot, qty }));
};

/** The lot to haggle over for a basket to buy. */
export const buyLot = (basket: Basket): LotAsk[] =>
  [...basket].filter(([, qty]) => qty > 0).map(([item, qty]) => ({ item, qty }));

/** Why there is nothing to haggle over in a lot, or null: `cheap` is a price with no room in it. */
export function haggleStop(
  state: SimState,
  who: number,
  shopId: string,
  dir: 'buy' | 'sell',
  lot: readonly LotAsk[],
): 'locked' | 'cheap' | 'purse' | null {
  const lines = lotLines(state, who, shopId, dir, lot);
  // Anything else that is wrong with the basket is for the sim to say.
  if (typeof lines === 'string') return null;
  if (!lines.some((l) => l.moves)) return 'locked';
  if (lotReach(dir, lines) === 0) return 'cheap';
  return dir === 'sell' && lotReach(dir, lines, shopPurse(state, shopId)) === 0 ? 'purse' : null;
}

/** The commands that take back the last `count` stacks sold here, newest first. Empty if they are gone. */
export function undoCommands(
  state: SimState,
  shopId: string,
  count: number,
): Extract<Command, { type: 'buyback' }>[] {
  const held = keeper(state, shopId)?.npc.buyback.length ?? 0;
  if (count < 1 || count > held || count > B.buybackSlots) return [];
  return Array.from({ length: count }, (_, i) => ({
    type: 'buyback',
    shop: shopId,
    index: held - 1 - i,
  }));
}

// ---- Buying ----

export interface BuyRow {
  /** The item id: a shelf lists each item once. */
  key: string;
  each: number;
  left: number;
  /** How many the player has on them, arrows in the quiver included. */
  have: number;
  /** The shopkeeper will not haggle on it again today. */
  locked: boolean;
}

export function buyRows(state: SimState, who: number, shopId: string): BuyRow[] {
  const shop = findShop(shopId);
  const k = keeper(state, shopId)?.npc;
  const inv = state.entities.comps.inventory[who];
  const day = dayIndex(state.worldTick);
  const shelf = (shop?.stock ?? []).filter((l) => soldHere(l, day));
  return shelf.map(({ item }) => {
    const ammo = ITEMS[item]?.ammo;
    return {
      key: item,
      each: payable(state, who, openBuy(shopId, item), shopId),
      left: k?.stock[item] ?? 0,
      have: ammo ? (quiverOf(state, who)?.n[ammo.tier] ?? 0) : inv ? countItem(inv, item) : 0,
      locked: k?.locked.includes(item) ?? false,
    };
  });
}

/** How many more of `item` fit once the rest of the basket is carried. */
export function roomLeft(state: SimState, who: number, basket: Basket, item: string): number {
  const inv = state.entities.comps.inventory[who];
  if (!inv) return 0;
  const ammo = ITEMS[item]?.ammo;
  if (ammo) {
    let room = roomFor(state, who, ammo.tier);
    for (const [key, qty] of basket) {
      const other = ITEMS[key]?.ammo;
      if (key !== item && other?.tier === ammo.tier) room -= other.per * qty;
    }
    return Math.max(0, Math.floor(room / ammo.per));
  }
  const slots = inv.slots.map((s) => (s ? { ...s } : null));
  const plain = (id: string, qty: number): ItemStack => {
    const dur = ITEMS[id]?.durability;
    return { item: id, qty, ...(dur !== undefined ? { dur } : {}) };
  };
  for (const [key, qty] of basket)
    if (key !== item && !ITEMS[key]?.ammo && addStack(slots, plain(key, qty)) > 0) return 0;
  const max = stackSize(item);
  const probe = plain(item, 1);
  return slots.reduce(
    (n, s) => n + (s === null ? max : sameStack(s, probe) ? Math.max(0, max - s.qty) : 0),
    0,
  );
}

const buyEach =
  (rows: readonly { key: string; each: number }[]) =>
  (key: string): number =>
    rows.find((r) => r.key === key)?.each ?? 0;

export const buyTotal = (rows: readonly { key: string; each: number }[], basket: Basket): number =>
  total(basket, buyEach(rows));

/** Why no more of a row can be picked. Null while one more still can. */
export type BuyStop = 'stock' | 'coin' | 'bag' | null;

/** The most of a row the basket can take, and what stops it there: the shelf, the purse or the Bag. */
export function buyLimit(
  state: SimState,
  who: number,
  rows: readonly { key: string; each: number; left: number }[],
  basket: Basket,
  key: string,
  opts: {
    /** The item a row sells, when its key is not the item. */
    itemOf?: (key: string) => string;
    /** The Bag is no limit: what does not fit goes to the chest, as the market sends it. */
    overflows?: boolean;
  } = {},
): { max: number; stop: BuyStop } {
  const itemOf = opts.itemOf ?? ((k: string): string => k);
  const r = rows.find((x) => x.key === key);
  if (!r || r.left <= 0) return { max: 0, stop: 'stock' };
  const coin = state.entities.comps.avatar[who]?.coin ?? 0;
  const afford = Math.floor((coin - total(basket, buyEach(rows), key)) / Math.max(1, r.each));
  // Several rows can be the same item (sellers at the market), so room is counted by item.
  const others = new Map<string, number>();
  let same = 0;
  for (const [k, qty] of basket) {
    if (k === key) continue;
    const item = itemOf(k);
    if (item === itemOf(key)) same += qty;
    else others.set(item, (others.get(item) ?? 0) + qty);
  }
  const room = opts.overflows ? Infinity : roomLeft(state, who, others, itemOf(key)) - same;
  const max = Math.max(0, Math.min(r.left, afford, room, COMMAND_QTY_MAX));
  const stop: BuyStop = afford <= max ? 'coin' : room <= max ? 'bag' : 'stock';
  return { max, stop };
}

/** True while every seller picked still has that many at the price the basket was added up at. */
export const sellersStand = (
  shown: readonly { slot: number; price: number }[],
  now: readonly { slot: number; price: number; qty: number }[],
  basket: Basket,
): boolean =>
  [...basket].every(([key, qty]) => {
    const o = now.find((x) => String(x.slot) === key);
    return !!o && o.qty >= qty && o.price === shown.find((x) => x.slot === o.slot)?.price;
  });

export const buyCommands = (shopId: string, basket: Basket): Extract<Command, { type: 'buy' }>[] =>
  [...basket]
    .filter(([, qty]) => qty > 0)
    .map(([item, qty]) => ({ type: 'buy', shop: shopId, item, qty }));

// ---- Mending ----

export interface MendRow {
  from: 'bag' | 'worn';
  slot: number;
  item: string;
  cost: number;
}

/** Everything worn or carried that this shop could mend, worn gear first. */
export function mendRows(state: SimState, who: number): MendRow[] {
  const inv = state.entities.comps.inventory[who];
  if (!inv) return [];
  const out: MendRow[] = [];
  const add = (from: 'bag' | 'worn', slot: number, item: string): void => {
    const cost = mendCost(state, who, from, slot);
    if (cost > 0) out.push({ from, slot, item, cost });
  };
  EQUIP_SLOTS.forEach((slot, i) => {
    const w = inv.equipment[slot];
    if (w) add('worn', i, w.item);
  });
  inv.slots.forEach((s, slot) => {
    if (s) add('bag', slot, s.item);
  });
  return out;
}

/**
 * Mending everything at once: the commands, dearest first, and the coin they take. A friend's one
 * free mend of the day goes to the first, so it is worth the most.
 */
export function mendAll(
  state: SimState,
  shopId: string,
  rows: readonly MendRow[],
): { cost: number; commands: Extract<Command, { type: 'mend' }>[] } {
  const npc = findShop(shopId)?.npc ?? '';
  const free = helpOf(state, npc)?.kind === 'repair' && helpReady(state, npc);
  const order = [...rows].sort((a, b) => b.cost - a.cost);
  return {
    cost: order.slice(free ? 1 : 0).reduce((n, r) => n + r.cost, 0),
    commands: order.map((r) => ({ type: 'mend', shop: shopId, from: r.from, slot: r.slot })),
  };
}
