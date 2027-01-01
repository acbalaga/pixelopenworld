import { describe, expect, it } from 'vitest';
import { FARMING as F } from '../../src/content/balance/farming';
import type { Season } from '../../src/content/balance/time';
import { CROPS } from '../../src/content/farming/crops';
import { FARM_STRINGS } from '../../src/content/strings/farming';
import { createAvatar, feetAt } from '../../src/sim/avatar';
import {
  DAY_TICKS,
  WEEK_TICKS,
  fertilize,
  fieldOf,
  growthNow,
  harvest,
  isRipe,
  lease,
  newFarm,
  plant,
  soilMaxOf,
  till,
  water,
} from '../../src/sim/farming';
import { give } from '../../src/sim/items';
import { earnCoin } from '../../src/sim/ledger';
import { createDemoState, type SimState } from '../../src/sim/state';
import { stepWorld } from '../../src/sim/step';
import { seasonOf } from '../../src/sim/time';

/** The Millbrook field (POW-M6-25): the same code as the reeve's, with its own plots, soil and lease. */
const OPEN = { solidAt: (): number => 0 };
const M = F.millbrook;

function seasonStart(season: Season): number {
  for (let t = 0; ; t += DAY_TICKS) if (seasonOf(t) === season) return t + DAY_TICKS / 2;
}

/** A field hand with coin, tools and the given Farming points. Nothing is leased yet. */
function hand(points: number): { s: SimState; me: number } {
  const s = createDemoState(3, 0, 'slice');
  s.world = OPEN;
  s.weatherOverride = 'clear';
  s.worldTick = seasonStart('spring');
  const f = feetAt(20, 20);
  const me = createAvatar(s, f.x, f.y);
  s.entities.comps.skills[me]!.points['skill.farming'] = points;
  earnCoin(s, me, 5000, 'seed');
  give(s, me, 'item.hoe', 1, 'shop');
  give(s, me, 'item.watering_can', 1, 'shop');
  return { s, me };
}

function sow(s: SimState, me: number, plot: number, crop: string): void {
  const c = CROPS[crop]!;
  give(s, me, c.seed, 1, 'shop');
  const slot = s.entities.comps.inventory[me]!.slots.findIndex((x) => x?.item === c.seed);
  expect(plant(s, me, plot, slot)).toBe(true);
}

const coin = (s: SimState, me: number): number => s.entities.comps.avatar[me]!.coin;

describe('the Millbrook field: plots and soil', () => {
  it("a new farm has sixty-four plots: the reeve's at soil 1, and Millbrook's, the gardens', the homestead's and the outposts' at soil 2, none leased", () => {
    const farm = newFarm();
    expect(farm.plots).toHaveLength(
      F.plots + M.plots + F.garden.plots + F.homestead.plots + F.outpost.plots,
    );
    farm.plots.forEach((p, i) => {
      expect(p.soil, `plot ${i}`).toBe(i < M.first ? F.soilStart : M.soilStart);
      expect(p.paidUntil).toBe(0);
      expect(fieldOf(i)).toBe(
        i < M.first
          ? 'reeve'
          : i < F.garden.first
            ? 'millbrook'
            : i < F.homestead.first
              ? 'garden'
              : 'homestead',
      );
    });
  });

  it("soil reaches 4 at Millbrook and never above 3 at the reeve's field", () => {
    const { s, me } = hand(15);
    expect(lease(s, me, F.plots, 1)).toBe(true);
    expect(lease(s, me, M.plots, 1, 'millbrook')).toBe(true);
    give(s, me, 'item.compost', 12, 'shop');
    for (const i of [0, M.first]) expect(till(s, me, i)).toBe(true);
    // Compost on the empty plot raises soil one step, until the field's own limit.
    for (let k = 0; k < 6; k++) fertilize(s, me, 0);
    expect(s.farm.plots[0]!.soil).toBe(3);
    expect(soilMaxOf(0)).toBe(3);
    for (let k = 0; k < 6; k++) fertilize(s, me, M.first);
    expect(s.farm.plots[M.first]!.soil).toBe(4);
    expect(soilMaxOf(M.first)).toBe(4);
  });

  it('soil 4 gives the extra yield and quality step in the table', () => {
    expect(F.soilYieldPct).toHaveLength(5);
    expect(F.soilQualityStep).toHaveLength(5);
    expect(F.soilYieldPct[4]).toBe(55);
    expect(F.soilQualityStep[4]).toBe(55);
  });
});

