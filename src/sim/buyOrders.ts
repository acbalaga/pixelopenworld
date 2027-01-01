import { modAdd, modPct, pathMods } from './mods';
import { findAvatar } from '../shared/summary';
import { BUY_ORDERS } from '../content/balance/market';
import { ITEMS } from '../content/items';
import { TIME } from '../content/balance/time';
import { PROGRESS } from '../content/balance/travelers';
import { getComp, type EntityId } from './kernel/entities';
import { emit } from './kernel/events';
import { countItem, give, removeItem } from './items';
import { earnCoin, spendCoin } from './ledger';
import { boundsFor, priceOf, TRADEABLE, travelerOffers } from './market';
import type { SimState } from './state';
import { dayIndex } from './time';
import { hash01 } from './travelers/dice';
import { identitiesOf } from './travelers/generate';

/**
 * Buy orders (POW-M8-06 part C2d). Travelers post theirs at every town's terminal (POW-M12-14); only
 * the Market Hall at Port Brine takes the player's own.
 *
 * A Traveler order is derived, not stored: from the seed and the in-game day it names a Traveler,
 * an item and a count, and the price is the market price. The player fills it from the bag for the
 * price plus a premium. What has been filled is saved (`market.orderFilled`, this day only).
 *
 * A player order holds its coin from posting. Each in-game hour a Traveler listing at or under the
 * order's price fills it, cheapest first, at the listing's price. The goods and the difference wait
 * on the order until the player collects. Cancelling returns the coin still held.
 *
 * Ledger: `marketHold` sink when posting, `marketRefund` source for coin handed back,
 * `orderSpent` for held coin that went to goods, the goods as `itemsBought` and the `market`
 * source, and for a Traveler order `buyOrder` and `buyOrderPremium` with `ordersFilledQty`. Coin
 * still held is always `marketHold - marketRefund - orderSpent`; the integrity check reads it.
 */

export interface TravelerOrder {
  /** `day|n`: the day, and the town's number times ten plus the position in it. */
  key: string;
  slot: number;
  item: string;
  /** Units still wanted. */
  qty: number;
  /** Price for one now. */
  price: number;
}

export interface PlayerOrder {
  id: number;
  item: string;
  /** Units still wanted. */
  qty: number;
  /** The most paid for one. */
  price: number;
  /** Units bought, waiting in the Hall for the player. */
  got: number;
  /** Held coin handed back with them: what the cheaper listings saved. */
  refund: number;
}

export const premiumFor = (price: number, qty: number): number =>
  Math.ceil((price * qty * BUY_ORDERS.premiumPct) / 100);

const townOf = (state: SimState): { n: number; tier: number } | undefined =>
  BUY_ORDERS.towns[state.region ?? ''];

/** True where the terminal shows Travelers' orders. */
export const hasBuyOrders = (state: SimState): boolean => townOf(state) !== undefined;
/** True where the player can post orders too. */
export const takesOrders = (state: SimState): boolean => state.region === BUY_ORDERS.hall;

const SORTED = [...TRADEABLE.keys()].sort();

/** Today's Traveler orders in this town, in order, less what has been filled. */
export function travelerOrders(state: SimState): TravelerOrder[] {
  const town = townOf(state);
  const goods = town ? SORTED.filter((i) => ITEMS[i]!.tier <= town.tier) : [];
  if (!town || goods.length === 0) return [];
  const m = state.market;
  const day = dayIndex(Math.max(0, m.hour) * TIME.hourTicks);
  const n = state.marketDay ? BUY_ORDERS.marketDayPerDay : BUY_ORDERS.perDay;
  const ids = identitiesOf(state.seed);
  const out: TravelerOrder[] = [];
  const used = new Set<string>();
  // `at` counts the day's orders, filled ones too, so filling one never moves the others.
  for (let k = 0, at = 0; at < n && k < n * 8; k++) {
    const at01 = (salt: number): number => hash01(state.seed, day, salt, town.n * 1000 + k);
    const item = goods[Math.floor(at01(910) * goods.length)]!;
    if (used.has(item)) continue;
    used.add(item);
    const slot = Math.floor(at01(911) * ids.length);
    const [lo, hi] = BUY_ORDERS.qty;
    const want = lo + Math.floor(at01(912) * (hi - lo + 1));
    const key = `${day}|${town.n * 10 + at++}`;
    const left = want - (m.orderFilled?.[key] ?? 0);
    if (left > 0) out.push({ key, slot, item, qty: left, price: priceOf(state, item) });
  }
  return out;
}

/** Fills a Traveler order from the bag: the price plus the premium, both on the ledger. */
export function fillTravelerOrder(
  state: SimState,
  who: EntityId,
  key: string,
  qty: number,
): boolean {
  const inv = getComp(state.entities, who, 'inventory');
  const o = travelerOrders(state).find((x) => x.key === key);
  if (!inv || !o || !Number.isInteger(qty) || qty < 1 || qty > o.qty) return false;
  if (countItem(inv, o.item) < qty) return false;
  // Plain goods only: a marked or quality piece is worth more than the order pays.
  const plain = inv.slots.reduce(
    (n, s) => (s && s.item === o.item && !s.q && !s.mark && !s.affixes?.length ? n + s.qty : n),
    0,
  );
  if (plain < qty) return false;
  removeItem(inv, o.item, qty);
  const pay = o.price * qty;
  // Market Maker: premiums a tenth higher (POW-M8-09 part D).
  const premium = Math.ceil(
    (premiumFor(o.price, qty) * (100 + modPct(pathMods(state, who), 'orderPremiumPct'))) / 100,
  );
  earnCoin(state, who, pay, 'buyOrder');
  earnCoin(state, who, premium, 'buyOrderPremium');
  const led = state.ledger;
  const by = (led.ordersFilledQty ??= {});
  by[o.item] = (by[o.item] ?? 0) + qty;
  const m = state.market;
  const f = (m.orderFilled ??= {});
  f[key] = (f[key] ?? 0) + qty;
  const life = state.travelers[o.slot];
  if (life) life.coin = Math.max(0, life.coin - Math.min(life.coin, pay));
  // The goods are demand met: supply this hour.
  m.pressure[o.item] = (m.pressure[o.item] ?? 0) - qty;
  emit(state.events, {
    type: 'orderFilled',
    who,
    item: o.item,
    qty,
    coin: pay + premium,
    slot: o.slot,
  });
  return true;
}

