import { QUAY } from '../content/balance/quay';
import { QUAY_STALL_DATA } from '../content/quay/stalls';
import { canHold, give } from './items';
import { getComp, type EntityId } from './kernel/entities';
import { emit } from './kernel/events';
import { spendCoin } from './ledger';
import { buyPrice } from './economy';
import type { SimState } from './state';

export { newQuay, normalQuay, type QuayState } from './quayState';
import { dayIndex, dayPhase } from './time';
import { hash01 } from './travelers/dice';

/**
 * The quay stalls (POW-M8-06 C2e). A pure function of the seed, the day and the stall gives what is
 * on the table; what the player bought today is saved (`state.quay`, this day only). The general
 * stalls put out `QUAY.goodsPerDay` goods from their pool by weekday, the fish stalls the night's
 * catch at dawn. A market day doubles every table. Coin is the `purchase` sink and the goods are
 * made by `shop`.
 */

export interface QuayGood {
  item: string;
  /** Units still on the table. */
  qty: number;
  price: number;
}

/** True for a stall of the fish market. */
export const isFishStall = (stall: number): boolean => stall >= QUAY.fishFrom;

/** Whether the fish market is open now. */
export const fishMarketOpen = (state: SimState): boolean =>
  QUAY.fishPhases.includes(dayPhase(state.worldTick));

/** What is on a stall's table now: nothing at a fish stall outside dawn. */
export function tableOf(state: SimState, stall: number): QuayGood[] {
  const def = QUAY_STALL_DATA[stall];
  if (!def) return [];
  if (isFishStall(stall) && !fishMarketOpen(state)) return [];
  const day = dayIndex(state.worldTick);
  const fish = isFishStall(stall);
  const pool = [...new Set(def.pool)];
  const n = Math.min(pool.length, fish ? QUAY.fishPerDawn : QUAY.goodsPerDay);
  const start = fish
    ? Math.floor(hash01(state.seed, day, 930, stall) * pool.length)
    : (day % 7) + stall;
  const [lo, hi] = fish ? QUAY.fishQty : QUAY.qty;
  const factor = state.marketDay === true ? QUAY.marketDayFactor : 1;
  const taken = state.quay.day === day ? state.quay.bought : {};
  const out: QuayGood[] = [];
  for (let i = 0; i < n; i++) {
    const item = pool[(start + i) % pool.length]!;
    const base = lo + Math.floor(hash01(state.seed, day, 931 + stall, i) * (hi - lo + 1));
    const left = base * factor - (taken[`${stall}|${item}`] ?? 0);
    if (left > 0) out.push({ item, qty: left, price: buyPrice(item, 0, QUAY.region) });
  }
  return out;
}

/** Buys `qty` of a good from a stall's table. */
export function buyAtQuay(
  state: SimState,
  who: EntityId,
  stall: number,
  item: string,
  qty: number,
): boolean {
  const a = getComp(state.entities, who, 'avatar');
  const inv = getComp(state.entities, who, 'inventory');
  const good = tableOf(state, stall).find((g) => g.item === item);
  if (!a || !inv || !good || !Number.isInteger(qty) || qty < 1 || qty > good.qty) return false;
  const cost = good.price * qty;
  if (a.coin < cost || !canHold(inv, item, qty)) return false;
  const day = dayIndex(state.worldTick);
  if (state.quay.day !== day) state.quay = { day, bought: {} };
  spendCoin(state, who, cost, 'purchase');
  give(state, who, item, qty, 'shop');
  const key = `${stall}|${item}`;
  state.quay.bought[key] = (state.quay.bought[key] ?? 0) + qty;
  emit(state.events, { type: 'quayBought', who, stall, item, qty, coin: cost });
  return true;
}

/** The quay command from the sheet. */
export function quayCommand(
  state: SimState,
  who: EntityId,
  c: { stall: number; item: string; qty: number },
): void {
  buyAtQuay(state, who, c.stall, c.item, c.qty);
}