describe('the Millbrook field: growth on the same clock', () => {
  it("a crop at Millbrook and the same crop at the reeve's field ripen on the same tick, watered and dry", () => {
    for (const watered of [true, false]) {
      const { s, me } = hand(15);
      expect(lease(s, me, 1, 2)).toBe(true);
      expect(lease(s, me, 1, 2, 'millbrook')).toBe(true);
      for (const i of [0, M.first]) expect(till(s, me, i)).toBe(true);
      sow(s, me, 0, 'crop.turnip');
      sow(s, me, M.first, 'crop.turnip');
      if (watered) {
        s.farm.water = F.canCharges;
        expect(water(s, me, 0)).toBe(true);
        expect(water(s, me, M.first)).toBe(true);
      }
      const a = s.farm.plots[0]!;
      const b = s.farm.plots[M.first]!;
      let ripeA = -1;
      let ripeB = -1;
      const start = s.worldTick;
      // Walk the clock tick by day quarter until each is ripe, and compare the first ripe tick.
      for (let t = start; t < start + 8 * DAY_TICKS; t += 100) {
        s.worldTick = t;
        if (ripeA < 0 && isRipe(s, a)) ripeA = t;
        if (ripeB < 0 && isRipe(s, b)) ripeB = t;
        expect(growthNow(s, a)).toBe(growthNow(s, b));
      }
      expect(ripeA).toBeGreaterThan(0);
      expect(ripeB).toBe(ripeA);
    }
  });

  it('one long offline step gives the same Millbrook state as many small ones', () => {
    const run = (steps: number): { grown: number; ripe: boolean; farm: string } => {
      const { s, me } = hand(15);
      expect(lease(s, me, 2, 2, 'millbrook')).toBe(true);
      expect(till(s, me, M.first)).toBe(true);
      sow(s, me, M.first, 'crop.turnip');
      const span = 3 * DAY_TICKS;
      const from = s.worldTick;
      for (let k = 1; k <= steps; k++)
        stepWorld(s, me, { commands: [], worldTick: from + Math.round((span * k) / steps) });
      const p = s.farm.plots[M.first]!;
      return { grown: growthNow(s, p), ripe: isRipe(s, p), farm: JSON.stringify(s.farm) };
    };
    const one = run(1);
    const many = run(60);
    expect(many.grown).toBe(one.grown);
    expect(many.ripe).toBe(one.ripe);
    expect(many.farm).toBe(one.farm);
    expect(one.ripe).toBe(true);
  });

  it('a lapsed lease pauses growth and takes nothing', () => {
    const { s, me } = hand(15);
    expect(lease(s, me, 1, 1, 'millbrook')).toBe(true);
    expect(till(s, me, M.first)).toBe(true);
    sow(s, me, M.first, 'crop.turnip');
    s.worldTick += WEEK_TICKS + 5 * DAY_TICKS;
    const p = s.farm.plots[M.first]!;
    const g = growthNow(s, p);
    s.worldTick += 10 * DAY_TICKS;
    expect(growthNow(s, p)).toBe(g);
    expect(p.crop).toBe('crop.turnip');
    // A harvest still works on a lapsed lease: the crop is the player's.
    const ripe = isRipe(s, p);
    expect(harvest(s, me, M.first)).toBe(ripe);
  });
});

describe('the Millbrook lease', () => {
  it("is refused below Farming 15 with Edda's line, and nothing is taken", () => {
    const { s, me } = hand(M.minFarming - 1);
    const before = coin(s, me);
    s.events.list.length = 0;
    expect(lease(s, me, 1, 1, 'millbrook')).toBe(false);
    expect(coin(s, me)).toBe(before);
    expect(s.farm.plots.slice(M.first).every((p) => p.paidUntil === 0)).toBe(true);
    const refused = s.events.list.filter((e) => e.type === 'farmRefused');
    expect(refused).toHaveLength(1);
    expect(refused[0]).toMatchObject({ why: 'rank' });
    expect(FARM_STRINGS.refused.rank).toContain(`Farming ${M.minFarming}`);
  });

  it('at Farming 15 it costs 20 coin a plot a week, from the Millbrook plots only', () => {
    const { s, me } = hand(M.minFarming);
    const before = coin(s, me);
    expect(M.lease.weekly).toBe(20);
    expect(lease(s, me, 2, 3, 'millbrook')).toBe(true);
    expect(before - coin(s, me)).toBe(2 * 3 * 20);
    expect(s.farm.plots.slice(0, F.plots).every((p) => p.paidUntil === 0)).toBe(true);
    expect(s.farm.plots[M.first]!.paidUntil).toBeGreaterThan(s.worldTick);
    expect(s.farm.plots[M.first + 2]!.paidUntil).toBe(0);
    // More plots than the field has, or more weeks than the cap, are refused.
    expect(lease(s, me, M.plots + 1, 1, 'millbrook')).toBe(false);
    expect(lease(s, me, 1, M.lease.maxWeeks + 1, 'millbrook')).toBe(false);
  });

  it("the reeve's lease does not need the rank", () => {
    const { s, me } = hand(0);
    expect(lease(s, me, 1, 1)).toBe(true);
  });
});
