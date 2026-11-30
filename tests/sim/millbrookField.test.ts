import { describe, expect, it } from 'vitest';
import { FARMING as F } from '../../src/content/balance/farming';
import { DIALOGUES } from '../../src/content/dialogue';
import { CROPS } from '../../src/content/farming/crops';
import { DIALOGUE_STRINGS } from '../../src/content/strings/dialogue';
import { createAvatar, feetAt } from '../../src/sim/avatar';
import {
  DAY_TICKS,
  WEEK_TICKS,
  fertilize,
  isRipe,
  lease,
  plant,
  settle,
  till,
  water,
} from '../../src/sim/farming';
import { fieldOf, soilCapOf } from '../../src/sim/farmState';
import { give } from '../../src/sim/items';
import { earnCoin } from '../../src/sim/ledger';
import { createDemoState, type SimState } from '../../src/sim/state';
import { spawnNpc, talk } from '../../src/sim/systems/npcs';
import { seasonOf } from '../../src/sim/time';

/** The Millbrook field (POW-M6-25): the same rules, richer soil, its own lease and rank. */
const OPEN = { solidAt: (): number => 0 };
const M = F.millbrook;
const FIRST = F.plots;

function springStart(): number {
  for (let t = 0; ; t += DAY_TICKS) if (seasonOf(t) === 'spring') return t + DAY_TICKS / 2;
}

function hand(points = 50): { s: SimState; me: number } {
  const s = createDemoState(3, 0);
  s.world = OPEN;
  s.weatherOverride = 'clear';
  s.worldTick = springStart();
  const me = createAvatar(s, feetAt(20, 20).x, feetAt(20, 20).y);
  s.entities.comps.skills[me]!.points['skill.farming'] = points;
  earnCoin(s, me, 2000, 'seed');
  give(s, me, 'item.hoe', 1, 'shop');
  give(s, me, 'item.watering_can', 1, 'shop');
  return { s, me };
}
function sow(s: SimState, me: number, plot: number, crop: string): void {
  const c = CROPS[crop]!;
  give(s, me, c.seed, 1, 'shop');
  const inv = s.entities.comps.inventory[me]!;
  expect(
    plant(
      s,
      me,
      plot,
      inv.slots.findIndex((x) => x?.item === c.seed),
    ),
  ).toBe(true);
}

