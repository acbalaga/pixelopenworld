import { findShop, shopTable } from '../content/registry';
import type { ShopDef } from '../content/dialogue/types';
import { T75 } from '../content/balance/techniques75';
import { mastered } from './combat/knowledge';
import { friendPrice, heartsOf, takeFreeMend } from './friendship';
import { ASSAY } from '../content/balance/assay';
import { SHOP_BALANCE as B } from '../content/balance/shop';
import { ITEMS } from '../content/items';
import { EQUIP_SLOTS, type Quality } from '../content/items/types';
import {
  acceptChance,
  answer,
  assayPrice,
  buyPrice,
  haggleRounds,
  purseMax,
  purseRefill,
  purseStart,
  counterPrice,
  repairCost,
  sellPrice,
} from './economy';
import { addStack, canHold, newStack, recomputeGear } from './items';
import { getComp, query, type EntityId } from './kernel/entities';
import { emit } from './kernel/events';
import { SUBPX } from './kernel/fixed';
import { nextU32 } from './kernel/rng';
import { earnCoin, madeItems, soldItems, spendCoin, type CoinSink } from './ledger';
import { lotAsk, lotOpen, lotPieces, type LotLine } from './lot';
import { giveAmmo, noteBow, roomFor } from './quiver';
import { noteBuyback, noteSale } from './renown';
import { campOn } from '../content/world/camps';
import { dayIndex } from './time';
import { activeMods, applyMods, modPct } from './mods';
import type { Haggle, Npc, SimState } from './state';

/** Whether a shop has this line on `day`: some of the trading wagon's goods come from one well. */
export const soldHere = (line: ShopDef['stock'][number], day: number): boolean =>
  line.well === undefined || campOn(day).id === line.well;

/** A shopkeeper's starting state: a full shelf and their opening purse. Non shopkeepers hold nothing. */
export function newNpc(id: string, day = 0): Npc {
  const shop = Object.values(shopTable()).find((x) => x.npc === id);
  const stock: Record<string, number> = {};
  for (const s of shop?.stock ?? []) stock[s.item] = soldHere(s, day) ? s.max : 0;
  return { id, purse: shop ? purseStart(shop) : 0, stock, day, locked: [], buyback: [] };
}

/** The npc component of the shopkeeper for a shop, if they are in the world. */
export function keeper(state: SimState, shopId: string): { npc: Npc; max: number } | null {
  const shop = findShop(shopId);
  if (!shop) return null;
  for (const id of query(state.entities, 'npc')) {
    const n = getComp(state.entities, id, 'npc');
    if (n?.id === shop.npc) return { npc: n, max: purseMax(shop) };
  }
  return null;
}

/** Coin the shopkeeper holds, or 0 if they are not here. */
export function shopPurse(state: SimState, shopId: string): number {
  return keeper(state, shopId)?.npc.purse ?? 0;
}

/** True if an NPC with this id stands within talking range of `who`. */
export function near(state: SimState, who: EntityId, npcId: string): boolean {
  const p = getComp(state.entities, who, 'pos');
  if (!p) return false;
  for (const id of query(state.entities, 'npc', 'pos')) {
    if (getComp(state.entities, id, 'npc')?.id !== npcId) continue;
    const q = getComp(state.entities, id, 'pos');
    if (!q) continue;
    if (Math.hypot(q.x - p.x, q.y - p.y) / SUBPX <= B.talkRangePx) return true;
  }
  return false;
}

/** Items on the shelf now: what is left of the stock. */
export function onShelf(state: SimState, shopId: string, item: string): number {
  return keeper(state, shopId)?.npc.stock[item] ?? 0;
}

type Denied = 'coin' | 'bag' | 'stock' | 'worthless' | 'range' | 'purse' | 'locked' | 'nothing';
const deny = (state: SimState, who: EntityId, reason: Denied): void =>
  emit(state.events, { type: 'shopDenied', who, reason });

/** Whether this shop will buy this stack: it has a value and sits in a Bag filter the shop takes. */
export function shopTakes(shopId: string, item: string): boolean {
  const shop = findShop(shopId);
  const def = ITEMS[item];
  if (shop?.assay) return !!def && ASSAY.ores.includes(item);
  return !!shop && !!def && item !== 'item.coin' && shop.buys.includes(def.bag);
}

/** The opening price to buy one here. */
export function openBuy(shopId: string, item: string): number {
  return buyPrice(item, 0, findShop(shopId)?.region);
}

