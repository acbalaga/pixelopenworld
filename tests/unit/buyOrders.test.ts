import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { BUY_ORDERS } from '../../src/content/balance/market';
import { ITEMS } from '../../src/content/items';
import { INDEX_REGIONS } from '../../src/content/regionIndex';
import { TIME } from '../../src/content/balance/time';
import { JsonCodec } from '../../src/save/codec';
import { validateSave } from '../../src/save/integrity';
import { MIGRATIONS, migrate } from '../../src/save/migrations';
import { CURRENT_SCHEMA, type SavePlain } from '../../src/save/types';
import { createAvatar } from '../../src/sim/avatar';
import {
  buyOrdersSystem,
  cancelOrder,
  collectOrder,
  fillTravelerOrder,
  hasBuyOrders,
  postOrder,
  premiumFor,
  takesOrders,
  travelerOrders,
} from '../../src/sim/buyOrders';
import { addItem, countItem } from '../../src/sim/items';
import { validateCommand } from '../../src/sim/kernel/commands';
import { px } from '../../src/sim/kernel/fixed';
import { earnCoin } from '../../src/sim/ledger';
import { boundsFor, marketSystem, priceOf, travelerOffers } from '../../src/sim/market';
import {
  createDemoState,
  deserializeState,
  serializeState,
  type SimState,
} from '../../src/sim/state';
import { plainFor } from '../support/saves';

/** Buy orders at the Market Hall (POW-M8-06 C2d). */
function hall(region = 'saltreach', seed = 3): { s: SimState; me: number } {
  const s = createDemoState(seed, 0, region);
  s.world = { solidAt: (): number => 0 };
  s.weatherOverride = 'clear';
  const me = createAvatar(s, px(100), px(100));
  s.worldTick = 10 * TIME.hourTicks;
  marketSystem(s);
  return { s, me };
}

const hours = (s: SimState, n: number): void => {
  for (let i = 0; i < n; i++) {
    s.worldTick += TIME.hourTicks;
    s.events.list.length = 0;
    marketSystem(s);
    buyOrdersSystem(s);
  }
};
const coinOf = (s: SimState, me: number): number => s.entities.comps.avatar[me]!.coin;
const codes = (s: SimState): string[] => validateSave(plainFor(s)).reasons.map((r) => r.code);

