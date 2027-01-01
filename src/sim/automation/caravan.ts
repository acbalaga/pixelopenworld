import { CARAVANS as C, CARAVAN_TOWNS } from '../../content/balance/caravans';
import { FRIENDSHIP } from '../../content/balance/people';
import { DAYS_PER_SEASON, SEASONS, TIME, type Season } from '../../content/balance/time';
import { FAR } from '../../content/balance/unwritten';
import { ITEMS } from '../../content/items';
import { CROP_LIST } from '../../content/farming/crops';
import { ANIMALS } from '../../content/husbandry/animals';
import { NODES, RECIPES } from '../../content/items/recipes';
import { blizzardStart, sandstormStart, weatherFor } from '../../content/world/weather';
import { HUB_STONES, WAYSTONES } from '../../content/world/waystones';
import type { Routine, Trip } from '../automationState';
import { lowestBuy } from '../economy';
import type { FarClaim } from '../homesteadState';
import { addStack, stackSize } from '../items';
import { emit } from '../kernel/events';
import { getComp, type EntityId } from '../kernel/entities';
import { earnCoin } from '../ledger';
import { cheapestAsk, priceOf, seasonPrice, TRADEABLE } from '../market';
import { modAdd, pathMods } from '../mods';
import { putBack } from '../putBack';
import { renownIn } from '../renown';
import { pointsOf } from '../skills';
import type { ItemStack, SimState } from '../state';
import { fitStorage, putAway } from '../storage';
import { DAY_TICKS, dayIndex } from '../time';
import { hash01 } from '../travelers/dice';
import { outpostById } from '../world/far/outposts';
import { workerOf, workerSlots, worldAt } from './workers';

/**
 * Caravans (POW-M11-09, design/17). A hired hand takes a cart from one end of a route to the other and back,
 * for as long as there is something to load. An end is a town (`town:<region>`) where the player is known, or
 * a claimed outpost with a storehouse (its id). To a town it takes what the town is short of and sells it; to
 * an outpost it takes supplies and leaves them there. What a town is short of comes anew each season.
 *
 * A caravan moves over any span the same way, playing or away, so the same time gives the same coin. Nothing
 * on the road is ever lost: what was not sold or had no room comes home again. Pure: no clock, no dice but
 * the seed's.
 */

const TOWN = 'town:';
export const townEnd = (region: string): string => `${TOWN}${region}`;
/** The land of a town end, or null for an outpost. */
export const townOf = (end: string): string | null =>
  end.startsWith(TOWN) ? end.slice(TOWN.length) : null;

const claimAt = (state: SimState, end: string): FarClaim | undefined =>
  state.homestead.claims.find((c) => c.id === end);

// ---- What towns are short of

const seasonAt = (tick: number): number => Math.floor(dayIndex(tick) / DAYS_PER_SEASON);
const seasonName = (n: number): Season => SEASONS[n % SEASONS.length] as Season;

/** What can be gathered, grown or made, so that nobody has to buy it. */
const MAKEABLE: ReadonlySet<string> = new Set([
  ...Object.values(NODES).flatMap((n) => n.yields.map((y) => y.item)),
  ...CROP_LIST.map((c) => c.result),
  ...ANIMALS.map((a) => a.good),
  ...Object.values(RECIPES).map((r) => r.result),
]);

const pools = new Map<string, readonly string[]>();
/** The goods of a kind a town can be short of, in a fixed order. */
export function goodsFor(region: string, category: 'material' | 'consumable'): readonly string[] {
  const key = `${region}:${category}`;
  const have = pools.get(key);
  if (have) return have;
  const own = CARAVAN_TOWNS.findIndex((t) => t.region === region) + 1;
  const from = Math.min(own, 6);
  const [lo, hi] = C.price;
  const list = [...TRADEABLE]
    .filter(([id, b]) => {
      const def = ITEMS[id]!;
      const tier = def.tier >= from && def.tier <= from + C.tiersOver;
      return tier && def.category === category && b.base >= lo && b.base <= hi && MAKEABLE.has(id);
    })
    .map(([id]) => id)
    .sort();
  pools.set(key, list);
  return list;
}

/** What a town is short of in the season a world tick falls in: three goods, the same all season. */
export function shortagesOf(state: SimState, region: string, tick = state.worldTick): string[] {
  const season = seasonAt(tick);
  const town = CARAVAN_TOWNS.findIndex((t) => t.region === region);
  const out: string[] = [];
  for (const category of ['material', 'consumable'] as const) {
    const left = [...goodsFor(region, category)];
    for (let k = 0; k < C.short[category] && left.length > 0; k++) {
      const roll = hash01(state.seed, town * 10 + out.length, 1109, season);
      out.push(...left.splice(Math.floor(roll * left.length), 1));
    }
  }
  return out;
}