/** The opening price the shop pays for one of this stack. */
export function openSell(shopId: string, item: string, q: Quality = 0): number {
  const shop = findShop(shopId);
  // The assay office grades ore and pays by the grade (POW-M8-08 part C2).
  if (shop?.assay) return assayPrice(item, q, shop.region);
  return sellPrice(item, q, shop?.region);
}

const barteringPoints = (state: SimState, who: EntityId): number =>
  getComp(state.entities, who, 'skills')?.points['skill.bartering'] ?? 0;

/** What a buy price comes to for `who`: the Haggler Path takes its share off, never below 1. */
export function payable(state: SimState, who: EntityId, price: number, shopId?: string): number {
  const pct = modPct(activeMods(state, who), 'buyPct');
  const own = pct === 0 ? price : Math.max(1, Math.ceil((price * (100 + pct)) / 100));
  // A friend of the shopkeeper pays less (POW-M6-09, from the first heart).
  const npc = shopId ? findShop(shopId)?.npc : undefined;
  return npc ? friendPrice(state, npc, own) : own;
}

/** Buys `qty` at `each` coin. The caller has checked range. Emits `bought` or a denial. */
function completeBuy(
  state: SimState,
  who: EntityId,
  shopId: string,
  item: string,
  qty: number,
  each: number,
): boolean {
  const shop = findShop(shopId);
  const a = getComp(state.entities, who, 'avatar');
  const inv = getComp(state.entities, who, 'inventory');
  const k = keeper(state, shopId);
  if (!shop || !a || !inv || !k) return false;
  if (!shop.stock.some((s) => s.item === item) || (k.npc.stock[item] ?? 0) < qty) {
    deny(state, who, 'stock');
    return false;
  }
  // Haggler: the Path takes a share off whatever the price came to.
  each = payable(state, who, each, shopId);
  const cost = each * qty;
  if (a.coin < cost) {
    deny(state, who, 'coin');
    return false;
  }
  const ammo = ITEMS[item]?.ammo;
  if (ammo ? roomFor(state, who, ammo.tier) < ammo.per * qty : !canHold(inv, item, qty)) {
    deny(state, who, 'bag');
    return false;
  }
  // A recipe scroll is a different sink from goods, so the validator can tell them apart.
  const sink: CoinSink = ITEMS[item]?.teaches ? 'recipe' : 'purchase';
  spendCoin(state, who, cost, sink);
  k.npc.purse = Math.min(k.max, k.npc.purse + cost);
  k.npc.stock[item] = (k.npc.stock[item] ?? 0) - qty;
  noteBow(state, who, item);
  if (ammo) giveAmmo(state, who, item, qty, 'shop');
  else {
    addStack(inv.slots, newStack(item, qty));
    madeItems(state, 'shop', item, qty);
  }
  emit(state.events, { type: 'bought', who, item, qty, coin: cost });
  return true;
}

/** Buying at the opening price: needs the coin, room in the bag, and the item on the shelf. */
export function buy(
  state: SimState,
  who: EntityId,
  c: { shop: string; item: string; qty: number },
): void {
  const shop = findShop(c.shop);
  if (!shop || !getComp(state.entities, who, 'avatar')) return;
  if (!near(state, who, shop.npc)) return deny(state, who, 'range');
  completeBuy(state, who, c.shop, c.item, c.qty, openBuy(c.shop, c.item));
}

/** Sells `qty` from a slot at `each`. The caller has checked range. */
function completeSell(
  state: SimState,
  who: EntityId,
  shopId: string,
  slot: number,
  qty: number,
  each: number,
  haggled = false,
): boolean {
  const a = getComp(state.entities, who, 'avatar');
  const inv = getComp(state.entities, who, 'inventory');
  const stack = inv?.slots[slot];
  const k = keeper(state, shopId);
  if (!a || !inv || !stack || !k) return false;
  qty = Math.min(qty, stack.qty);
  if (each <= 0 || !shopTakes(shopId, stack.item)) {
    deny(state, who, 'worthless');
    return false;
  }
  if (k.npc.purse < each * qty) {
    deny(state, who, 'purse');
    return false;
  }
  const item = stack.item;
  const sold = { ...stack, qty };
  stack.qty -= qty;
  if (stack.qty === 0) inv.slots[slot] = null;
  k.npc.purse -= each * qty;
  earnCoin(state, who, each * qty, findShop(shopId)?.assay ? 'assay' : 'sale');
  noteSale(state, who, findShop(shopId)?.region ?? '', each * qty);
  soldItems(state, item, qty);
  // The last stacks sold stay behind the counter until the next restock.
  k.npc.buyback.push({ stack: sold, price: each });
  while (k.npc.buyback.length > B.buybackSlots) k.npc.buyback.shift();
  const again = Math.min(qty, state.rebought?.[item] ?? 0);
  if (state.rebought && again > 0) state.rebought[item] = (state.rebought[item] ?? 0) - again;
  emit(state.events, {
    type: 'sold',
    who,
    item,
    qty,
    coin: each * qty,
    haggled,
    fresh: qty - again,
  });
  return true;
}

