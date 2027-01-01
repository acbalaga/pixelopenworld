import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { AUTOMATION as A } from '../../src/content/balance/automation';
import { CRAFTING } from '../../src/content/balance/crafting';
import { FARMING } from '../../src/content/balance/farming';
import { HUSBANDRY } from '../../src/content/balance/husbandry';
import { TIME } from '../../src/content/balance/time';
import { CROP_LIST } from '../../src/content/farming/crops';
import { ANIMALS } from '../../src/content/husbandry/animals';
import { RECIPES } from '../../src/content/items/recipes';
import { validateSave } from '../../src/save/integrity';
import { HAND_UNITS_MAX, SHOP_BOUND } from '../../src/save/integrity/bounds';
import type { ReasonCode, Trust } from '../../src/save/integrity/reasons';
import { countCrafts, migrate, rateRepair } from '../../src/save/migrations';
import { CURRENT_SCHEMA, type SavePlain } from '../../src/save/types';
import { perKilohour, rateOf } from '../../src/sim/automation/rate';
import { cropUnits } from '../../src/sim/farming';
import { spawnNode } from '../../src/sim/items';
import { deserializeState, serializeState, type SimState } from '../../src/sim/state';
import { spawnFixture } from '../../src/sim/systems/fixtures';
import { Run } from '../support/bots';
import { playCraft } from '../support/craftHand';

/** However well a player works, the pace that is measured never flags the save (POW-M9-32). */
const HERB = 'gather:node.herb_patch';
const ARROWS = 'craft:recipe.arrow_t0';

/**
 * A new character's first minutes, every step through the real commands: thirty herb patches, one
 * every six seconds, then eight trees, planks at the bench, and two hundred arrows.
 */
async function busyStart(): Promise<Run> {
  const run = new Run(909);
  await run.save();
  run.getAxe();
  const patches = Array.from({ length: 30 }, (_, i) => [
    40 + (i % 6) * 5,
    40 + Math.floor(i / 6) * 5,
  ]);
  for (const [x, y] of patches) spawnNode(run.s, 'node.herb_patch', x! * 16 + 8, y! * 16 + 14);
  for (const [x, y] of patches) {
    run.gather(x!, y!, true);
    run.run(120);
  }
  for (let y = 40; y < 56; y += 2) {
    spawnNode(run.s, 'node.oak_tree', 12 * 16 + 8, y * 16 + 14);
    run.stand(13, y, 6);
    run.tick({ type: 'interact' });
    for (let k = 0; k < 3; k++) {
      run.run(15);
      run.tick({ type: 'interact' });
    }
    run.run(40);
  }
  spawnFixture(run.s, 'fixture.workbench', 18, 43);
  for (const [item, units, n] of [
    ['item.oak_log', 2, 8],
    ['item.oak_plank', 4, 2],
  ] as const) {
    run.stand(18, 42, 4);
    run.tick({ type: 'craft', items: Array<string>(units).fill(item), n });
    playCraft(run.s, run.me, (...c) => void run.tick(...c));
  }
  await run.save();
  return run;
}

describe('a quick hand never flags a save', () => {
  it('herbs without a pause, then two crafts of arrows', async () => {
    const run = await busyStart();
    const s = run.s;
    // Past the old ceiling of 800 an hour, so this would have been flagged.
    expect(rateOf(s, HERB)).toBeGreaterThan(800_000);
    expect(s.ledger.crafts['recipe.arrow_t0']).toBe(2);
    for (const x of run.snapshots) expect(x.loaded.plain.trust.reasons).toEqual([]);
  });

  it('a craft is one unit of pace, whatever it makes, as it is for a Routine', async () => {
    const { s } = await busyStart();
    expect(s.automation.rates[ARROWS]!.cu).toBe(2);
    expect(s.automation.rates[ARROWS]!.q).toHaveLength(2);
    // Eight crafts of two planks.
    expect(s.automation.rates['craft:recipe.oak_plank']!.cu).toBe(8);
  });

  it('the ceilings stand above the best anyone can do in a window', () => {
    const window = A.rate.windowTicks;
    // Crafts one after the other, with no time lost between them.
    expect(HAND_UNITS_MAX['craft']).toBeGreaterThan(window / CRAFTING.batch.eachTicks);
    // Every plot there is, all ripe with the crop that gives the most.
    const plots =
      FARMING.plots + FARMING.millbrook.plots + FARMING.garden.plots + FARMING.homestead.plots;
    const soil = 1 + Math.max(...FARMING.soilYieldPct) / 100;
    expect(HAND_UNITS_MAX['farm']).toBeGreaterThan(
      plots * Math.max(...CROP_LIST.map((c) => cropUnits(c))) * soil,
    );
    // Every pen, full after a week away.
    const pens = HUSBANDRY.pens + HUSBANDRY.homestead.count;
    const full =
      HUSBANDRY.perPen * HUSBANDRY.readyDays * 2 * Math.max(...ANIMALS.map((a) => a.batch));
    expect(HAND_UNITS_MAX['pens']).toBeGreaterThan(pens * full);
    // Every hour that can turn while the window is open, at the busiest.
    expect(HAND_UNITS_MAX['sell']).toBeGreaterThan(
      (Math.ceil(window / TIME.hourTicks) + 1) * SHOP_BOUND.perHour,
    );
    // The densest ground there is, walked in straight lines, gives about 250 in a window; a gift, a
    // mark on the tool and a companion add up to three to each of its seventy or so nodes.
    expect(HAND_UNITS_MAX['gather']).toBeGreaterThan(250 + 75 * 3);
  });
});

