import { currentRegion } from './region';
import { MARKET } from '../content/balance/market';
import { setClerkPaid, startClerk } from './automation/migrate';
import { recordManual } from './automation/rate';
import { PLAYER_SHOP as P } from '../content/balance/shop';
import { TIME } from '../content/balance/time';
import { roomAt } from '../content/world/rooms';
import { ITEMS } from '../content/items';
import type { Quality } from '../content/items/types';
import { lowestBuy } from './economy';
import { getComp, type EntityId } from './kernel/entities';
import { emit } from './kernel/events';
import { addStack, spawnPickup } from './items';
import { spendCoin, earnCoin } from './ledger';
import { askCap, TRADEABLE, cutFor, priceOf } from './market';
import { pointsOf } from './skills';
import type { ItemStack, SimState } from './state';
import { dayIndex } from './time';
import { hash01 } from './travelers/dice';
import { localMinute } from './travelers/schedule';
import { slotAt } from './worldEvents';
import { identitiesOf } from './travelers/generate';
import { houseRoom, isOwnHouse } from './housing';

/**
 * The player's own shop (POW-M6-11, design/05 Economy). A day stall on the market street, rented a
 * day at a time with a license from Brin, and a counter in the house, unlocked by Bartering. Stock
 * and price it, hire a clerk, and it sells over time: foot traffic times the market's demand times a
 * price factor that falls smoothly to zero as the price rises above the market price. Sales accrue
 * on the world clock hour by hour, so online and offline play sell the same. Pure: no clock, no
 * `Math.random`; fractions of a sale carry in `acc` so the sum is exact however the hours are split.
 */

export type Venue = 'stall' | 'counter';
export const VENUES: readonly Venue[] = ['stall', 'counter'];

/** One line of stock: a stack's identity, how many, the price for one, and the fraction of a sale carried. */
export interface ShopLine {
  item: string;
  qty: number;
  price: number;
  q?: Quality;
  mark?: 1;
  dur?: number;
  affixes?: string[];
  /** Thousandths of a sale not yet made. */
  acc: number;
}

export interface BoxEntry {
  item: string;
  qty: number;
  q?: Quality;
  mark?: 1;
  dur?: number;
  affixes?: string[];
}

export interface ShopSale {
  hour: number;
  venue: Venue;
  item: string;
  qty: number;
  coin: number;
  /** The Traveler who bought, a slot of the 240. */
  slot: number;
}

export interface ShopState {
  license: boolean;
  /** Stalls the player has booked: an in-game day and which of the two. */
  rented: { day: number; slot: number }[];
  stall: ShopLine[];
  counter: ShopLine[];
  /** The last in-game day the clerk is paid for, or -1. */
  clerk: number;
  /** Goods from expired listings, waiting to be collected. */
  box: BoxEntry[];
  /** The last in-game hour played out, or -1 before the first. */
  hour: number;
  log: ShopSale[];
}

export const newShop = (): ShopState => ({
  license: false,
  rented: [],
  stall: [],
  counter: [],
  clerk: -1,
  box: [],
  hour: -1,
  log: [],
});

/** A shop as loaded: a state from before the shop has none. */
export function normalShop(raw: ShopState | undefined): ShopState {
  if (!raw || typeof raw !== 'object') return newShop();
  const lines = (v: unknown): ShopLine[] => (Array.isArray(v) ? (v as ShopLine[]) : []);
  return {
    license: raw.license === true,
    rented: Array.isArray(raw.rented) ? raw.rented : [],
    stall: lines(raw.stall),
    counter: lines(raw.counter),
    clerk: Number.isInteger(raw.clerk) ? raw.clerk : -1,
    box: Array.isArray(raw.box) ? raw.box : [],
    hour: Number.isInteger(raw.hour) ? raw.hour : -1,
    log: Array.isArray(raw.log) ? raw.log : [],
  };
}

const HOUR = TIME.hourTicks;
const DAY_HOURS = 24;

// ---- Prices ----

/** What a market price is drawn against: the share of the keep a sale at the stall leaves. */
const KEEP = 1 - MARKET.cutPct / 100;

/** The most a line may be priced at: a sale at it nets under the cheapest an NPC shop sells for. */
export function ceilOf(item: string, q: Quality = 0): number {
  const own = Math.max(1, Math.floor((lowestBuy(item, q) - 1) / KEEP));
  const b = q === 0 ? TRADEABLE.get(item) : undefined;
  return b ? Math.min(b.ceil, own) : own;
}

