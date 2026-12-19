import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { QUAY } from '../../src/content/balance/quay';
import { QUAY_STALL_DATA } from '../../src/content/quay/stalls';
import { TIME } from '../../src/content/balance/time';
import { JsonCodec } from '../../src/save/codec';
import { validateSave } from '../../src/save/integrity';
import { MIGRATIONS, migrate } from '../../src/save/migrations';
import type { SavePlain } from '../../src/save/types';
import { createAvatar } from '../../src/sim/avatar';
import { countItem } from '../../src/sim/items';
import { px } from '../../src/sim/kernel/fixed';
import { earnCoin } from '../../src/sim/ledger';
import { buyAtQuay, fishMarketOpen, tableOf } from '../../src/sim/quay';
import {
  createDemoState,
  deserializeState,
  serializeState,
  type SimState,
} from '../../src/sim/state';
import { dayPhase } from '../../src/sim/time';
import { plainFor } from '../support/saves';

/** The quay stalls (POW-M8-06 C2e). */
const DAY = 24 * 60 * TIME.ticksPerMinute;
function quay(): { s: SimState; me: number } {
  const s = createDemoState(3, 0, 'saltreach');
  s.world = { solidAt: (): number => 0 };
  const me = createAvatar(s, px(100), px(100));
  earnCoin(s, me, 5000, 'seed');
  return { s, me };
}
/** Moves the clock to the first tick of the day phase named, `days` days on. */
function at(s: SimState, phase: string, days = 0): void {
  for (let t = days * DAY; t < (days + 1) * DAY; t += TIME.ticksPerMinute) {
    s.worldTick = t;
    if (dayPhase(t) === phase) return;
  }
  throw new Error(`no ${phase}`);
}

describe('the quay stalls', () => {
  it('put out different goods on different weekdays', () => {
    const { s } = quay();
    const seen = new Set<string>();
    for (let d = 0; d < 7; d++) {
      at(s, 'day', d);
      const t = tableOf(s, 0);
      expect(t.length).toBe(QUAY.goodsPerDay);
      t.forEach((g) => seen.add(g.item));
    }
    expect(seen.size).toBeGreaterThan(QUAY.goodsPerDay);
    // The same weekday a week on has the same goods.
    at(s, 'day', 0);
    const a = tableOf(s, 1).map((g) => g.item);
    at(s, 'day', 7);
    expect(tableOf(s, 1).map((g) => g.item)).toEqual(a);
  });

  it('double on a market day', () => {
    const { s } = quay();
    at(s, 'day', 2);
    const one = tableOf(s, 2);
    s.marketDay = true;
    const two = tableOf(s, 2);
    expect(two.map((g) => g.qty)).toEqual(one.map((g) => g.qty * QUAY.marketDayFactor));
  });

  it('sell fish only at dawn, from the fish stalls', () => {
    const { s } = quay();
    at(s, 'day', 1);
    expect(fishMarketOpen(s)).toBe(false);
    for (let i = QUAY.fishFrom; i < QUAY_STALL_DATA.length; i++) expect(tableOf(s, i)).toEqual([]);
    at(s, 'dawn', 1);
    expect(fishMarketOpen(s)).toBe(true);
    for (let i = QUAY.fishFrom; i < QUAY_STALL_DATA.length; i++) {
      const t = tableOf(s, i);
      expect(t.length).toBe(QUAY.fishPerDawn);
      for (const g of t) expect(g.item.startsWith('item.fish_')).toBe(true);
    }
  });

  it('are bought from for the shops price, and the stock runs down', () => {
    const { s, me } = quay();
    at(s, 'day', 3);
    const g = tableOf(s, 0)[0]!;
    const coin = s.entities.comps.avatar[me]!.coin;
    expect(buyAtQuay(s, me, 0, g.item, 2)).toBe(true);
    expect(coin - s.entities.comps.avatar[me]!.coin).toBe(g.price * 2);
    expect(countItem(s.entities.comps.inventory[me]!, g.item)).toBeGreaterThanOrEqual(2);
    expect(tableOf(s, 0).find((x) => x.item === g.item)?.qty ?? 0).toBe(g.qty - 2);
    expect(buyAtQuay(s, me, 0, g.item, g.qty)).toBe(false);
    expect(buyAtQuay(s, me, 0, 'item.not_on_the_table', 1)).toBe(false);
    // The next day the table is full again.
    at(s, 'day', 4);
    expect(validateSave(plainFor(s)).reasons.map((r) => r.code)).toEqual([]);
  });

  it('refuse a buyer without the coin', () => {
    const { s, me } = quay();
    s.entities.comps.avatar[me]!.coin = 0;
    at(s, 'day', 3);
    expect(buyAtQuay(s, me, 0, tableOf(s, 0)[0]!.item, 1)).toBe(false);
  });

  it('round trip through a save', () => {
    const { s, me } = quay();
    at(s, 'day', 3);
    buyAtQuay(s, me, 0, tableOf(s, 0)[0]!.item, 1);
    const back = deserializeState(serializeState(s));
    expect(back.quay).toEqual(s.quay);
  });
});

describe('the save, the quay', () => {
  it('schema 57 to 58 has bought nothing', async () => {
    const f = JSON.parse(
      readFileSync(join(__dirname, '..', 'fixtures', 'saves', 'schema-57.json'), 'utf8'),
    ) as { plain: SavePlain };
    expect(f.plain.schema).toBe(57);
    const plain = await new JsonCodec().decode(new TextEncoder().encode(JSON.stringify(f.plain)));
    const up = migrate(plain, MIGRATIONS, 58);
    expect(up.schema).toBe(58);
    expect(JSON.parse(f.plain.sim)).not.toHaveProperty('quay');
    expect(deserializeState(up.sim).quay).toEqual({ day: -1, bought: {} });
  });
});