/** Selling at the opening price, from a bag slot. */
export function sell(
  state: SimState,
  who: EntityId,
  c: { shop: string; slot: number; qty: number },
): void {
  const shop = findShop(c.shop);
  const stack = getComp(state.entities, who, 'inventory')?.slots[c.slot];
  if (!shop || !stack) return;
  if (!near(state, who, shop.npc)) return deny(state, who, 'range');
  completeSell(state, who, c.shop, c.slot, c.qty, openSell(c.shop, stack.item, stack.q ?? 0));
}

/** Buys back a stack sold here, at the price it fetched, until the next restock. */
export function buyback(state: SimState, who: EntityId, c: { shop: string; index: number }): void {
  const shop = findShop(c.shop);
  const a = getComp(state.entities, who, 'avatar');
  const inv = getComp(state.entities, who, 'inventory');
  const k = keeper(state, c.shop);
  if (!shop || !a || !inv || !k) return;
  if (!near(state, who, shop.npc)) return deny(state, who, 'range');
  const entry = k.npc.buyback[c.index];
  if (!entry) return deny(state, who, 'nothing');
  const cost = entry.price * entry.stack.qty;
  if (a.coin < cost) return deny(state, who, 'coin');
  if (!inv.slots.some((s) => s === null) && !canHold(inv, entry.stack.item, entry.stack.qty))
    return deny(state, who, 'bag');
  spendCoin(state, who, cost, 'buyback');
  noteBuyback(state, who, shop.region, cost);
  k.npc.purse = Math.min(k.max, k.npc.purse + cost);
  k.npc.buyback.splice(c.index, 1);
  addStack(inv.slots, { ...entry.stack });
  madeItems(state, 'buyback', entry.stack.item, entry.stack.qty);
  const again = (state.rebought ??= {});
  again[entry.stack.item] = (again[entry.stack.item] ?? 0) + entry.stack.qty;
  emit(state.events, {
    type: 'boughtBack',
    who,
    item: entry.stack.item,
    qty: entry.stack.qty,
    coin: cost,
  });
}

/** What one worn or carried item would cost to mend here, or 0 if it is whole. */
export function mendCost(
  state: SimState,
  who: EntityId,
  from: 'bag' | 'worn',
  slot: number,
): number {
  const inv = getComp(state.entities, who, 'inventory');
  const stack = from === 'bag' ? inv?.slots[slot] : inv?.equipment[EQUIP_SLOTS[slot] as never];
  const max = stack ? ITEMS[stack.item]?.durability : undefined;
  if (!stack || max === undefined) return 0;
  return repairCost(stack.item, stack.dur ?? max, max);
}

/** The repair service: the shopkeeper mends an item for coin. Only shops that repair. */
export function mend(
  state: SimState,
  who: EntityId,
  c: { shop: string; from: 'bag' | 'worn'; slot: number },
): void {
  const shop = findShop(c.shop);
  const a = getComp(state.entities, who, 'avatar');
  const inv = getComp(state.entities, who, 'inventory');
  const k = keeper(state, c.shop);
  if (!shop?.repairs || !a || !inv || !k) return;
  if (!near(state, who, shop.npc)) return deny(state, who, 'range');
  const stack = c.from === 'bag' ? inv.slots[c.slot] : inv.equipment[EQUIP_SLOTS[c.slot] as never];
  const max = stack ? ITEMS[stack.item]?.durability : undefined;
  const cost = mendCost(state, who, c.from, c.slot);
  if (!stack || max === undefined || cost <= 0) return deny(state, who, 'nothing');
  // At five hearts the smith mends one item a day on the house (POW-M6-09). Nothing is paid or earned.
  const free = takeFreeMend(state, shop.npc);
  const paid = free ? 0 : cost;
  if (a.coin < paid) return deny(state, who, 'coin');
  if (paid > 0) {
    spendCoin(state, who, paid, 'repair');
    k.npc.purse = Math.min(k.max, k.npc.purse + paid);
  }
  stack.dur = max;
  // A broken piece does half: mended while worn, it does all of it again at once.
  if (c.from === 'worn') recomputeGear(state, who);
  emit(state.events, { type: 'mended', who, item: stack.item, coin: paid });
}