/** The most a line may be newly priced at: for plain market goods, no more than a listing may ask. */
export const topPrice = (state: SimState, item: string, q: Quality = 0): number =>
  q === 0 && TRADEABLE.has(item) ? Math.min(ceilOf(item), askCap(state, item)) : ceilOf(item, q);

/** The price the stall treats as fair, where the price factor is 1: the market's, or 75% of the ceiling. */
export function fairOf(state: SimState, item: string, q: Quality = 0): number {
  if (q === 0 && TRADEABLE.has(item)) return Math.min(ceilOf(item), priceOf(state, item));
  return Math.max(1, Math.round(ceilOf(item, q) * 0.75));
}

/** Demand for an item: the market price against its base for a market item, else 1. */
export function demandOf(state: SimState, item: string, q: Quality = 0): number {
  const b = q === 0 ? TRADEABLE.get(item) : undefined;
  const [lo, hi] = P.demandRange;
  if (!b) return 1;
  return Math.min(hi, Math.max(lo, priceOf(state, item) / b.base));
}

/** The price factor: 1 at or under the fair price, 0 at `priceCutoff` times it, smooth and falling between. */
export function priceFactor(price: number, fair: number): number {
  const r = price / fair;
  if (r <= 1) return 1;
  if (r >= P.priceCutoff) return 0;
  return ((P.priceCutoff - r) / (P.priceCutoff - 1)) ** P.priceSteep;
}

/**
 * Did in-game hour `h` start inside a market slot? Read off the world clock, never the live
 * `state.marketDay` flag, so an away hour and an online hour of the same time agree. The clock and
 * `worldTick` advance together, so hour `h` began `worldTick - h * HOUR` ticks before `nowMs`.
 * Without a clock no event runs, so no hour is a market day.
 */
export function marketDayAtHour(state: SimState, h: number): boolean {
  const c = state.clock;
  if (!c) return false;
  const msAgo = ((state.worldTick - h * HOUR) / TIME.ticksPerMinute) * 60_000;
  const minute = localMinute(c.nowMs - msAgo, c.tzOffsetMin);
  const at = slotAt(state.seed, 'market', minute);
  return !!at && minute >= at.start && minute < at.end;
}

/** Buyers an hour brings to a venue, on a market day or not. */
export function trafficOf(venue: Venue, marketDay: boolean): number {
  const base = P.traffic[venue] + P.perOnline[venue] * P.onlineAvg;
  return marketDay ? base * P.marketDayTraffic : base;
}

/** The expected sales an hour of one line makes, in units, given how many lines the venue is selling. */
export function expectedPerHour(
  state: SimState,
  venue: Venue,
  line: ShopLine,
  lines: number,
  marketDay: boolean = state.marketDay === true,
): number {
  const fair = fairOf(state, line.item, line.q ?? 0);
  const boost = (line.mark ? P.markBoost : 1) * (P.qualityBoost[line.q ?? 0] ?? 1);
  return (
    (trafficOf(venue, marketDay) / Math.max(1, lines)) *
    demandOf(state, line.item, line.q ?? 0) *
    priceFactor(line.price, fair) *
    Math.min(1, P.buyerCoin / line.price) *
    boost
  );
}

// ---- Stalls and venues ----

/** True if a Traveler holds stall `slot` (0 or 1) on in-game day `day`. Deterministic in the seed. */
export const stallTaken = (state: SimState, day: number, slot: number): boolean =>
  hash01(state.seed, day, 950 + slot, 7) * 100 < P.stallTakenPct;

/** The Traveler who keeps stall `slot` on `day`, or -1 if it is free. A Trader from the population. */
export function stallSeller(state: SimState, day: number, slot: number): number {
  if (!stallTaken(state, day, slot)) return -1;
  const ids = identitiesOf(state.seed);
  for (let k = 0; k < 240; k++) {
    const s = Math.floor(hash01(state.seed, day, 960 + slot, k) * 240);
    if (ids[s]?.archetype === 'Trader' || k > 40) return s;
  }
  return 0;
}

export const today = (state: SimState): number => dayIndex(state.worldTick);

