import { MARKET } from '../../content/balance/market';
import { PLAYER_SHOP } from '../../content/balance/shop';
import { TIME } from '../../content/balance/time';
import { UI_BALANCE } from '../../content/balance/ui';
import { ITEMS } from '../../content/items';
import { itemName } from '../../content/items/name';
import { MARKET_STRINGS as M } from '../../content/strings/market';
import { fill } from '../../shared/text';
import { sellPrice } from '../../sim/economy';
import type { Mailbox } from '../../sim/mail';
import {
  askCap,
  boundsFor,
  cutFor,
  feeFor,
  priceOf,
  saleOutlook,
  TRADEABLE,
  type MarketListing,
} from '../../sim/market';
import { currentRegion } from '../../sim/region';
import type { Inventory, ItemStack, SimState } from '../../sim/state';

/**
 * What the market terminal shows and sends (POW-M12-14). Pure: it reads the sim and returns rows,
 * words and picks. Every trade is still the `market` command it always was.
 */

export type Sort = 'name' | 'cheap' | 'dear' | 'deal' | 'move';
export type Show = 'all' | 'jobs' | 'watch' | 'material' | 'consumable';
export const SORTS: readonly Sort[] = ['name', 'cheap', 'dear', 'deal', 'move'];
export const SHOWS: readonly Show[] = ['all', 'jobs', 'watch', 'material', 'consumable'];
export const TIERS = ['0', '1', '2', '3', '4', '5', '6', '7', '8'] as const;
export type TierPick = (typeof TIERS)[number];

/** One entry in a picker list: the item with the numbers the sorts and the row need. */
export interface Entry {
  item: string;
  price: number;
  /** Where the price sits between floor (0) and ceiling (1). Low is a buyer's deal. */
  pos: number;
  /** Change since the previous day in the history, in coin. 0 with fewer than two days. */
  move: number;
}

export interface Pick {
  sort: Sort;
  show: Show;
  /** '0' is any. */
  tier: TierPick;
  /** Typed by the player: every word has to start a word of the name. */
  query: string;
}

const words = (s: string): string[] =>
  s
    .toLowerCase()
    .split(/[^a-z0-9]+/)
    .filter(Boolean);

/** Whether every typed word begins a word of the name: "iron in" finds Iron Ingot. */
export function nameMatches(name: string, query: string): boolean {
  const has = words(name);
  return words(query).every((q) => has.some((w) => w.startsWith(q)));
}

/** The tradeable items a list shows, in its order. */
export function marketEntries(
  state: SimState,
  p: Pick,
  by: {
    only?: ReadonlySet<string>;
    watched?: readonly string[];
    wanted?: ReadonlyMap<string, number>;
  },
): Entry[] {
  const list: (Entry & { name: string })[] = [];
  for (const [item, b] of TRADEABLE) {
    const def = ITEMS[item]!;
    if (by.only && !by.only.has(item)) continue;
    if (
      p.show === 'jobs' ? !by.wanted?.has(item) : p.show === 'watch' && !by.watched?.includes(item)
    )
      continue;
    if ((p.show === 'material' || p.show === 'consumable') && def.category !== p.show) continue;
    if (p.tier !== '0' && String(def.tier) !== p.tier) continue;
    const name = itemName(item);
    if (p.query && !nameMatches(name, p.query)) continue;
    const price = priceOf(state, item);
    const h = state.market.history[item] ?? [];
    list.push({
      item,
      name,
      price,
      pos: (price - b.floor) / Math.max(1, b.ceil - b.floor),
      move: h.length > 1 ? Math.round(h[h.length - 1]! - h[h.length - 2]!) : 0,
    });
  }
  const order: Record<Sort, (a: Entry, b: Entry) => number> = {
    name: () => 0,
    cheap: (a, b) => a.price - b.price,
    dear: (a, b) => b.price - a.price,
    deal: (a, b) => a.pos - b.pos,
    move: (a, b) => Math.abs(b.move) - Math.abs(a.move),
  };
  return list.sort((a, b) => order[p.sort](a, b) || a.name.localeCompare(b.name));
}

// ---- Buying ----

/** `n` units from the cheapest sellers up, as far as the stock and the coin go. */
export function cheapestFirst(
  rows: readonly { key: string; each: number; left: number }[],
  n: number,
  coin: number,
): Map<string, number> {
  const out = new Map<string, number>();
  for (const r of [...rows].sort((a, b) => a.each - b.each)) {
    const qty = Math.min(n, r.left, Math.floor(coin / r.each));
    if (qty <= 0) break;
    out.set(r.key, qty);
    n -= qty;
    coin -= qty * r.each;
  }
  return out;
}

// ---- Selling ----

/** A stack the market takes: plain goods, with no quality, maker's mark or affix. */
export const plainStack = (s: ItemStack | null | undefined): s is ItemStack =>
  !!s && TRADEABLE.has(s.item) && !s.q && !s.mark && !s.affixes?.length && s.dur === undefined;