/** The haggle in progress for `who`, if any. */
export function haggleOf(state: SimState, who: EntityId): Haggle | null {
  return getComp(state.entities, who, 'haggle') ?? null;
}

/** What the haggle in progress is about. Empty when it was open in a save: it ends at once. */
export function haggleLot(state: SimState, who: EntityId): readonly LotLine[] {
  return state.haggleLot?.who === who ? state.haggleLot.lines : [];
}

/** What a sum for the lot comes to for `who`: on a buy, the Path and a friend take their share off. */
export function lotPay(
  state: SimState,
  who: EntityId,
  shopId: string,
  dir: 'buy' | 'sell',
  lines: readonly LotLine[],
  sum: number,
): number {
  if (dir === 'sell') return sum;
  return lotPieces(dir, lines, sum).reduce(
    (n, p) => n + payable(state, who, p.each, shopId) * p.qty,
    0,
  );
}

const purseFor = (dir: 'buy' | 'sell', purse: number): number =>
  dir === 'sell' ? purse : Infinity;

/** The sum an offer would ask for now, before the avatar's own discounts. */
export function haggleAsk(state: SimState, who: EntityId, kind: 'low' | 'fair'): number {
  const h = haggleOf(state, who);
  if (!h) return 0;
  return lotAsk(h.dir, haggleLot(state, who), kind, purseFor(h.dir, shopPurse(state, h.shop)));
}

const lotSize = (lines: readonly LotLine[]): { units: number; kinds: number } => ({
  units: lines.reduce((n, l) => n + l.qty, 0),
  kinds: new Set(lines.map((l) => l.item)).size,
});

const closeHaggle = (state: SimState, who: EntityId): void => {
  state.entities.comps.haggle[who] = null;
  if (state.haggleLot?.who === who) state.haggleLot = undefined;
};

const endHaggle = (state: SimState, who: EntityId): void => {
  const h = haggleOf(state, who);
  const size = lotSize(haggleLot(state, who));
  closeHaggle(state, who);
  // Walking away, or leaving the counter, is told to the panel so it comes back to the list.
  if (h)
    emit(state.events, {
      type: 'haggleEnded',
      who,
      shop: h.shop,
      item: h.item,
      price: h.open,
      won: false,
      refused: false,
      ...size,
    });
};

/** One thing on the counter: an item to buy, or a Bag slot to sell from. */
export interface LotAsk {
  item?: string;
  slot?: number;
  qty: number;
}

/**
 * The lines of a lot at their opening prices, or why there is no deal to be had. Items the
 * shopkeeper is done haggling on today go along at the opening price.
 */
export function lotLines(
  state: SimState,
  who: EntityId,
  shopId: string,
  dir: 'buy' | 'sell',
  asks: readonly LotAsk[],
): LotLine[] | Denied {
  const shop = findShop(shopId);
  const inv = getComp(state.entities, who, 'inventory');
  const k = keeper(state, shopId);
  if (!shop || !inv || !k || asks.length === 0) return 'nothing';
  const out: LotLine[] = [];
  const seen = new Set<string | number>();
  for (const a of asks) {
    let item = a.item ?? '';
    let slot = -1;
    let open: number;
    if (dir === 'buy') {
      if (!shop.stock.some((x) => x.item === item) || (k.npc.stock[item] ?? 0) < a.qty)
        return 'stock';
      open = openBuy(shopId, item);
    } else {
      slot = a.slot ?? -1;
      const stack = inv.slots[slot];
      if (!stack || !shopTakes(shopId, stack.item)) return 'worthless';
      if (stack.qty < a.qty) return 'nothing';
      item = stack.item;
      open = openSell(shopId, item, stack.q ?? 0);
      if (open <= 0) return 'worthless';
    }
    const key = dir === 'buy' ? item : slot;
    if (a.qty < 1 || seen.has(key)) return 'nothing';
    seen.add(key);
    out.push({ item, slot, qty: a.qty, open, moves: !k.npc.locked.includes(item) });
  }
  return out;
}