/** Is the player's stall open on in-game day `day`? */
export const stallOpen = (state: SimState, day: number): boolean =>
  state.shop.rented.some((r: { day: number }) => r.day === day);

/** Is the counter in use: the house is the player's, a counter stands in it, and the license holds. */
export function counterStands(state: SimState): boolean {
  if (state.home.house === 0) return false;
  return (state.home.rooms[houseRoom(state.home.house)] ?? []).some(
    (o) => o.piece === 'shop_counter',
  );
}

/** Is the avatar in the hub, or in their own house? */
export function inHub(state: SimState, who: EntityId): boolean {
  const p = getComp(state.entities, who, 'pos');
  if (!p) return false;
  const tx = Math.floor(p.x / 256 / 16);
  const ty = Math.floor((p.y / 256 - 1) / 16);
  const h = P.hub;
  if (tx >= h.x0 && tx < h.x1 && ty >= h.y0 && ty < h.y1) return true;
  return isOwnHouse(state, roomAt(tx, ty, currentRegion(state))?.id);
}

const linesOf = (state: SimState, v: Venue): ShopLine[] => state.shop[v];

/** Does the venue take sales in the hour that starts at `hour`? */
function venueOpen(state: SimState, v: Venue, hour: number): boolean {
  if (v === 'stall') return stallOpen(state, dayIndex(hour * HOUR));
  return counterStands(state);
}

const clerkOn = (state: SimState, hour: number): boolean =>
  state.shop.clerk >= dayIndex(hour * HOUR);

// ---- Selling ----

function sellHour(
  state: SimState,
  who: EntityId | undefined,
  hour: number,
  present: boolean,
): void {
  const sh = state.shop;
  if (!present && !clerkOn(state, hour)) return;
  const marketDay = marketDayAtHour(state, hour);
  for (const v of VENUES) {
    if (!venueOpen(state, v, hour)) continue;
    const lines = linesOf(state, v);
    const live = lines.filter((l) => l.qty > 0).length;
    if (live === 0) continue;
    for (const l of [...lines]) {
      l.acc += Math.round(expectedPerHour(state, v, l, live, marketDay) * 1000);
      const k = Math.min(l.qty, Math.floor(l.acc / 1000));
      if (k <= 0) continue;
      l.acc = k === l.qty ? 0 : l.acc - k * 1000;
      l.qty -= k;
      const gross = l.price * k;
      const coin = gross - cutFor(l.price, k);
      const slot = Math.floor(hash01(state.seed, hour, 970 + k, lines.indexOf(l)) * 240);
      const led = state.ledger;
      led.stallSoldValue = (led.stallSoldValue ?? 0) + gross;
      const sold = (led.stallSoldQty ??= {});
      sold[l.item] = (sold[l.item] ?? 0) + k;
      if (who !== undefined) earnCoin(state, who, coin, 'stall');
      if (present && who !== undefined) recordManual(state, who, 'sell', { units: k });
      sh.log.push({ hour, venue: v, item: l.item, qty: k, coin, slot });
      while (sh.log.length > P.logLines) sh.log.shift();
      emit(state.events, { type: 'shopSold', venue: v, item: l.item, qty: k, coin, slot });
      if (l.qty === 0) lines.splice(lines.indexOf(l), 1);
    }
  }
}

/** Listings past their days go to the collection box, never lost. A full box keeps them up. */
function expireListings(state: SimState, hour: number): void {
  const m = state.market;
  for (const l of [...m.listings]) {
    const until = l.until ?? l.at + P.listingDays * DAY_HOURS;
    if (hour < until) continue;
    if (state.shop.box.length >= P.boxSlots) break;
    m.listings.splice(m.listings.indexOf(l), 1);
    state.shop.box.push({ item: l.item, qty: l.qty });
    emit(state.events, { type: 'shopDone', op: 'expired', item: l.item, qty: l.qty });
  }
}

/** The shop system: plays out each in-game hour that turned. */
export function shopSystem(state: SimState): void {
  const sh = state.shop;
  const hour = Math.floor(state.worldTick / HOUR);
  if (sh.hour < 0) {
    sh.hour = hour;
    return;
  }
  const gap = hour - sh.hour;
  if (gap <= 0) return;
  const who = [...Array(state.entities.capacity).keys()].find(
    (i) => state.entities.alive[i] && state.entities.comps.avatar[i],
  );
  const played = Math.min(gap, P.clerkCatchUpHours);
  const present = who !== undefined && inHub(state, who);
  for (let h = hour - played + 1; h <= hour; h++) {
    // Only the hour just turned has the player in it; the hours before were played with the player away.
    sellHour(state, who, h, h === hour && present);
    expireListings(state, h);
  }
  sh.hour = hour;
}

