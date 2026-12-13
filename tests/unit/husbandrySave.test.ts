import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { HUSBANDRY as H } from '../../src/content/balance/husbandry';
import { ANIMAL_BY_ID } from '../../src/content/husbandry/animals';
import { JsonCodec } from '../../src/save/codec';
import { validateSave } from '../../src/save/integrity';
import { MIGRATIONS, migrate } from '../../src/save/migrations';
import { CURRENT_SCHEMA, type SavePlain } from '../../src/save/types';
import { createAvatar, feetAt } from '../../src/sim/avatar';
import { lowestBuy } from '../../src/sim/economy';
import { DAY_TICKS } from '../../src/sim/farming';
import {
  buyAnimal,
  clean,
  collect,
  dayStart,
  feed,
  leasePens,
  newHusbandry,
  waterPen,
} from '../../src/sim/husbandry';
import { addItem, give } from '../../src/sim/items';
import { earnCoin, spendCoin } from '../../src/sim/ledger';
import { createDemoState, deserializeState, hashState } from '../../src/sim/state';
import { plainFor, tamper } from '../support/saves';

/**
 * Husbandry and the save (POW-M6-03): animal goods are a ledger source with a bound, goods or
 * manure edited up are caught, and schema 38 saves gain two empty, unleased pens. The rules are in
 * `tests/sim/husbandry.test.ts`.
 */

describe('Husbandry integrity (M6-03)', () => {
  /** An honest save: both pens leased, two hens fed for three days, eggs collected, a pen cleaned. */
  function kept(): SavePlain {
    const s = createDemoState(3, 0, 'slice');
    s.world = { solidAt: (): number => 0 };
    s.worldTick = dayStart(4) + 100;
    const f = feetAt(20, 20);
    const me = createAvatar(s, f.x, f.y);
    earnCoin(s, me, 1000, 'seed');
    give(s, me, 'item.watering_can', 1, 'shop');
    give(s, me, 'item.seed_wheat', 14, 'shop');
    expect(leasePens(s, me, H.pens, 1)).toBe(true);
    expect(buyAnimal(s, me, 'animal.hen')).toBe(true);
    expect(buyAnimal(s, me, 'animal.hen')).toBe(true);
    expect(feed(s, me, 0)).toBe(true);
    expect(waterPen(s, me, 0)).toBe(true);
    for (const a of s.husbandry.pens[0]!.animals) a.mood = 100;
    s.worldTick += 3 * DAY_TICKS;
    expect(collect(s, me, 0)).toBe(true);
    expect(clean(s, me, 0)).toBe(true);
    // Pay for the can and the seed the way a shop would have charged, at the lowest haggled price.
    spendCoin(
      s,
      me,
      lowestBuy('item.watering_can') + 14 * lowestBuy('item.seed_wheat'),
      'purchase',
    );
    s.tick = 3000;
    return plainFor(s, {
      playSeconds: 100,
      createdAt: 1_700_000_000_000 + 3 * 86_400_000,
    });
  }
  const codes = (p: SavePlain): string[] => validateSave(p).reasons.map((r) => r.code);

  it('an honest save with animals passes every layer', () => {
    const p = kept();
    expect(JSON.parse(p.sim).ledger.animalGoods).toBeGreaterThan(0);
    expect(validateSave(p).reasons).toEqual([]);
  });

  it('eggs edited into the bag are caught', () => {
    const bad = tamper(kept(), (s, me) => {
      addItem(s.entities.comps.inventory[me]!, 'item.egg', 40);
    });
    expect(codes(bad)).toContain('ITEMS_EXCEED_MADE');
  });

  it('goods edited up past what the animals could give are caught', () => {
    const many = tamper(kept(), (s, me) => {
      s.ledger.animalGoods = 100_000;
      give(s, me, 'item.egg', 5, 'animal');
    });
    expect(codes(many)).toContain('ANIMAL_IMPLAUSIBLE');
    // Items recorded from the pens without the goods count to match.
    const loose = tamper(kept(), (s, me) => {
      give(s, me, 'item.milk', 30, 'animal');
    });
    expect(codes(loose)).toContain('ANIMAL_IMPLAUSIBLE');
  });

  it('manure past the cleanings is caught', () => {
    const bad = tamper(kept(), (s, me) => {
      give(s, me, 'item.manure', 20, 'animal');
    });
    expect(codes(bad)).toContain('ANIMAL_IMPLAUSIBLE');
  });

  it('buying an animal is a coin sink', () => {
    const p = JSON.parse(kept().sim) as { ledger: { coinSpent: Record<string, number> } };
    expect(p.ledger.coinSpent.animal).toBe(2 * ANIMAL_BY_ID['animal.hen']!.price);
  });
});

describe('the save (M6-03)', () => {
  const f = JSON.parse(
    readFileSync(join(__dirname, '..', 'fixtures', 'saves', 'schema-38.json'), 'utf8'),
  ) as { plain: SavePlain; expectedHash: string };
  const decode = (): Promise<SavePlain> =>
    new JsonCodec().decode(new TextEncoder().encode(JSON.stringify(f.plain)));

  it('schema 38 to 39 gives an old save two empty, unleased pens and nothing else changes', async () => {
    expect(f.plain.schema).toBe(38);
    expect(JSON.parse(f.plain.sim)).not.toHaveProperty('husbandry');
    const at39 = migrate(await decode(), MIGRATIONS, 39);
    expect(at39.schema).toBe(39);
    const s = deserializeState(at39.sim);
    expect(s.husbandry).toEqual(newHusbandry());
    delete (s as { husbandry?: unknown }).husbandry;
    delete (s as { shop?: unknown }).shop;
    delete (s as { friends?: unknown }).friends;
    delete (s as { taming?: unknown }).taming;
    delete (s as { homestead?: unknown }).homestead;
    delete (s as { festival?: unknown }).festival;
    delete (s as { perform?: unknown }).perform;
    delete (s as { automation?: unknown }).automation;
    // The six Millbrook plots came later (M6-25): the saves of these schemas had only the reeve's.
    s.farm.plots.length = 6;
    // The house plot came later still (M6-13).
    delete (s.home as { house?: number }).house;
    delete (s.home as { nextVisit?: number }).nextVisit;
    delete (s.home as { visit?: unknown }).visit;
    delete (s as { shop?: unknown }).shop;
    delete (s as { friends?: unknown }).friends;
    delete (s as { taming?: unknown }).taming;
    delete (s as { homestead?: unknown }).homestead;
    delete (s as { festival?: unknown }).festival;
    delete (s as { perform?: unknown }).perform;
    delete (s as { automation?: unknown }).automation;
    expect(hashState(s)).toBe(f.expectedHash);
  });

  it('reaches the current schema and passes every integrity layer', async () => {
    const now = migrate(await decode());
    expect(now.schema).toBe(CURRENT_SCHEMA);
    expect(validateSave(now).reasons).toEqual([]);
  });

  it('pens round trip through a save exactly', () => {
    const s = createDemoState(9, 0, 'slice');
    s.world = { solidAt: (): number => 0 };
    const f = feetAt(20, 20);
    const me = createAvatar(s, f.x, f.y);
    earnCoin(s, me, 1000, 'seed');
    leasePens(s, me, 1, 2);
    buyAnimal(s, me, 'animal.goat');
    s.husbandry.pens[0]!.animals[0]!.name = 'Juniper';
    const back = deserializeState(plainFor(s).sim);
    expect(back.husbandry).toEqual(s.husbandry);
  });
});