/** The least any shopkeeper lets one go for: the best haggle with a friend, in the cheapest land. */
const shopLeast = (item: string): number =>
  Math.ceil((lowestBuy(item) * (100 - FRIENDSHIP.discountPct)) / 100);

/** What a town pays for one of what it is short of, in a season: a coin under the cheapest it sells for. */
export const quoteOf = (item: string, tick: number): number => {
  const ask = cheapestAsk(item, seasonPrice(item, seasonName(seasonAt(tick)))) ?? 0;
  return Math.max(0, Math.min(ask, shopLeast(item)) - 1);
};

/** The most any town ever pays for one: its price in the best season. */
export const payMost = (item: string): number =>
  Math.max(...SEASONS.map((_, k) => quoteOf(item, k * DAYS_PER_SEASON * DAY_TICKS)));

/** What it pays now: its price, or less while the market sells the same thing for less. */
export function payFor(state: SimState, who: EntityId, item: string, tick: number): number {
  const wide = state.marketDay === true || modAdd(pathMods(state, who), 'orderWideListings') > 0;
  const now = cheapestAsk(item, priceOf(state, item), wide) ?? 0;
  return Math.max(0, Math.min(quoteOf(item, tick), now - 1));
}

/** How many a town takes of one good in an in-game day. */
const perDay = (item: string, tick: number): number =>
  Math.max(1, Math.round(C.dayCoin / Math.max(1, quoteOf(item, tick))));

/** How many a town would take now of something it is short of. */
export function wantOf(
  state: SimState,
  region: string,
  item: string,
  tick = state.worldTick,
): number {
  const day = perDay(item, tick);
  const had = state.automation.wants[`${region}|${item}`];
  const most = day * C.waits;
  return had ? Math.min(most, had.n + day * Math.max(0, dayIndex(tick) - had.day)) : most;
}

// ---- The road

/** Where an end is, in tiles of the Unwritten's map, which the Continent lies in the middle of. */
export function endAt(end: string): { x: number; y: number } | null {
  const region = townOf(end);
  if (region === null) return outpostById(end);
  const land = CARAVAN_TOWNS.find((t) => t.region === region);
  const stone = WAYSTONES[region]?.find((w) => w.id === HUB_STONES[region]);
  const { footprint: F, cell } = FAR;
  return land && stone
    ? { x: F.x * 32 + land.col * cell + stone.x, y: F.y * 32 + land.row * cell + stone.y }
    : null;
}

/** Whether a storm is over a land on the in-game day of a world tick. */
function stormy(state: SimState, region: string, tick: number): boolean {
  const day = dayIndex(tick);
  return (
    weatherFor(region, state.seed, day) === 'storm' ||
    blizzardStart(region, state.seed, day) !== null ||
    sandstormStart(region, state.seed, day) !== null
  );
}

/** Ticks one way between two ends, in fair weather. */
export function roadTicks(from: string, to: string): number {
  const [a, b] = [endAt(from), endAt(to)];
  if (!a || !b) return C.least;
  return Math.max(C.least, Math.round(Math.hypot(a.x - b.x, a.y - b.y)) * C.ticksPerTile);
}

/** Ticks a leg takes that is begun at a world tick: longer in a storm at either town. */
function legTicks(state: SimState, t: Trip, tick: number): number {
  const fair = roadTicks(t.from, t.to);
  const late = [t.from, t.to].some((e) => {
    const region = townOf(e);
    return region !== null && stormy(state, region, tick);
  });
  return late ? Math.round((fair * (100 + C.stormPct)) / 100) : fair;
}

/** The slots goods are loaded from at an end: the chest in the towns, or an outpost's storehouse. */
export function endSlots(state: SimState, who: EntityId, end: string): (ItemStack | null)[] | null {
  return townOf(end) === null
    ? (claimAt(state, end)?.store ?? null)
    : (getComp(state.entities, who, 'storage')?.slots ?? null);
}

const plain = (s: ItemStack): boolean => !s.q && !s.mark && !s.affixes?.length;
const inCart = (t: Trip, item: string): number =>
  t.cart.reduce((n, s) => n + (s.item === item ? s.qty : 0), 0);

/** Takes up to `qty` of an item out of a store and into the cart. Good pieces stay out of a sale. */
function loadUp(
  t: Trip,
  slots: (ItemStack | null)[],
  item: string,
  qty: number,
  any: boolean,
): void {
  const cart: (ItemStack | null)[] = Array.from({ length: C.slots }, (_, k) => t.cart[k] ?? null);
  let left = qty;
  slots.forEach((s, k) => {
    if (left <= 0 || s?.item !== item || (!any && !plain(s))) return;
    const n = Math.min(left, s.qty);
    const moved = n - addStack(cart, { ...s, qty: n });
    left -= moved;
    if (moved === s.qty) slots[k] = null;
    else s.qty -= moved;
  });
  t.cart = cart.filter((s) => s !== null);
}