/** Why the lot cannot change hands at `sum`, or null. A lot goes through whole or not at all. */
function lotStop(
  state: SimState,
  who: EntityId,
  h: Haggle,
  lines: readonly LotLine[],
): Denied | null {
  const inv = getComp(state.entities, who, 'inventory');
  const k = keeper(state, h.shop);
  if (!inv || !k || lines.length === 0) return 'nothing';
  if (h.dir === 'sell') {
    // The price was struck on these pieces. If a slot holds something else by now, there is no deal.
    for (const l of lines) {
      const held = inv.slots[l.slot];
      if (held?.item !== l.item || held.qty < l.qty) return 'nothing';
      if (openSell(h.shop, l.item, held.q ?? 0) !== l.open) return 'nothing';
    }
    return k.npc.purse < h.cur ? 'purse' : null;
  }
  if (lines.some((l) => (k.npc.stock[l.item] ?? 0) < l.qty)) return 'stock';
  const coin = getComp(state.entities, who, 'avatar')?.coin ?? 0;
  if (coin < lotPay(state, who, h.shop, 'buy', lines, h.cur)) return 'coin';
  const slots = inv.slots.map((x) => (x ? { ...x } : null));
  const arrows: Record<number, number> = {};
  for (const l of lines) {
    const ammo = ITEMS[l.item]?.ammo;
    if (ammo) {
      const need = (arrows[ammo.tier] ?? 0) + ammo.per * l.qty;
      arrows[ammo.tier] = need;
      if (roomFor(state, who, ammo.tier) < need) return 'bag';
    } else if (addStack(slots, newStack(l.item, l.qty)) > 0) return 'bag';
  }
  return null;
}

/**
 * One step of a haggle. `start` opens it on one item, or on a lot of several (POW-M8-28), `low` and
 * `fair` make an offer, `accept` takes the sum standing and `cancel` walks away. The shopkeeper's
 * answer is rolled on the `trade` stream, once for the whole lot, so the same seed and choices give
 * the same price. A refusal ends the haggle and the shopkeeper will not haggle on anything in it
 * again until dawn.
 */