describe('Traveler buy orders', () => {
  it('show in every town with a terminal, each asking for goods up to its land', () => {
    const keys = new Set<string>();
    for (const [region, town] of Object.entries(BUY_ORDERS.towns)) {
      const { s, me } = hall(region);
      s.marketDay = true;
      const orders = travelerOrders(s);
      expect(orders).toHaveLength(BUY_ORDERS.marketDayPerDay);
      for (const o of orders) {
        expect(ITEMS[o.item]!.tier).toBeLessThanOrEqual(town.tier);
        // One town's filled order never marks another's, and the command takes its key.
        expect(keys.has(o.key)).toBe(false);
        keys.add(o.key);
        expect(validateCommand({ type: 'order', op: 'fill', key: o.key, qty: 1 }).ok).toBe(true);
      }
      const o = orders[0]!;
      addItem(s.entities.comps.inventory[me]!, o.item, o.qty);
      expect(fillTravelerOrder(s, me, o.key, o.qty)).toBe(true);
      expect(codes(s)).toEqual([]);
      expect(takesOrders(s)).toBe(region === BUY_ORDERS.hall);
    }
    expect(INDEX_REGIONS.map((r) => r.id).filter((id) => !BUY_ORDERS.towns[id])).toEqual([
      'crown',
      'undercroft',
      'unwritten',
      'slice',
    ]);
  });

  it('show at Port Brine as they did, and not where there is no town', () => {
    expect(hasBuyOrders(hall().s)).toBe(true);
    expect(travelerOrders(hall().s).length).toBe(BUY_ORDERS.perDay);
    expect(hasBuyOrders(hall('slice').s)).toBe(false);
    expect(travelerOrders(hall('slice').s)).toEqual([]);
  });

  it('are more on a market day and the same for the same day', () => {
    const { s } = hall();
    const a = travelerOrders(s);
    expect(travelerOrders(s)).toEqual(a);
    s.marketDay = true;
    expect(travelerOrders(s).length).toBe(BUY_ORDERS.marketDayPerDay);
  });

  it('pay the price plus a premium, and add their ledger entries', () => {
    const { s, me } = hall();
    const o = travelerOrders(s)[0]!;
    addItem(s.entities.comps.inventory[me]!, o.item, o.qty);
    const before = coinOf(s, me);
    expect(fillTravelerOrder(s, me, o.key, o.qty)).toBe(true);
    const pay = o.price * o.qty;
    const prem = premiumFor(o.price, o.qty);
    expect(prem).toBeGreaterThan(0);
    expect(coinOf(s, me) - before).toBe(pay + prem);
    expect(s.ledger.coinEarned.buyOrder).toBe(pay);
    expect(s.ledger.coinEarned.buyOrderPremium).toBe(prem);
    expect(s.ledger.ordersFilledQty![o.item]).toBe(o.qty);
    expect(countItem(s.entities.comps.inventory[me]!, o.item)).toBe(0);
    // Filled is gone from the board.
    expect(travelerOrders(s).find((x) => x.key === o.key)).toBeUndefined();
    expect(codes(s)).toEqual([]);
  });

  it('refuse more than is wanted, or goods the bag does not hold', () => {
    const { s, me } = hall();
    const o = travelerOrders(s)[0]!;
    expect(fillTravelerOrder(s, me, o.key, 1)).toBe(false);
    addItem(s.entities.comps.inventory[me]!, o.item, 99);
    expect(fillTravelerOrder(s, me, o.key, o.qty + 1)).toBe(false);
  });

  it('a premium above its share is flagged', () => {
    const { s, me } = hall();
    const o = travelerOrders(s)[0]!;
    addItem(s.entities.comps.inventory[me]!, o.item, o.qty);
    fillTravelerOrder(s, me, o.key, o.qty);
    s.entities.comps.avatar[me]!.coin += 500;
    s.ledger.coinEarned.buyOrderPremium! += 500;
    expect(codes(s)).toContain('MARKET_INCOME');
  });
});

