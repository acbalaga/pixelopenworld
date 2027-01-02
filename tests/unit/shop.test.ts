import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { PLAYER_SHOP as P } from '../../src/content/balance/shop';
import { ITEMS } from '../../src/content/items';
import { JsonCodec } from '../../src/save/codec';
import { validateSave } from '../../src/save/integrity';
import { MIGRATIONS, migrate } from '../../src/save/migrations';
import { CURRENT_SCHEMA, type SavePlain } from '../../src/save/types';
import { createAvatar } from '../../src/sim/avatar';
import { lowestBuy } from '../../src/sim/economy';
import { earnCoin } from '../../src/sim/ledger';
import { give } from '../../src/sim/items';
import { askCap, listItem, TRADEABLE, cutFor } from '../../src/sim/market';
import {
  ceilOf,
  expectedPerHour,
  fairOf,
  marketDayAtHour,
  priceFactor,
  shopCommand,
  shopSystem,
  topPrice,
  type ShopLine,
} from '../../src/sim/shop';
import { deserializeState, hashState, createDemoState, type SimState } from '../../src/sim/state';
import { TIME } from '../../src/content/balance/time';
import { slotAt } from '../../src/sim/worldEvents';
import { plainFor } from '../support/saves';

const HOUR = TIME.hourTicks;
const ITEM = [...TRADEABLE.keys()][0] as string;

/** A licensed player with a stall booked for the first `days` days and a clerk paid for as long. */
function stalled(days = 8): { s: SimState; me: number } {
  const s = createDemoState(11, 0, 'slice');
  const me = createAvatar(s, 0, 0);
  s.shop.license = true;
  for (let d = 0; d < days; d++) s.shop.rented.push({ day: d, slot: 0 });
  s.shop.clerk = days;
  s.worldTick = 0;
  s.market.hour = 0;
  shopSystem(s);
  return { s, me };
}

const line = (price: number, qty = 100_000): ShopLine => ({ item: ITEM, qty, price, acc: 0 });

function run(s: SimState, hours: number): void {
  for (let h = 1; h <= hours; h++) {
    s.worldTick = h * HOUR;
    shopSystem(s);
  }
}

describe('the sales model (POW-M6-11)', () => {
  it('a simulated week sells what the demand model says, within tolerance', () => {
    const { s, me } = stalled();
    const l = line(fairOf(s, ITEM));
    s.shop.stall.push(l);
    const per = expectedPerHour(s, 'stall', l, 1);
    run(s, 24 * 7);
    const sold = 100_000 - l.qty;
    const want = per * 24 * 7;
    expect(per).toBeGreaterThan(0);
    expect(Math.abs(sold - want)).toBeLessThanOrEqual(Math.max(2, want * 0.02));
    expect(s.ledger.stallSoldQty?.[ITEM]).toBe(sold);
    expect(s.entities.comps.avatar[me]!.coin).toBe(s.ledger.coinEarned.stall);
  });

  it('sales are the same however the hours are split (online and offline alike)', () => {
    const a = stalled();
    const b = stalled();
    a.s.shop.stall.push(line(fairOf(a.s, ITEM)));
    b.s.shop.stall.push(line(fairOf(b.s, ITEM)));
    run(a.s, 72);
    b.s.worldTick = 72 * HOUR;
    shopSystem(b.s);
    expect(b.s.shop.stall[0]!.qty).toBe(a.s.shop.stall[0]!.qty);
  });

  it('a closed stall and an unpaid clerk sell nothing while the player is away', () => {
    const a = stalled();
    a.s.shop.clerk = -1;
    a.s.shop.stall.push(line(fairOf(a.s, ITEM)));
    run(a.s, 48);
    expect(a.s.shop.stall[0]!.qty).toBe(100_000);
    const b = stalled(0);
    b.s.shop.stall.push(line(fairOf(b.s, ITEM)));
    run(b.s, 48);
    expect(b.s.shop.stall[0]!.qty).toBe(100_000);
  });

  it('overpricing cuts sales to zero smoothly: monotonic, no cliff', () => {
    const fair = 100;
    let prev = 1;
    for (let p = 50; p <= fair * P.priceCutoff + 10; p++) {
      const f = priceFactor(p, fair);
      expect(f).toBeLessThanOrEqual(prev + 1e-12);
      expect(prev - f).toBeLessThan(0.05);
      prev = f;
    }
    expect(priceFactor(fair, fair)).toBe(1);
    expect(priceFactor(fair * P.priceCutoff, fair)).toBe(0);
    expect(priceFactor(fair * P.priceCutoff * 2, fair)).toBe(0);
  });

  it('no item can be bought from a shop and sold at a stall for a gain', () => {
    for (const id of Object.keys(ITEMS)) {
      const cheapest = lowestBuy(id);
      if (!Number.isFinite(cheapest)) continue;
      const top = ceilOf(id);
      expect(top - cutFor(top, 1)).toBeLessThan(cheapest);
    }
    for (const [id, b] of TRADEABLE) expect(ceilOf(id)).toBeLessThanOrEqual(b.ceil);
  });
});