describe('schema 77 to 78', () => {
  /** `busyStart` played on the game as it was, and flagged by it for this alone. */
  const old = (): SavePlain =>
    (
      JSON.parse(
        readFileSync(join(__dirname, '..', 'fixtures', 'saves', 'schema-77.json'), 'utf8'),
      ) as { plain: SavePlain }
    ).plain;
  const edit = (f: (s: SimState) => void): SavePlain => {
    const p = old();
    const s = deserializeState(p.sim);
    f(s);
    return { ...p, sim: serializeState(s) };
  };
  const trust = (...reasons: ReasonCode[]): Trust => ({
    state: reasons.length ? 'flagged' : 'intact',
    reasons,
    flaggedAt: reasons.length ? 1 : null,
  });

  it('takes the mark off a save the old ceiling flagged, and it stays off', () => {
    const p = old();
    expect(p.schema).toBe(77);
    expect(p.trust).toMatchObject({ state: 'flagged', reasons: ['ROUTINE_RATE_CEILING'] });
    const up = migrate(p);
    expect(up.schema).toBe(CURRENT_SCHEMA);
    expect(up.trust).toEqual(trust());
    expect(validateSave(up).reasons).toEqual([]);
  });

  it('counts the pace of a craft in crafts, and leaves every other alone', () => {
    const before = deserializeState(old().sim).automation.rates;
    const after = deserializeState(migrate(old()).sim).automation.rates;
    expect(before[ARROWS]!.rate).toBe(perKilohour(200));
    expect(after[ARROWS]!.rate).toBe(perKilohour(2));
    expect(after[ARROWS]!.cu).toBe(2);
    for (const [key, r] of Object.entries(before)) {
      const id = key.startsWith('craft:') ? key.slice('craft:'.length) : '';
      const qty = RECIPES[id]?.qty ?? 1;
      const now = after[key]!;
      if (qty === 1) expect(now).toEqual(r);
      // What a unit pays goes up as the units go down, so a Routine's XP an hour is as it was.
      expect(now.rate * now.xpPerKilo).toBeCloseTo(r.rate * r.xpPerKilo, -3);
    }
    const s = deserializeState(migrate(old()).sim);
    for (const key of Object.keys(s.automation.rates))
      if (key.startsWith('craft:')) delete s.automation.rates[key];
    expect(countCrafts(s)).toBe(false);
  });

  it('a pace that was edited is flagged again at once', () => {
    for (const [key, rate] of [
      [HERB, 1e9],
      [ARROWS, 1e9],
      // Under what a hand could do, but more than this one has picked in its life.
      [HERB, perKilohour(400)],
      [ARROWS, perKilohour(300)],
    ] as const) {
      const up = migrate(edit((s) => void (s.automation.rates[key]!.rate = rate)));
      expect(
        validateSave(up).reasons.map((r) => r.code),
        `${key} ${rate}`,
      ).toEqual(['ROUTINE_RATE_CEILING']);
    }
  });

  it('a save marked for anything else keeps its mark', () => {
    const at = (t: Trust): Trust => rateRepair({ ...old(), trust: t });
    expect(at(trust('ROUTINE_RATE_CEILING'))).toEqual(trust());
    for (const t of [
      trust(),
      trust('COIN_RECONCILE'),
      trust('ROUTINE_RATE_CEILING', 'COIN_RECONCILE'),
      trust('ROUTINE_OUTPUT_EXCEEDS'),
    ])
      expect(at(t)).toBe(t);
  });

  it('a mark an earlier repair would have cleared does not stand in the way', () => {
    // The fixture's character has held no magic weapon; one that had is a save of POW-M9-29.
    const wand = edit((s) => {
      (s.ledger.itemsMade['shop'] ??= {})['item.wand_oak'] = 1;
    });
    const both = trust('ROUTINE_RATE_CEILING', 'TECHNIQUE_UNKNOWN');
    expect(rateRepair({ ...wand, trust: both })).toEqual(trust());
    expect(rateRepair({ ...old(), trust: both })).toBe(both);
  });
});