describe('the Millbrook field', () => {
  it('is twelve plots in all: six leased apart, on soil 2, empty and unleased on a new farm', () => {
    const { s } = hand();
    expect(s.farm.plots).toHaveLength(F.plots + M.plots);
    for (let i = 0; i < s.farm.plots.length; i++) {
      const p = s.farm.plots[i]!;
      expect(p.paidUntil).toBe(0);
      expect(p.soil, `plot ${i}`).toBe(i < FIRST ? F.soilStart : M.soilStart);
      expect(fieldOf(i)).toBe(i < FIRST ? 0 : 1);
    }
  });

  it('a crop ripens on the same tick at Millbrook and at the reeve field, watered and dry', () => {
    for (const watered of [true, false]) {
      const { s, me } = hand();
      expect(lease(s, me, 1, 1, 0)).toBe(true);
      expect(lease(s, me, 1, 1, 1)).toBe(true);
      const a = 0;
      const b = FIRST;
      expect(till(s, me, a)).toBe(true);
      expect(till(s, me, b)).toBe(true);
      sow(s, me, a, 'crop.radish');
      sow(s, me, b, 'crop.radish');
      if (watered) {
        expect(water(s, me, a)).toBe(true);
        expect(water(s, me, b)).toBe(true);
      }
      let ripeA = -1;
      let ripeB = -1;
      for (let t = 0; t < 6 * DAY_TICKS && (ripeA < 0 || ripeB < 0); t += 600) {
        s.worldTick += 600;
        if (ripeA < 0 && isRipe(s, s.farm.plots[a]!)) ripeA = s.worldTick;
        if (ripeB < 0 && isRipe(s, s.farm.plots[b]!)) ripeB = s.worldTick;
      }
      expect(ripeA, `reeve ripe (watered ${watered})`).toBeGreaterThan(0);
      expect(ripeB).toBe(ripeA);
    }
  });

  it('soil reaches 4 at Millbrook and never above 3 at the reeve field', () => {
    const { s, me } = hand();
    expect(lease(s, me, 1, 1, 0)).toBe(true);
    expect(lease(s, me, 1, 1, 1)).toBe(true);
    give(s, me, 'item.compost', 20, 'shop');
    expect(till(s, me, 0)).toBe(true);
    expect(till(s, me, FIRST)).toBe(true);
    for (let k = 0; k < 8; k++) {
      fertilize(s, me, 0);
      fertilize(s, me, FIRST);
    }
    expect(s.farm.plots[0]!.soil).toBe(F.soilMax);
    expect(s.farm.plots[FIRST]!.soil).toBe(M.soilMax);
    expect(M.soilMax).toBe(4);
    expect(soilCapOf(0)).toBe(3);
    expect(soilCapOf(FIRST)).toBe(4);
    expect(F.soilYieldPct).toHaveLength(5);
  });

  it('leasing is refused below Farming 15, Edda says why, and nothing is taken', () => {
    const { s, me } = hand(M.minFarming - 1);
    const coin = s.entities.comps.avatar[me]!.coin;
    expect(lease(s, me, 1, 1, 1)).toBe(false);
    expect(s.entities.comps.avatar[me]!.coin).toBe(coin);
    expect(s.farm.plots[FIRST]!.paidUntil).toBe(0);
    expect(s.events.list.some((e) => e.type === 'farmRefused' && e.why === 'rank')).toBe(true);
    // In dialogue, her words name the price and the rank, and below the rank only "later" shows.
    spawnNpc(s, 'npc.reeve', 21, 20);
    const node = DIALOGUES['npc.reeve']!.nodes.mfield!;
    expect(DIALOGUE_STRINGS[node.text]).toContain(String(M.lease.weekly));
    expect(DIALOGUE_STRINGS[node.text]).toContain(`Farming ${M.minFarming}`);
    const idx = DIALOGUES['npc.reeve']!.nodes.mweeks_1!.choices!.findIndex(
      (c) => c.text === 'dlg.reeve.c_mlease_1_1',
    );
    talk(s, me, { npc: 'npc.reeve', node: 'mweeks_1', choice: idx });
    expect(s.farm.plots[FIRST]!.paidUntil).toBe(0);
    expect(s.entities.comps.avatar[me]!.coin).toBe(coin);
    // At the rank it works: 20 coin a plot a week.
    s.entities.comps.skills[me]!.points['skill.farming'] = M.minFarming;
    talk(s, me, { npc: 'npc.reeve', node: 'mweeks_1', choice: idx });
    expect(s.farm.plots[FIRST]!.paidUntil).toBe(s.worldTick + WEEK_TICKS);
    expect(s.entities.comps.avatar[me]!.coin).toBe(coin - M.lease.weekly);
    expect(s.ledger.coinSpent.lease).toBe(M.lease.weekly);
  });

  it('one long offline step gives the same Millbrook state as many small ones', () => {
    const build = (): { s: SimState; me: number } => {
      const { s, me } = hand();
      expect(lease(s, me, 3, 4, 1)).toBe(true);
      for (let i = 0; i < 3; i++) expect(till(s, me, FIRST + i)).toBe(true);
      sow(s, me, FIRST, 'crop.radish');
      sow(s, me, FIRST + 1, 'crop.turnip');
      return { s, me };
    };
    const long = build();
    const small = build();
    const end = long.s.worldTick + 10 * DAY_TICKS;
    long.s.worldTick = end;
    for (let t = small.s.worldTick; t < end; t += 4321) {
      small.s.worldTick = Math.min(end, t + 4321);
      for (const p of small.s.farm.plots.slice(FIRST)) settle(small.s, p);
    }
    small.s.worldTick = end;
    for (const s of [long.s, small.s]) for (const p of s.farm.plots.slice(FIRST)) settle(s, p);
    expect(small.s.farm.plots.slice(FIRST)).toEqual(long.s.farm.plots.slice(FIRST));
  });
});