/** A load for a town that takes whatever it is short of. */
export const WHATEVER = '*';

/** What a caravan takes of the things a town is short of. */
const taken = (t: Trip, short: readonly string[]): string[] =>
  short.filter((item) => t.load.some((l) => l.item === WHATEVER || l.item === item));

/**
 * Loads the cart for the way out. Null when it has something to take; else why not: nothing of it in the
 * store, a town that is no longer short of it, or one that has enough for now.
 */
function load(
  state: SimState,
  who: EntityId,
  t: Trip,
  tick: number,
): 'load' | 'short' | 'enough' | null {
  const slots = endSlots(state, who, t.from);
  if (!slots) return 'load';
  const region = townOf(t.to);
  if (region === null) {
    for (const l of t.load) loadUp(t, slots, l.item, l.qty - inCart(t, l.item), true);
    return t.cart.length > 0 ? null : 'load';
  }
  // What it will be short of when the cart gets there: a long road can end in another season.
  const there = tick + roadTicks(t.from, t.to);
  const takes = taken(t, shortagesOf(state, region, there));
  if (takes.length === 0) return 'short';
  let any = false;
  for (const item of takes) {
    const want = wantOf(state, region, item, there);
    any ||= want > 0;
    loadUp(t, slots, item, want - inCart(t, item), false);
  }
  if (!any) return 'enough';
  return takes.some((item) => inCart(t, item) > 0) ? null : 'load';
}

/** Takes goods out of the cart that were sold or left. */
const unload = (t: Trip, left: (s: ItemStack) => number): void => {
  t.cart = t.cart.flatMap((s) => {
    const n = left(s);
    return n > 0 ? [{ ...s, qty: n }] : [];
  });
};

interface Sold {
  coin: number;
  items: Record<string, number>;
}

/** At the far end: a town buys what it is short of, and an outpost takes what it has room for. */
function arrive(
  state: SimState,
  who: EntityId,
  r: Routine,
  t: Trip,
  tick: number,
  sold: Sold,
): void {
  const region = townOf(t.to);
  if (region === null) {
    const claim = claimAt(state, t.to);
    if (claim) unload(t, (s) => addStack(claim.store, s));
    emit(state.events, { type: 'caravanIn', who, routine: r.id, to: t.to, coin: 0 });
    return;
  }
  const short = shortagesOf(state, region, tick);
  const { wants } = state.automation;
  for (const k of Object.keys(wants))
    if (k.startsWith(`${region}|`) && !short.includes(k.slice(region.length + 1))) delete wants[k];
  let coin = 0;
  for (const item of short) {
    const want = wantOf(state, region, item, tick);
    const pay = payFor(state, who, item, tick);
    const n = pay > 0 ? Math.min(want, inCart(t, item)) : 0;
    if (n === 0) continue;
    let left = n;
    unload(t, (s) => {
      const gone = s.item === item ? Math.min(left, s.qty) : 0;
      left -= gone;
      return s.qty - gone;
    });
    wants[`${region}|${item}`] = { n: want - n, day: dayIndex(tick) };
    coin += n * pay;
    sold.items[item] = (sold.items[item] ?? 0) + n;
    const tally = (state.ledger.carted ??= {});
    tally[item] = (tally[item] ?? 0) + n;
  }
  earnCoin(state, who, coin, 'caravan');
  t.earned += coin;
  sold.coin += coin;
  emit(state.events, { type: 'caravanIn', who, routine: r.id, to: t.to, coin });
}

/** Home again: what came back goes where it was loaded from, and what has no room there stays in the cart. */
function home(state: SimState, who: EntityId, t: Trip): void {
  const claim = claimAt(state, t.from);
  const store = getComp(state.entities, who, 'storage');
  if (claim) unload(t, (s) => addStack(claim.store, s));
  else if (store && townOf(t.from) !== null) {
    const caps = fitStorage(state, store);
    unload(t, (s) => putAway(store, caps, s));
  }
}

/**
 * Moves a caravan over a span of sim ticks. `gate` is how much of it the hand is paid for. Returns what was
 * sold. A caravan with nothing to load stands at home and says why; one a town has enough from waits for
 * the next day.
 */