// ---- Commands ----

export interface ShopCommand {
  op: 'license' | 'rent' | 'stock' | 'unstock' | 'price' | 'clerk' | 'collect';
  venue?: Venue;
  slot?: number;
  qty?: number;
  price?: number;
  line?: number;
  day?: number;
  stall?: number;
  days?: number;
}

function giveBack(state: SimState, who: EntityId, e: BoxEntry): number {
  const inv = getComp(state.entities, who, 'inventory');
  if (!inv) return e.qty;
  const stack: ItemStack = { item: e.item, qty: e.qty };
  if (e.q) stack.q = e.q;
  if (e.mark) stack.mark = 1;
  if (e.dur !== undefined) stack.dur = e.dur;
  if (e.affixes?.length) stack.affixes = [...e.affixes];
  return addStack(inv.slots, stack);
}

/** Puts goods back in the bag, and on the ground at the player's feet if the bag is full. */
function restore(state: SimState, who: EntityId, e: BoxEntry): void {
  const left = giveBack(state, who, { ...e });
  const p = getComp(state.entities, who, 'pos');
  if (left > 0 && p) spawnPickup(state, e.item, left, p.x, p.y);
}

const lineEntry = (l: ShopLine): BoxEntry => ({
  item: l.item,
  qty: l.qty,
  ...(l.q ? { q: l.q } : {}),
  ...(l.mark ? { mark: 1 as const } : {}),
  ...(l.dur !== undefined ? { dur: l.dur } : {}),
  ...(l.affixes?.length ? { affixes: [...l.affixes] } : {}),
});

/** Why the venue cannot take stock now, or null. */
export function whyNotVenue(state: SimState, who: EntityId, v: Venue): string | null {
  if (!state.shop.license) return 'license';
  if (v === 'stall') {
    const d = today(state);
    return state.shop.rented.some((r: { day: number }) => r.day >= d) ? null : 'rent';
  }
  if (pointsOf(state, who, 'skill.bartering') < P.counterBartering) return 'bartering';
  return counterStands(state) ? null : 'counter';
}

