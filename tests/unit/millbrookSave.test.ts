import { TOTAL_PLOTS } from '../../src/sim/farmState';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { FARMING as F } from '../../src/content/balance/farming';
import { JsonCodec } from '../../src/save/codec';
import { validateSave } from '../../src/save/integrity';
import { HARVEST_BOUND } from '../../src/save/integrity/bounds';
import { MIGRATIONS, migrate } from '../../src/save/migrations';
import { CURRENT_SCHEMA, type SavePlain } from '../../src/save/types';
import { createAvatar, feetAt } from '../../src/sim/avatar';
import { lowestBuy } from '../../src/sim/economy';
import { DAY_TICKS, harvest, lease, newPlot, plant, till } from '../../src/sim/farming';
import { addItem, give } from '../../src/sim/items';
import { earnCoin, spendCoin } from '../../src/sim/ledger';
import { createDemoState, deserializeState, hashState } from '../../src/sim/state';
import { seasonOf } from '../../src/sim/time';
import { plainFor, tamper } from '../support/saves';

/**
 * The Millbrook field and the save (POW-M6-25): its crops flow through the same harvest ledger
 * source with the bound for twelve plots and soil 4, a crop stack edited up is caught, and schema 39
 * saves gain six empty, unleased plots at soil 2.
 */
const M = F.millbrook;

describe('Millbrook integrity (M6-25)', () => {
  /** An honest save: Millbrook leased, one plot tilled, one turnip crop harvested. */
  function farmed(): SavePlain {
    const s = createDemoState(3, 0, 'slice');
    s.world = { solidAt: (): number => 0 };
    s.weatherOverride = 'clear';
    let t = 0;
    while (seasonOf(t) !== 'spring') t += DAY_TICKS;
    s.worldTick = t + DAY_TICKS / 2;
    const f = feetAt(20, 20);
    const me = createAvatar(s, f.x, f.y);
    s.entities.comps.skills[me]!.points['skill.farming'] = M.minFarming;
    earnCoin(s, me, 1000, 'seed');
    give(s, me, 'item.hoe', 1, 'shop');
    give(s, me, 'item.seed_turnip', 1, 'shop');
    expect(lease(s, me, M.plots, 1, 'millbrook')).toBe(true);
    // The rank was only the door: the points are put back so the save has no Trial it did not pass.
    s.entities.comps.skills[me]!.points['skill.farming'] = 0;
    expect(till(s, me, M.first)).toBe(true);
    const slot = s.entities.comps.inventory[me]!.slots.findIndex(
      (x) => x?.item === 'item.seed_turnip',
    );
    expect(plant(s, me, M.first, slot)).toBe(true);
    s.worldTick += 2 * DAY_TICKS + 1;
    expect(harvest(s, me, M.first)).toBe(true);
    spendCoin(s, me, lowestBuy('item.hoe') + lowestBuy('item.seed_turnip'), 'purchase');
    s.tick = 3000;
    return plainFor(s, { playSeconds: 100, createdAt: 1_700_000_000_000 + 3 * 86_400_000 });
  }
  const codes = (p: SavePlain): string[] => validateSave(p).reasons.map((r) => r.code);

  it('an honest Millbrook save passes every layer', () => {
    expect(validateSave(farmed()).reasons).toEqual([]);
  });

  it('a Millbrook crop stack edited up is caught', () => {
    const bad = tamper(farmed(), (s, me) => {
      addItem(s.entities.comps.inventory[me]!, 'item.turnip', 50);
    });
    expect(codes(bad)).toContain('ITEMS_EXCEED_MADE');
  });

  it('harvests past what twelve plots could grow, and crops past a soil 4 harvest, are caught', () => {
    const many = tamper(farmed(), (s, me) => {
      s.ledger.harvests = 100_000;
      give(s, me, 'item.turnip', 5, 'harvest');
    });
    expect(codes(many)).toContain('HARVEST_IMPLAUSIBLE');
    const fat = tamper(farmed(), (s, me) => {
      give(s, me, 'item.turnip', 500, 'harvest');
    });
    expect(codes(fat)).toContain('HARVEST_IMPLAUSIBLE');
    // The bound counts the best soil: soil 4 at Millbrook, not 3.
    expect(HARVEST_BOUND.perHarvest).toBeGreaterThanOrEqual(
      Math.ceil((F.yieldBase[1]! * (100 + F.soilYieldPct[4]!)) / 100),
    );
  });
});

describe('the save (M6-25)', () => {
  const f = JSON.parse(
    readFileSync(join(__dirname, '..', 'fixtures', 'saves', 'schema-39.json'), 'utf8'),
  ) as { plain: SavePlain; expectedHash: string };
  const decode = (): Promise<SavePlain> =>
    new JsonCodec().decode(new TextEncoder().encode(JSON.stringify(f.plain)));

  it('schema 39 to 40 gives an old save six empty, unleased plots at soil 2, and nothing else changes', async () => {
    expect(f.plain.schema).toBe(39);
    expect(JSON.parse(f.plain.sim).farm.plots).toHaveLength(F.plots);
    const at40 = migrate(await decode(), MIGRATIONS, 40);
    expect(at40.schema).toBe(40);
    const s = deserializeState(at40.sim);
    expect(s.farm.plots).toHaveLength(TOTAL_PLOTS);
    for (const p of s.farm.plots.slice(M.first)) expect(p).toEqual(newPlot(M.soilStart));
    // The reeve's field came through as it was: the fixture leased two plots.
    expect(s.farm.plots[0]!.paidUntil).toBeGreaterThan(0);
    expect(s.farm.plots[2]!.paidUntil).toBe(0);
    s.farm.plots.length = F.plots;
    // The gardens and the house came later (M6-13): a schema 39 hash knows neither.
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
    s.husbandry.pens.length = 2;
    expect(hashState(s)).toBe(f.expectedHash);
  });

  it('reaches the current schema and passes every integrity layer', async () => {
    const now = migrate(await decode());
    expect(now.schema).toBe(CURRENT_SCHEMA);
    expect(validateSave(now).reasons).toEqual([]);
  });

  it('Millbrook plots round trip through a save exactly', () => {
    const s = createDemoState(9, 0, 'slice');
    s.world = { solidAt: (): number => 0 };
    const at = feetAt(20, 20);
    const me = createAvatar(s, at.x, at.y);
    s.entities.comps.skills[me]!.points['skill.farming'] = M.minFarming;
    earnCoin(s, me, 1000, 'seed');
    give(s, me, 'item.hoe', 1, 'shop');
    expect(lease(s, me, 3, 2, 'millbrook')).toBe(true);
    till(s, me, M.first);
    const back = deserializeState(plainFor(s).sim);
    expect(back.farm).toEqual(s.farm);
  });
});