export function advanceCaravan(
  state: SimState,
  who: EntityId,
  r: Routine,
  from: number,
  to: number,
): Sold {
  const sold: Sold = { coin: 0, items: {} };
  const t = r.trip;
  if (!t) return sold;
  r.state = 'running';
  delete r.reason;
  delete r.stoppedAt;
  for (let at = from; at < to;) {
    const tick = worldAt(state, at);
    if (t.leg === 'home') {
      const why = load(state, who, t, tick);
      if (why === 'enough') {
        // It has enough until the next in-game day.
        r.reason = why;
        at += DAY_TICKS - ((tick + TIME.startMinute * TIME.ticksPerMinute) % DAY_TICKS);
        continue;
      }
      if (why) {
        r.state = 'waitingInputs';
        r.reason = why;
        r.stoppedAt = at;
        break;
      }
      delete r.reason;
      t.leg = 'out';
      t.left = legTicks(state, t, tick);
    }
    const step = Math.min(t.left, to - at);
    t.left -= step;
    at += step;
    if (t.left > 0) break;
    if (t.leg === 'out') {
      arrive(state, who, r, t, worldAt(state, at), sold);
      t.leg = 'back';
      t.left = legTicks(state, t, worldAt(state, at));
    } else {
      home(state, who, t);
      t.leg = 'home';
      t.trips++;
    }
  }
  return sold;
}

// ---- Starting one

/** Why an end cannot be used, or null: `renown`, `store`, or `place` for one there is not. */
export function whyNotEnd(state: SimState, who: EntityId, end: string): string | null {
  const region = townOf(end);
  if (region !== null) {
    if (!CARAVAN_TOWNS.some((t) => t.region === region)) return 'place';
    return renownIn(state, who, region) < C.renown ? 'renown' : null;
  }
  const claim = claimAt(state, end);
  if (!claim) return 'place';
  return claim.built.some((b) => b.kind === 'store') ? null : 'store';
}

/** Every end there is to choose from: the towns, then the player's outposts. */
export const endsOf = (state: SimState): string[] => [
  ...CARAVAN_TOWNS.map((t) => townEnd(t.region)),
  ...state.homestead.claims.map((c) => c.id),
];

export type CaravanLoad = Trip['load'];

/** Why a caravan cannot be sent, as a string key, or null. */
export function whyNotCaravan(
  state: SimState,
  who: EntityId,
  worker: number,
  from: string,
  to: string,
  load: CaravanLoad,
): string | null {
  if (pointsOf(state, who, 'skill.bartering') < C.bartering) return 'bartering';
  const w = workerOf(state, worker);
  const a = state.automation;
  if (!w || w.kind !== 'hand' || w.role || a.routines.some((r) => r.worker === worker))
    return 'worker';
  if (a.routines.filter((r) => r.activity !== 'sell').length >= workerSlots(state, who))
    return 'slots';
  if (from === to) return 'same';
  const end = whyNotEnd(state, who, from) ?? whyNotEnd(state, who, to);
  if (end) return end;
  const region = townOf(to);
  const short = region === null ? null : shortagesOf(state, region);
  const kinds = new Set(load.map((l) => l.item));
  const fits = load.every((l) => {
    if (short && l.item === WHATEVER) return true;
    if (!ITEMS[l.item] || !Number.isInteger(l.qty)) return false;
    return short ? short.includes(l.item) : l.qty > 0;
  });
  if (load.length === 0 || kinds.size !== load.length || !fits) return 'load';
  if (short) return null;
  const stacks = load.reduce((n, l) => n + Math.ceil(l.qty / Math.max(1, stackSize(l.item))), 0);
  return stacks > C.slots ? 'cart' : null;
}

/** Sends a caravan. Returns it, or why it cannot go. */
export function startCaravan(
  state: SimState,
  who: EntityId,
  worker: number,
  from: string,
  to: string,
  load: CaravanLoad,
): Routine | string {
  const why = whyNotCaravan(state, who, worker, from, to, load);
  if (why) return why;
  const a = state.automation;
  const r: Routine = {
    ...{ id: a.next++, worker, activity: 'caravan', place: 'road' },
    ...{ at: state.tick, since: state.tick },
    ...{ banked: 0, made: 0, xpAcc: 0, wearAcc: 0, state: 'running' },
    trip: {
      ...{ from, to, load: load.map((l) => ({ ...l, qty: townOf(to) === null ? l.qty : 0 })) },
      ...{ cart: [], leg: 'home', left: 0, trips: 0, earned: 0 },
    },
  };
  a.routines.push(r);
  return r;
}

/** What was in the cart of a caravan that is called off goes back to the player. */
export function callOff(state: SimState, who: EntityId, r: Routine): void {
  for (const s of r.trip?.cart ?? []) putBack(state, who, s);
  if (r.trip) r.trip.cart = [];
}