/** Posts a player order, holding its coin. */
export function postOrder(
  state: SimState,
  who: EntityId,
  item: string,
  qty: number,
  price: number,
): boolean {
  const a = getComp(state.entities, who, 'avatar');
  const b = boundsFor(item);
  const m = state.market;
  const orders = (m.orders ??= []);
  if (!a || !b || !takesOrders(state)) return false;
  if (!Number.isInteger(qty) || qty < 1 || qty > 99) return false;
  if (!Number.isInteger(price) || price < b.floor || price > b.ceil) return false;
  if (orders.length >= BUY_ORDERS.maxPlayerOrders) return false;
  const hold = price * qty;
  if (a.coin < hold) return false;
  spendCoin(state, who, hold, 'marketHold');
  const id = (m.nextOrderId ??= 1);
  m.nextOrderId = id + 1;
  orders.push({ id, item, qty, price, got: 0, refund: 0 });
  emit(state.events, { type: 'orderPosted', id, item, qty, price });
  return true;
}

/** Hands back the coin still held and takes the order down. What it already bought stays to collect. */
export function cancelOrder(state: SimState, who: EntityId, id: number): boolean {
  const orders = state.market.orders ?? [];
  const o = orders.find((x) => x.id === id);
  if (!o) return false;
  const back = o.price * o.qty;
  o.qty = 0;
  if (back > 0) earnCoin(state, who, back, 'marketRefund');
  if (o.got === 0 && o.refund === 0) orders.splice(orders.indexOf(o), 1);
  emit(state.events, { type: 'orderCancelled', id });
  return true;
}

/** Collects what a player order bought, and the coin its cheaper fills saved. */
export function collectOrder(state: SimState, who: EntityId, id: number): boolean {
  const orders = state.market.orders ?? [];
  const o = orders.find((x) => x.id === id);
  const inv = getComp(state.entities, who, 'inventory');
  const p = getComp(state.entities, who, 'pos');
  if (!o || !inv || !p || (o.got === 0 && o.refund === 0)) return false;
  if (o.got > 0) {
    const bought = (state.ledger.itemsBought ??= {});
    bought[o.item] = (bought[o.item] ?? 0) + o.got;
    give(state, who, o.item, o.got, 'market');
    o.got = 0;
  }
  if (o.refund > 0) {
    earnCoin(state, who, o.refund, 'marketRefund');
    o.refund = 0;
  }
  if (o.qty === 0) orders.splice(orders.indexOf(o), 1);
  emit(state.events, { type: 'orderCollected', id });
  return true;
}

/** Each in-game hour, listings at or under an order's price fill it. */
export function buyOrdersSystem(state: SimState): void {
  const m = state.market;
  if (m.hour < 0 || m.orderHour === m.hour) return;
  m.orderHour = m.hour;
  // Hard Bargainer: your orders see a Market Day's sellers every day (POW-M8-09 part D).
  const me = findAvatar(state);
  const wide = me !== null && modAdd(pathMods(state, me), 'orderWideListings') > 0;
  // Filled counts belong to a day: yesterday's are gone with its orders.
  const day = dayIndex(m.hour * TIME.hourTicks);
  if (m.orderFilled) {
    for (const k of Object.keys(m.orderFilled))
      if (!k.startsWith(`${day}|`)) delete m.orderFilled[k];
  }
  for (const o of m.orders ?? []) {
    if (o.qty <= 0) continue;
    for (const offer of travelerOffers(state, o.item, wide)) {
      if (o.qty <= 0) break;
      if (offer.price > o.price) continue;
      const units = Math.min(o.qty, offer.qty);
      const cost = offer.price * units;
      o.qty -= units;
      o.got += units;
      o.refund += (o.price - offer.price) * units;
      state.ledger.orderSpent = (state.ledger.orderSpent ?? 0) + cost;
      const taken = (state.marketTaken ??= new Map());
      const key = `${m.hour}|${o.item}|${offer.slot}`;
      taken.set(key, (taken.get(key) ?? 0) + units);
      const life = state.travelers[offer.slot];
      if (life) life.coin = Math.min(PROGRESS.coinCap, life.coin + cost);
      m.pressure[o.item] = (m.pressure[o.item] ?? 0) + units;
      emit(state.events, { type: 'orderBought', id: o.id, item: o.item, qty: units, coin: cost });
    }
  }
}

/** A buy-order command from the terminal. */
export function orderCommand(
  state: SimState,
  who: EntityId,
  c: {
    op: 'fill' | 'post' | 'cancel' | 'collect';
    key?: string;
    id?: number;
    item?: string;
    qty?: number;
    price?: number;
  },
): void {
  if (c.op === 'fill' && c.key && c.qty !== undefined) fillTravelerOrder(state, who, c.key, c.qty);
  else if (c.op === 'post' && c.item && c.qty !== undefined && c.price !== undefined)
    postOrder(state, who, c.item, c.qty, c.price);
  else if (c.op === 'cancel' && c.id !== undefined) cancelOrder(state, who, c.id);
  else if (c.op === 'collect' && c.id !== undefined) collectOrder(state, who, c.id);
}