/** What the bag holds of each thing the market takes. */
export function sellable(inv: Inventory | null | undefined): Map<string, number> {
  const out = new Map<string, number>();
  for (const s of inv?.slots ?? [])
    if (plainStack(s)) out.set(s.item, (out.get(s.item) ?? 0) + s.qty);
  return out;
}

/** The stacks `qty` of an item is listed from, biggest first: a listing is made from one stack. */
export function listFrom(
  inv: Inventory | null | undefined,
  item: string,
  qty: number,
): { slot: number; qty: number }[] {
  const stacks = (inv?.slots ?? [])
    .map((s, slot) => ({ slot, qty: plainStack(s) && s.item === item ? s.qty : 0 }))
    .filter((s) => s.qty > 0)
    .sort((a, b) => b.qty - a.qty || a.slot - b.slot);
  const out: { slot: number; qty: number }[] = [];
  for (const s of stacks) {
    if (qty <= 0) break;
    const n = Math.min(qty, s.qty);
    out.push({ slot: s.slot, qty: n });
    qty -= n;
  }
  return out;
}

/** The fee now and the market's cut later, over every listing the lot makes. */
export const lotCosts = (
  lot: readonly { qty: number }[],
  price: number,
): { fee: number; cut: number } => ({
  fee: lot.reduce((n, l) => n + feeFor(price, l.qty), 0),
  cut: lot.reduce((n, l) => n + cutFor(price, l.qty), 0),
});

/** Three prices worth a tap: a little under today's, today's, and a little over, as far as the cap. */
export function askPrices(
  state: SimState,
  item: string,
): { quick: number; today: number; more: number } {
  const b = boundsFor(item);
  const top = askCap(state, item);
  const today = Math.min(top, priceOf(state, item));
  const step = Math.max(1, Math.round((today * UI_BALANCE.market.quickPct) / 100));
  return {
    quick: Math.max(b?.floor ?? 1, today - step),
    today,
    more: Math.min(top, today + step),
  };
}

const HOUR_MINUTES = TIME.hourTicks / TIME.ticksPerMinute;

/** In-game hours as the time the player waits: "24 minutes", "1.5 hours". */
export function waitWords(hours: number): string {
  const min = Math.max(1, Math.round(hours * HOUR_MINUTES));
  if (min === 1) return M.minute;
  if (min < 60) return fill(M.minutes, { n: min });
  const h = Math.round(min / 30) / 2;
  return h === 1 ? M.hour : fill(M.hours, { n: h });
}

/** How many of `qty` to offer to list: all of them, or what buyers should take before they come back. */
export function listPick(state: SimState, item: string, price: number, qty: number): number {
  const o = saleOutlook(state, item, price, qty);
  return o.sells >= 0.5 ? qty : Math.min(qty, Math.max(1, Math.round(o.units)));
}

/**
 * How long a listing should take, in words. `fresh` units are about to go up, in listings of `qty`
 * at most.
 */
export function sellsIn(
  state: SimState,
  item: string,
  price: number,
  fresh: number,
  left?: number,
  qty = Math.max(1, fresh),
): string {
  const o = saleOutlook(state, item, price, fresh, left, qty);
  if (o.sells >= 0.5) return fill(M.sellsIn, { t: waitWords(o.hours) });
  const all = Math.max(fresh, qty);
  const some = Math.round((o.units * all) / qty);
  return some > 0 && all > 1 ? fill(M.sellsSome, { n: some, all }) : M.slow;
}

/** In-game hours a listing has left before it comes back. */
export const hoursLeft = (state: SimState, l: MarketListing): number =>
  Math.max(0, (l.until ?? l.at + PLAYER_SHOP.listingDays * 24) - Math.max(0, state.market.hour));

/** What the player's listings bring in if every one sells. */
export const listedWorth = (ls: readonly MarketListing[]): number =>
  ls.reduce((n, l) => n + l.price * l.qty - cutFor(l.price, l.qty), 0);

/** Sales whose coin is still in the mail. */
export function salesWaiting(mail: Mailbox): { ids: number[]; coin: number } {
  const ls = mail.letters.filter((l) => l.market && !l.claimed && l.coin > 0);
  return { ids: ls.map((l) => l.id), coin: ls.reduce((n, l) => n + l.coin, 0) };
}

/** What is worth knowing before trading an item: how many are held and wanted, and a shop's price. */
export function aboutTrade(
  state: SimState,
  item: string,
  held: number,
  wanted: number,
  selling: boolean,
): string {
  const shop = sellPrice(item, 0, currentRegion(state));
  return [
    held > 0 && !selling ? fill(M.have, { n: held }) : '',
    wanted > 0 && !selling ? fill(M.jobsWant, { n: wanted }) : '',
    selling && shop > 0 ? fill(M.shopPays, { n: shop }) : '',
  ]
    .filter(Boolean)
    .join(' ');
}

/** Whether a lot of `n` listings still fits. */
export const listingsFit = (state: SimState, n: number): boolean =>
  state.market.listings.length + n <= MARKET.maxListings;