export function haggle(
  state: SimState,
  who: EntityId,
  c: {
    shop: string;
    step: 'start' | 'low' | 'fair' | 'accept' | 'cancel';
    item?: string;
    dir?: 'buy' | 'sell';
    slot?: number;
    lot?: readonly LotAsk[];
  },
): void {
  const shop = findShop(c.shop);
  const k = keeper(state, c.shop);
  if (!shop || !k || !getComp(state.entities, who, 'avatar')) return;
  if (c.step === 'cancel') return endHaggle(state, who);
  if (!near(state, who, shop.npc)) {
    endHaggle(state, who);
    return deny(state, who, 'range');
  }

  if (c.step === 'start') {
    const dir = c.dir === 'sell' ? 'sell' : 'buy';
    const one: LotAsk = { qty: 1 };
    if (c.item !== undefined) one.item = c.item;
    if (c.slot !== undefined) one.slot = c.slot;
    const lines = lotLines(state, who, c.shop, dir, c.lot ?? [one]);
    if (typeof lines === 'string') return deny(state, who, lines);
    if (!lines.some((l) => l.moves)) return deny(state, who, 'locked');
    const { item, slot } = lines[0]!;
    const open = lotOpen(lines);
    const rounds = haggleRounds(barteringPoints(state, who));
    // First Name (POW-M9-10B): a friend behind the counter opens at the price a fair ask would win.
    const known =
      heartsOf(state, k.npc.id) >= T75.firstName.hearts && mastered(state, who, 'skill.bartering');
    const start = known ? lotAsk(dir, lines, 'fair', purseFor(dir, k.npc.purse)) : open;
    state.haggleLot = { who, lines };
    state.entities.comps.haggle[who] = {
      shop: c.shop,
      item,
      dir,
      slot,
      open,
      cur: start,
      round: 0,
      rounds,
    };
    emit(state.events, {
      type: 'haggleStep',
      who,
      shop: c.shop,
      item,
      price: start,
      round: 0,
      result: 'open',
    });
    return;
  }

  const h = haggleOf(state, who);
  if (!h || h.shop !== c.shop) return;
  const lines = haggleLot(state, who);
  if (lines.length === 0) return endHaggle(state, who);
  const settle = (): void => {
    // Taking the price it opened at wins nothing, however good it was.
    const won = h.round > 0 && (h.dir === 'buy' ? h.cur < h.open : h.cur > h.open);
    const stop = lotStop(state, who, h, lines);
    if (stop) deny(state, who, stop);
    else
      for (const p of lotPieces(h.dir, lines, h.cur)) {
        if (h.dir === 'buy') completeBuy(state, who, h.shop, p.item, p.qty, p.each);
        else completeSell(state, who, h.shop, p.slot, p.qty, p.each, true);
      }
    const done = stop === null;
    closeHaggle(state, who);
    emit(state.events, {
      type: 'haggleEnded',
      who,
      shop: h.shop,
      item: h.item,
      price: h.cur,
      won: won && done,
      refused: false,
      ...lotSize(lines),
    });
    if (won && done)
      emit(state.events, { type: 'haggleWon', who, shop: h.shop, item: h.item, price: h.cur });
  };
  if (c.step === 'accept') return settle();

  // An offer. The last exchange has been used: only accepting or walking away is left.
  if (h.round >= h.rounds) return;
  const kind = c.step;
  const ask = lotAsk(h.dir, lines, kind, purseFor(h.dir, k.npc.purse));
  const better = h.dir === 'buy' ? ask < h.cur : ask > h.cur;
  // Asking for no more than what stands is just taking it.
  if (!better) return settle();
  h.round++;
  const roll = nextU32(state.rng.trade) % 100;
  const result = answer(roll, acceptChance(kind, barteringPoints(state, who), shop.firmness));
  if (result === 'accept') {
    h.cur = ask;
    emit(state.events, {
      type: 'haggleStep',
      who,
      shop: h.shop,
      item: h.item,
      price: h.cur,
      round: h.round,
      result: 'accept',
    });
    return settle();
  }
  if (result === 'counter') {
    h.cur = counterPrice(h.dir, h.cur, ask);
    emit(state.events, {
      type: 'haggleStep',
      who,
      shop: h.shop,
      item: h.item,
      price: h.cur,
      round: h.round,
      result: 'counter',
    });
    return;
  }
  // Refused: the opening price stands, and this shopkeeper is done haggling on all of it until dawn.
  for (const l of lines) if (!k.npc.locked.includes(l.item)) k.npc.locked.push(l.item);
  closeHaggle(state, who);
  emit(state.events, {
    type: 'haggleStep',
    who,
    shop: h.shop,
    item: h.item,
    price: h.open,
    round: h.round,
    result: 'refuse',
  });
  emit(state.events, {
    type: 'haggleEnded',
    who,
    shop: h.shop,
    item: h.item,
    price: h.open,
    won: false,
    refused: true,
    ...lotSize(lines),
  });
}

/**
 * Once per tick: a haggle ends when the avatar walks away, shopkeepers refill their purses a
 * little over time, and at each in-game dawn (the world clock, so it counts while the game is
 * closed) shelves refill to their maxima, lost haggles are forgotten and buyback is cleared.
 */
export function tradeSystem(state: SimState): void {
  for (const who of query(state.entities, 'haggle')) {
    const h = haggleOf(state, who);
    const shop = h ? findShop(h.shop) : undefined;
    // What a lot was about is not saved, so a haggle left open in a save is a haggle walked away from.
    const lost = haggleLot(state, who).length === 0;
    if (!h || !shop || lost || !near(state, who, shop.npc)) endHaggle(state, who);
  }
  const day = dayIndex(state.worldTick);
  const regen = state.tick !== 0 && state.tick % B.purseRegenEvery === 0;
  for (const id of query(state.entities, 'npc')) {
    const n = getComp(state.entities, id, 'npc');
    const shop = n ? Object.values(shopTable()).find((s) => s.npc === n.id) : undefined;
    if (!n || !shop) continue;
    // Fair Dealer: shopkeepers refill faster for an avatar who wears the Path.
    const who = query(state.entities, 'avatar')[0];
    const step = applyMods(
      purseRefill(shop),
      'purseRegenPct',
      who === undefined ? [] : activeMods(state, who),
    );
    const full = purseStart(shop);
    if (regen && n.purse < full) n.purse = Math.min(full, n.purse + step);
    if (day > n.day) {
      n.day = day;
      for (const s of shop.stock) n.stock[s.item] = soldHere(s, day) ? s.max : 0;
      n.locked = [];
      n.buyback = [];
    }
  }
}