export function shopCommand(state: SimState, who: EntityId, c: ShopCommand): void {
  const sh = state.shop;
  const a = getComp(state.entities, who, 'avatar');
  const inv = getComp(state.entities, who, 'inventory');
  if (!a || !inv) return;
  const deny = (reason: string): void => void emit(state.events, { type: 'stallDenied', reason });
  const d = today(state);
  switch (c.op) {
    case 'license': {
      if (sh.license) return deny('licensed');
      if (!inHub(state, who)) return deny('away');
      if (a.coin < P.licenseCost) return deny('coin');
      spendCoin(state, who, P.licenseCost, 'license');
      sh.license = true;
      emit(state.events, { type: 'shopDone', op: 'license' });
      return;
    }
    case 'rent': {
      const stall = c.stall ?? -1;
      const day = c.day ?? -1;
      if (!sh.license) return deny('license');
      if (!inHub(state, who)) return deny('away');
      if (stall !== 0 && stall !== 1) return deny('stall');
      if (day < d || day >= d + P.stallDaysAhead) return deny('day');
      if (stallTaken(state, day, stall)) return deny('taken');
      if (sh.rented.some((r: { day: number }) => r.day === day)) return deny('booked');
      if (a.coin < P.stallRent) return deny('coin');
      spendCoin(state, who, P.stallRent, 'rent');
      sh.rented = sh.rented.filter((r: { day: number }) => r.day >= d);
      sh.rented.push({ day, slot: stall });
      emit(state.events, { type: 'shopDone', op: 'rent', qty: day });
      return;
    }
    case 'stock': {
      const v = c.venue;
      if (!v || !VENUES.includes(v)) return deny('venue');
      const why = whyNotVenue(state, who, v);
      if (why) return deny(why);
      const st = inv.slots[c.slot ?? -1];
      const qty = c.qty ?? 0;
      const price = c.price ?? 0;
      if (!st || !Number.isInteger(qty) || qty < 1 || qty > st.qty) return deny('stock');
      if (st.affixes?.length && !ITEMS[st.item]) return deny('stock');
      if ((ITEMS[st.item]?.value ?? 0) <= 0) return deny('stock');
      const top = topPrice(state, st.item, (st.q ?? 0) as Quality);
      if (!Number.isInteger(price) || price < 1 || price > top) return deny('price');
      const lines = linesOf(state, v);
      const same = lines.find(
        (l) =>
          l.item === st.item &&
          (l.q ?? 0) === (st.q ?? 0) &&
          (l.mark ?? 0) === (st.mark ?? 0) &&
          l.dur === st.dur &&
          (l.affixes ?? []).join(',') === (st.affixes ?? []).join(',') &&
          l.price === price,
      );
      if (!same && lines.length >= P.lines[v]) return deny('full');
      const entry: BoxEntry = { item: st.item, qty };
      if (st.q) entry.q = st.q;
      if (st.mark) entry.mark = 1;
      if (st.dur !== undefined) entry.dur = st.dur;
      if (st.affixes?.length) entry.affixes = [...st.affixes];
      st.qty -= qty;
      if (st.qty === 0) inv.slots[c.slot as number] = null;
      const stocked = (state.ledger.itemsStocked ??= {});
      stocked[st.item] = (stocked[st.item] ?? 0) + qty;
      if (same) same.qty += qty;
      else lines.push({ ...entry, price, acc: 0 });
      emit(state.events, { type: 'shopDone', op: 'stock', item: st.item, qty });
      return;
    }
    case 'unstock': {
      const v = c.venue;
      if (!v || !VENUES.includes(v)) return deny('venue');
      const lines = linesOf(state, v);
      const l = lines[c.line ?? -1];
      if (!l) return deny('line');
      lines.splice(lines.indexOf(l), 1);
      restore(state, who, lineEntry(l));
      const stocked = (state.ledger.itemsStocked ??= {});
      // What comes back was not sold, so it is no longer counted as stocked for the sales bound.
      stocked[l.item] = Math.max(0, (stocked[l.item] ?? 0) - l.qty);
      emit(state.events, { type: 'shopDone', op: 'unstock', item: l.item, qty: l.qty });
      return;
    }
    case 'price': {
      const v = c.venue;
      if (!v || !VENUES.includes(v)) return deny('venue');
      const l = linesOf(state, v)[c.line ?? -1];
      const price = c.price ?? 0;
      if (!l) return deny('line');
      // One already over the top can come down a step at a time.
      const top = Math.max(l.price, topPrice(state, l.item, (l.q ?? 0) as Quality));
      if (!Number.isInteger(price) || price < 1 || price > top) return deny('price');
      l.price = price;
      return;
    }
    case 'clerk': {
      const days = c.days ?? 0;
      if (!sh.license) return deny('license');
      if (!inHub(state, who)) return deny('away');
      if (!Number.isInteger(days) || days < 1 || days > P.clerkDaysAhead) return deny('days');
      const from = Math.max(sh.clerk, d - 1);
      const to = from + days;
      if (to - d + 1 > P.clerkDaysAhead) return deny('days');
      const cost = P.clerkWage * days;
      if (a.coin < cost) return deny('coin');
      spendCoin(state, who, cost, 'wage');
      sh.clerk = to;
      // The clerk is a hand on `sell` (M7-03): its paid days are the same days.
      setClerkPaid(state, to);
      if (!state.automation.routines.some((r) => r.activity === 'sell')) startClerk(state);
      emit(state.events, { type: 'shopDone', op: 'clerk', qty: to });
      return;
    }
    case 'collect': {
      const kept: BoxEntry[] = [];
      for (const e of sh.box) {
        const left = giveBack(state, who, { ...e });
        if (left > 0) kept.push({ ...e, qty: left });
      }
      sh.box = kept;
      emit(state.events, { type: 'shopDone', op: 'collect' });
      return;
    }
  }
}

/** The expected units a venue sells in one in-game day at its lines, for tests and the stock UI. */
export function expectedPerDay(state: SimState, venue: Venue): number {
  const lines = linesOf(state, venue).filter((l) => l.qty > 0);
  return lines.reduce((n, l) => n + expectedPerHour(state, venue, l, lines.length) * DAY_HOURS, 0);
}