describe('market-day sales follow the world clock (POW-M6-35)', () => {
  const MIN_PER_HOUR = HOUR / TIME.ticksPerMinute;
  const sync = (s: SimState, nowMs0: number, tick: number): void => {
    s.worldTick = tick;
    s.clock = { nowMs: nowMs0 + (tick / TIME.ticksPerMinute) * 60_000, epochMs: 0, tzOffsetMin: 0 };
  };
  /** A stall state whose clock puts in-game hour `pre` at the first minute of a market slot. */
  const marketGap = (pre: number): { s: SimState; nowMs0: number; l: ShopLine } => {
    const { s } = stalled(30);
    const start = slotAt(s.seed, 'market', 10 * 1440)!.start;
    const nowMs0 = (start - pre * MIN_PER_HOUR) * 60_000;
    sync(s, nowMs0, 0);
    s.shop.hour = 0;
    const l = line(fairOf(s, ITEM));
    s.shop.stall.push(l);
    return { s, nowMs0, l };
  };
  /** The same stall with the clock a day after the slot ended, so no hour of a short gap is a market hour. */
  const quietGap = (): { s: SimState; nowMs0: number; l: ShopLine } => {
    const g = marketGap(0);
    const start = slotAt(g.s.seed, 'market', 10 * 1440)!.start;
    const nowMs0 = (start + 12 * 60 + 1440) * 60_000;
    sync(g.s, nowMs0, 0);
    return { ...g, nowMs0 };
  };
  const total = (l: ShopLine): number => (100_000 - l.qty) * 1000 + l.acc;

  it('an hour is a market day by its own time, not by the live flag', () => {
    const { s } = marketGap(10);
    expect(marketDayAtHour(s, 9)).toBe(false);
    expect(marketDayAtHour(s, 10)).toBe(true);
    s.marketDay = true;
    expect(marketDayAtHour(s, 9)).toBe(false);
  });

  it('a gap into a market day sells the same in one long step as in hourly steps, acc carry included', () => {
    const a = marketGap(20);
    const b = marketGap(20);
    for (let h = 1; h <= 120; h++) {
      sync(a.s, a.nowMs0, h * HOUR);
      shopSystem(a.s);
    }
    sync(b.s, b.nowMs0, 120 * HOUR);
    shopSystem(b.s);
    expect(a.l.qty).toBe(b.l.qty);
    expect(a.l.acc).toBe(b.l.acc);
    expect(a.s.shop.log).toEqual(b.s.shop.log);
    // And the market hours did sell more than a plain run would.
    const plain = quietGap();
    sync(plain.s, plain.nowMs0, 120 * HOUR);
    shopSystem(plain.s);
    expect(total(a.l)).toBeGreaterThan(total(plain.l));
  });

  it('the coin a line brings in stops growing with its price (POW-M12-23)', () => {
    const { s } = stalled();
    for (const item of TRADEABLE.keys()) {
      const price = fairOf(s, item);
      const per = expectedPerHour(s, 'stall', { item, qty: 99, price, acc: 0 }, 1, false);
      const most = (P.traffic.stall + P.perOnline.stall * P.onlineAvg) * P.demandRange[1];
      expect(per * price, item).toBeLessThanOrEqual(most * P.buyerCoin + 0.001);
    }
  });

  it('a flag left on at logoff boosts only the hours inside the slot', () => {
    const base = quietGap();
    const boosted = quietGap();
    const per = expectedPerHour(base.s, 'stall', base.l, 1, false);
    const perMarket = expectedPerHour(base.s, 'stall', base.l, 1, true);
    expect(perMarket).toBeGreaterThan(per);
    const flagged = marketGap(60);
    flagged.s.marketDay = true;
    sync(flagged.s, flagged.nowMs0, 70 * HOUR);
    shopSystem(flagged.s);
    // Hours 1 to 59 are plain, hours 60 to 70 (eleven of them) are market hours.
    expect(total(flagged.l)).toBe(59 * Math.round(per * 1000) + 11 * Math.round(perMarket * 1000));
    // The flag alone does nothing for a gap wholly outside the slot.
    boosted.s.marketDay = true;
    sync(boosted.s, boosted.nowMs0, 70 * HOUR);
    shopSystem(boosted.s);
    expect(total(boosted.l)).toBe(70 * Math.round(per * 1000));
  });

  it('the shop income bound holds across a market day gap', () => {
    const { s, l } = marketGap(20);
    s.tick = 21_000;
    l.qty = 5000;
    s.ledger.itemsStocked = { [ITEM]: 5000 };
    sync(s, (slotAt(s.seed, 'market', 10 * 1440)!.start - 40) * 60_000, 120 * HOUR);
    shopSystem(s);
    expect(s.ledger.stallSoldValue ?? 0).toBeGreaterThan(0);
    const plain = plainFor(s, {
      playSeconds: 700,
      createdAt: 1_700_000_000_000 + 9 * 86_400_000,
    });
    expect(validateSave(plain).reasons).toEqual([]);
  });
});