describe("the player's buy orders", () => {
  const item = 'item.salt';
  const ceilOf = boundsFor(item)!.ceil;

  it('hold their coin from posting, and the held coin reconciles', () => {
    const { s, me } = hall();
    earnCoin(s, me, 1000, 'seed');
    const before = coinOf(s, me);
    expect(postOrder(s, me, item, 5, ceilOf)).toBe(true);
    expect(coinOf(s, me)).toBe(before - 5 * ceilOf);
    expect(s.ledger.coinSpent.marketHold).toBe(5 * ceilOf);
    expect(codes(s)).toEqual([]);
    // Held coin that is missing from the order is flagged.
    s.market.orders![0]!.qty = 4;
    expect(codes(s)).toContain('MARKET_INCOME');
  });

  it('cannot be posted out of bounds, unfunded, past the cap, or off the Hall', () => {
    const { s, me } = hall();
    earnCoin(s, me, 100_000, 'seed');
    expect(postOrder(s, me, item, 1, boundsFor(item)!.ceil + 1)).toBe(false);
    expect(postOrder(s, me, item, 1, boundsFor(item)!.floor - 1)).toBe(false);
    expect(postOrder(s, me, 'item.iron_sword', 1, 10)).toBe(false);
    for (let i = 0; i < BUY_ORDERS.maxPlayerOrders; i++)
      expect(postOrder(s, me, item, 1, ceilOf)).toBe(true);
    expect(postOrder(s, me, item, 1, ceilOf)).toBe(false);
    const poor = hall();
    expect(postOrder(poor.s, poor.me, item, 99, ceilOf)).toBe(false);
    const far = hall('slice');
    earnCoin(far.s, far.me, 1000, 'seed');
    expect(postOrder(far.s, far.me, item, 1, ceilOf)).toBe(false);
  });

  it('fill from a Traveler listing at or under the price, and refund the difference', () => {
    const { s, me } = hall();
    earnCoin(s, me, 1000, 'seed');
    postOrder(s, me, item, 3, ceilOf);
    hours(s, 1);
    const o = s.market.orders![0]!;
    expect(o.got).toBe(3);
    expect(o.qty).toBe(0);
    const spent = s.ledger.orderSpent!;
    expect(spent + o.refund).toBe(3 * ceilOf);
    expect(spent).toBeLessThan(3 * ceilOf);
    // The held coin still reconciles before collecting.
    expect(codes(s)).toEqual([]);
    const coin = coinOf(s, me);
    expect(collectOrder(s, me, o.id)).toBe(true);
    expect(countItem(s.entities.comps.inventory[me]!, item)).toBe(3);
    expect(coinOf(s, me) - coin).toBe(spent === 3 * ceilOf ? 0 : 3 * ceilOf - spent);
    expect(s.market.orders).toEqual([]);
    expect(s.ledger.itemsBought![item]).toBe(3);
    expect(s.ledger.itemsMade.market![item]).toBe(3);
    expect(codes(s)).toEqual([]);
  });

  it('wait when every listing is dearer', () => {
    const { s, me } = hall();
    earnCoin(s, me, 1000, 'seed');
    const floor = boundsFor(item)!.floor;
    postOrder(s, me, item, 2, floor);
    const cheapest = Math.min(...travelerOffers(s, item).map((x) => x.price));
    if (cheapest > floor) {
      hours(s, 1);
      expect(s.market.orders![0]!.got).toBe(0);
      expect(codes(s)).toEqual([]);
    }
  });

  it('refund their held coin when cancelled', () => {
    const { s, me } = hall();
    earnCoin(s, me, 1000, 'seed');
    const before = coinOf(s, me);
    postOrder(s, me, item, 4, boundsFor(item)!.floor);
    const id = s.market.orders![0]!.id;
    expect(cancelOrder(s, me, id)).toBe(true);
    expect(coinOf(s, me)).toBe(before);
    expect(s.market.orders).toEqual([]);
    expect(s.ledger.coinEarned.marketRefund).toBe(4 * boundsFor(item)!.floor);
    expect(codes(s)).toEqual([]);
  });

  it('round trip through a save with an open order', () => {
    const { s, me } = hall();
    earnCoin(s, me, 1000, 'seed');
    postOrder(s, me, item, 2, boundsFor(item)!.floor);
    const back = deserializeState(serializeState(s));
    expect(back.market.orders).toEqual(s.market.orders);
    expect(priceOf(back, item)).toBe(priceOf(s, item));
  });
});

describe('the save, buy orders', () => {
  it('schema 56 to 57 opens with no orders', async () => {
    const f = JSON.parse(
      readFileSync(join(__dirname, '..', 'fixtures', 'saves', 'schema-56.json'), 'utf8'),
    ) as { plain: SavePlain };
    expect(f.plain.schema).toBe(56);
    const plain = await new JsonCodec().decode(new TextEncoder().encode(JSON.stringify(f.plain)));
    const up = migrate(plain, MIGRATIONS, 57);
    expect(up.schema).toBe(57);
    expect(JSON.parse(f.plain.sim).market).not.toHaveProperty('orders');
    const s = deserializeState(up.sim);
    expect(s.market.orders).toEqual([]);
    expect(s.market.orderFilled).toEqual({});
    const now = migrate(plain);
    expect(now.schema).toBe(CURRENT_SCHEMA);
  });
});
