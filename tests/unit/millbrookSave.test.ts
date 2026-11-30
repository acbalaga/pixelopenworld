import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { FARMING as F } from '../../src/content/balance/farming';
import { JsonCodec } from '../../src/save/codec';
import { validateSave } from '../../src/save/integrity';
import { MIGRATIONS, migrate } from '../../src/save/migrations';
import { CURRENT_SCHEMA, type SavePlain } from '../../src/save/types';
import { createAvatar, feetAt } from '../../src/sim/avatar';
import { lowestBuy } from '../../src/sim/economy';
import { DAY_TICKS, harvest, lease, plant, till } from '../../src/sim/farming';
import { newPlot } from '../../src/sim/farmState';
import { give } from '../../src/sim/items';
import { trialKey } from '../../src/content/skills';
import { addXp } from '../../src/sim/skills';
import { earnCoin, spendCoin } from '../../src/sim/ledger';
import { createDemoState, deserializeState, hashState } from '../../src/sim/state';
import { seasonOf } from '../../src/sim/time';
import { plainFor, tamper } from '../support/saves';

/** The Millbrook field and the save (POW-M6-25). */
const M = F.millbrook;

describe('Millbrook integrity', () => {
  /** An honest save: a Millbrook plot leased, tilled, a turnip planted and harvested. */
  function farmed(): SavePlain {
    const s = createDemoState(3, 0);
    s.world = { solidAt: (): number => 0 };
    s.weatherOverride = 'clear';
    let t = 0;
    while (seasonOf(t) !== 'spring') t += DAY_TICKS;
    s.worldTick = t + DAY_TICKS / 2;
    const me = createAvatar(s, feetAt(20, 20).x, feetAt(20, 20).y);
    // Farming 15 earned the honest way: its Trial passed, then the XP that buys the points.
    s.entities.comps.skills[me]!.passed.push(trialKey('skill.farming', M.minFarming));
    addXp(s, me, 'skill.farming', 6000);
    expect(s.entities.comps.skills[me]!.points['skill.farming']).toBeGreaterThanOrEqual(
      M.minFarming,
    );
    earnCoin(s, me, 1000, 'seed');
    give(s, me, 'item.hoe', 1, 'shop');
    give(s, me, 'item.seed_turnip', 1, 'shop');
    expect(lease(s, me, 1, 1, 1)).toBe(true);
    const i = F.plots;
    expect(till(s, me, i)).toBe(true);
    const slot = s.entities.comps.inventory[me]!.slots.findIndex(
      (x) => x?.item === 'item.seed_turnip',
    );
    expect(plant(s, me, i, slot)).toBe(true);
    s.worldTick += 2 * DAY_TICKS + 1;
    expect(harvest(s, me, i)).toBe(true);
    spendCoin(s, me, lowestBuy('item.hoe') + lowestBuy('item.seed_turnip'), 'purchase');
    s.tick = 3000;
    return plainFor(s, { playSeconds: 100, createdAt: 1_700_000_000_000 + 3 * 86_400_000 });
  }
  const codes = (p: SavePlain): string[] => validateSave(p).reasons.map((r) => r.code);

  it('an honest Millbrook save passes every layer', () => {
    expect(validateSave(farmed()).reasons).toEqual([]);
  });

  it('Millbrook harvests and crops edited up are caught', () => {
    const many = tamper(farmed(), (s, me) => {
      s.ledger.harvests = 100_000;
      give(s, me, 'item.turnip', 5, 'harvest');
    });
    expect(codes(many)).toContain('HARVEST_IMPLAUSIBLE');
    const fat = tamper(farmed(), (s, me) => {
      give(s, me, 'item.turnip', 500, 'harvest');
    });
    expect(codes(fat)).toContain('HARVEST_IMPLAUSIBLE');
    const bag = tamper(farmed(), (s, me) => {
      s.entities.comps.inventory[me]!.slots[8] = { item: 'item.turnip', qty: 50 };
    });
    expect(codes(bag)).toContain('ITEMS_EXCEED_MADE');
  });
});

describe('the save (M6-25)', () => {
  const f = JSON.parse(
    readFileSync(join(__dirname, '..', 'fixtures', 'saves', 'schema-40.json'), 'utf8'),
  ) as { plain: SavePlain; expectedHash: string };
  const decode = (): Promise<SavePlain> =>
    new JsonCodec().decode(new TextEncoder().encode(JSON.stringify(f.plain)));

  it('schema 40 to 41 gives an old save six empty, unleased Millbrook plots and nothing else changes', async () => {
    expect(f.plain.schema).toBe(40);
    expect(JSON.parse(f.plain.sim).farm.plots).toHaveLength(F.plots);
    const at41 = migrate(await decode(), MIGRATIONS, 41);
    expect(at41.schema).toBe(41);
    const s = deserializeState(at41.sim);
    expect(s.farm.plots).toHaveLength(F.plots + F.millbrook.plots);
    for (let i = F.plots; i < s.farm.plots.length; i++) expect(s.farm.plots[i]).toEqual(newPlot(i));
    s.farm.plots = s.farm.plots.slice(0, F.plots);
    expect(hashState(s)).toBe(f.expectedHash);
  });

  it('reaches the current schema and passes every integrity layer', async () => {
    const now = migrate(await decode());
    expect(now.schema).toBe(CURRENT_SCHEMA);
    expect(validateSave(now).reasons).toEqual([]);
  });
});