describe('the most a stall may ask (POW-M12-14)', () => {
  it("is the market's for market goods, and a dearer line already out can only come down", () => {
    const { s, me } = stalled();
    const top = askCap(s, ITEM);
    expect(topPrice(s, ITEM)).toBe(Math.min(top, ceilOf(ITEM)));
    expect(topPrice(s, ITEM)).toBeLessThan(ceilOf(ITEM));
    const l = line(ceilOf(ITEM), 5);
    s.shop.stall.push(l);
    const set = (price: number): number => {
      shopCommand(s, me, { op: 'price', venue: 'stall', line: 0, price });
      return l.price;
    };
    expect(set(ceilOf(ITEM) - 1)).toBe(ceilOf(ITEM) - 1);
    expect(set(ceilOf(ITEM))).toBe(ceilOf(ITEM) - 1);
    expect(set(top)).toBe(top);
    expect(set(top + 1)).toBe(top);
  });
});

describe('listing expiry (POW-M6-11)', () => {
  it('an expired listing returns its items to the collection box, never lost', () => {
    const s = createDemoState(5, 0, 'slice');
    const me = createAvatar(s, 0, 0);
    earnCoin(s, me, 5000, 'seed');
    give(s, me, ITEM, 7, 'loot');
    const slot = s.entities.comps.inventory[me]!.slots.findIndex((q) => q?.item === ITEM);
    s.market.hour = 0;
    s.worldTick = 0;
    shopSystem(s);
    expect(listItem(s, me, slot, 7, askCap(s, ITEM))).toBe(true);
    expect(s.market.listings).toHaveLength(1);
    s.worldTick = (P.listingDays * 24 - 1) * HOUR;
    shopSystem(s);
    expect(s.market.listings).toHaveLength(1);
    s.worldTick = (P.listingDays * 24 + 1) * HOUR;
    shopSystem(s);
    expect(s.market.listings).toHaveLength(0);
    expect(s.shop.box).toEqual([{ item: ITEM, qty: 7 }]);
    shopCommand(s, me, { op: 'collect' });
    expect(s.shop.box).toHaveLength(0);
    const held = s.entities.comps.inventory[me]!.slots.reduce(
      (n, q) => n + (q?.item === ITEM ? q.qty : 0),
      0,
    );
    expect(held).toBe(7);
  });
});

describe('the shop and the integrity validator (POW-M6-11)', () => {
  const sold = (): SimState => {
    const { s } = stalled();
    s.tick = 21_000;
    const l = line(fairOf(s, ITEM), 5000);
    s.shop.stall.push(l);
    // Stocked by the real accounting: the ledger knows the goods came out of the bag.
    s.ledger.itemsStocked = { [ITEM]: 5000 };
    run(s, 24);
    return s;
  };
  const plain = (s: SimState): SavePlain =>
    plainFor(s, { playSeconds: 700, createdAt: 1_700_000_000_000 + 9 * 86_400_000 });

  it('honest sales pass', () => {
    const s = sold();
    expect(s.ledger.stallSoldValue ?? 0).toBeGreaterThan(0);
    expect(validateSave(plain(s)).reasons).toEqual([]);
  });

  it('editing the income up is caught', () => {
    const s = sold();
    s.ledger.coinEarned.stall = (s.ledger.coinEarned.stall ?? 0) + 5000;
    expect(validateSave(plain(s)).reasons.length).toBeGreaterThan(0);
  });

  it('editing the units sold past the foot traffic is caught', () => {
    const s = sold();
    s.ledger.stallSoldQty = { [ITEM]: 900_000 };
    s.ledger.itemsStocked = { [ITEM]: 900_000 };
    s.ledger.stallSoldValue = 9_000_000;
    s.ledger.coinEarned.stall = 1000;
    expect(validateSave(plain(s)).reasons.map((r) => r.code)).toContain('SHOP_INCOME');
  });

  it('a line priced over its ceiling is caught', () => {
    const s = sold();
    s.shop.stall[0]!.price = ceilOf(ITEM) + 50;
    expect(validateSave(plain(s)).reasons.map((r) => r.code)).toContain('SHOP_INCOME');
  });
});

describe('schema 42 to 43 (POW-M6-11)', () => {
  const f = JSON.parse(
    readFileSync(join(__dirname, '..', 'fixtures', 'saves', 'schema-42.json'), 'utf8'),
  ) as { plain: SavePlain; expectedHash: string };

  it('gives an old save an empty shop and nothing else changes', async () => {
    expect(f.plain.schema).toBe(42);
    expect(JSON.parse(f.plain.sim)).not.toHaveProperty('shop');
    const plain = await new JsonCodec().decode(new TextEncoder().encode(JSON.stringify(f.plain)));
    const at43 = migrate(plain, MIGRATIONS, 43);
    expect(at43.schema).toBe(43);
    const s = deserializeState(at43.sim);
    expect(s.shop.license).toBe(false);
    expect(s.shop.stall).toEqual([]);
    expect(s.shop.clerk).toBe(-1);
    delete (s as { shop?: unknown }).shop;
    delete (s as { friends?: unknown }).friends;
    delete (s as { taming?: unknown }).taming;
    delete (s as { homestead?: unknown }).homestead;
    delete (s as { festival?: unknown }).festival;
    delete (s as { perform?: unknown }).perform;
    delete (s as { automation?: unknown }).automation;
    s.farm.plots.length = 16;
    s.husbandry.pens.length = 2;
    expect(hashState(s)).toBe(f.expectedHash);
  });

  it('reaches the current schema and passes every integrity layer', async () => {
    const plain = await new JsonCodec().decode(new TextEncoder().encode(JSON.stringify(f.plain)));
    const now = migrate(plain);
    expect(now.schema).toBe(CURRENT_SCHEMA);
    expect(validateSave(now).reasons).toEqual([]);
  });
});
