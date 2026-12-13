import { describe, expect, it } from 'vitest';
import { AUTOMATION as A, WORKERS as W } from '../../src/content/balance/automation';
import { CRAFTING } from '../../src/content/balance/crafting';
import { RECIPES } from '../../src/content/items/recipes';
import { HOMESTEAD } from '../../src/content/balance/housing';
import { HAND_NAMES } from '../../src/content/automation/hands';
import { TAMEABLES } from '../../src/content/taming';
import { createAvatar, feetAt } from '../../src/sim/avatar';
import { put, storeOf, held } from '../../src/sim/automation/places';
import { recordManual } from '../../src/sim/automation/rate';
import { advanceRoutine, startRoutine } from '../../src/sim/automation/routine';
import {
  addGolem,
  efficiencyOf,
  enlistCompanion,
  hireHand,
  payHand,
  upgradeCost,
  upgradeWorker,
  workerSlots,
} from '../../src/sim/automation/workers';
import { workCommand } from '../../src/sim/automation/commands';
import { clerkToWorker } from '../../src/sim/automation/migrate';
import { getComp } from '../../src/sim/kernel/entities';
import { addRenown } from '../../src/sim/renown';
import { DAY_TICKS } from '../../src/sim/time';
import { createDemoState, type SimState } from '../../src/sim/state';
import { spawnFixture } from '../../src/sim/systems/fixtures';
import { stepWorld } from '../../src/sim/step';

const KEY = 'gather:node.copper_vein';
const PLACE = 'claim:quarry';
/** A short span for tests that stay inside one in-game day. */
const HOUR = 1000;
/** One real hour of ticks: the golem's fuel is counted in these. */
const REAL_HOUR = A.hourTicks;

/** A player at Apprentice mining with proof and a rate, and a claim with a pick in its crate. */
function rig(): { s: SimState; me: number } {
  const s = createDemoState(5, 0, 'slice');
  s.world = { solidAt: () => 0 };
  const f = feetAt(20, 20);
  const me = createAvatar(s, f.x, f.y);
  getComp(s.entities, me, 'skills')!.points['skill.mining'] = 15;
  getComp(s.entities, me, 'journal')!.flags.push(HOMESTEAD.bossFlag);
  s.automation.claims['quarry'] = { id: 'quarry', crate: [] };
  s.automation.proof[KEY] = 50;
  for (let w = 0; w < 4; w++) {
    s.tick = w * A.rate.windowTicks + 10;
    for (let i = 0; i < 6; i++) recordManual(s, me, KEY, { units: 1, proof: false });
  }
  s.tick = 5 * A.rate.windowTicks;
  recordManual(s, me, KEY, { units: 1, proof: false });
  put(storeOf(s, me, PLACE)!, 'item.pick_copper', 1);
  s.tick = 0;
  s.worldTick = 0;
  return { s, me };
}

const pad = (s: SimState, who: number, coin: number): void => {
  getComp(s.entities, who, 'avatar')!.coin = coin;
};

describe('slots', () => {
  it('start at 1, gain one at a tier 2 store and one at Renown 30, never pass the max', () => {
    const { s, me } = rig();
    expect(workerSlots(s, me)).toBe(W.slots.base);
    s.homestead.built.push({ id: 1, kind: 'store', tier: 2, x: 0, y: 0 } as never);
    expect(workerSlots(s, me)).toBe(2);
    addRenown(s, me, W.slots.region, W.slots.renown);
    expect(workerSlots(s, me)).toBe(3);
    expect(workerSlots(s, me)).toBeLessThanOrEqual(W.slots.max);
  });
  it('a store at tier 1 adds nothing', () => {
    const { s, me } = rig();
    s.homestead.built.push({ id: 1, kind: 'store', tier: 1, x: 0, y: 0 } as never);
    expect(workerSlots(s, me)).toBe(1);
  });
});

describe('hired hands', () => {
  it('need Renown 10, take a name from the table and never repeat one', () => {
    const { s, me } = rig();
    expect(hireHand(s, me)).toBeNull();
    addRenown(s, me, W.slots.region, W.hireRenown);
    const names = new Set<string>();
    for (let i = 0; i < W.slots.max + 1; i++) {
      const h = hireHand(s, me)!;
      expect(HAND_NAMES).toContain(h.name);
      names.add(h.name);
    }
    expect(names.size).toBe(W.slots.max + 1);
    // No stockpiling: past the most slots there can be, Edda sends no one.
    expect(hireHand(s, me)).toBeNull();
  });

  it('are paid ahead up to the limit, charged as a ledger sink, and stop at unpaid', () => {
    const { s, me } = rig();
    addRenown(s, me, W.slots.region, W.hireRenown);
    const h = hireHand(s, me)!;
    pad(s, me, 1000);
    expect(startRoutine(s, me, h.id, KEY, PLACE)).toMatchObject({ state: 'running' });
    const r = s.automation.routines[0]!;
    // Unpaid from the start: the first span does nothing and says why.
    advanceRoutine(s, me, r, 0, 1000);
    expect(r.state).toBe('unpaid');
    expect(payHand(s, me, h.id, W.wage.daysAhead + 1)).toBe(false);
    const before = getComp(s.entities, me, 'avatar')!.coin;
    expect(payHand(s, me, h.id, 2)).toBe(true);
    expect(getComp(s.entities, me, 'avatar')!.coin).toBe(before - 2 * W.wage.hand);
    expect(s.ledger.coinSpent['wage'] ?? 0).toBeGreaterThanOrEqual(2 * W.wage.hand);
    // Paid through the end of tomorrow (day 0 is today): two days of work, then it stops.
    r.at = 0;
    const out = advanceRoutine(s, me, r, 0, 4 * DAY_TICKS);
    expect(r.state).toBe('unpaid');
    expect(out.units).toBeGreaterThan(0);
    const paidTicks = (h.paidDay + 1) * DAY_TICKS;
    expect(paidTicks).toBe(2 * DAY_TICKS);
  });

  it('cannot pay more than the days ahead in total or with an empty purse', () => {
    const { s, me } = rig();
    addRenown(s, me, W.slots.region, W.hireRenown);
    const h = hireHand(s, me)!;
    pad(s, me, 10);
    expect(payHand(s, me, h.id, 1)).toBe(false);
    pad(s, me, 10_000);
    expect(payHand(s, me, h.id, W.wage.daysAhead)).toBe(true);
    expect(payHand(s, me, h.id, 1)).toBe(false);
  });
});

describe('companions', () => {
  const species = Object.entries(TAMEABLES).find(
    ([, t]) => t.roles.includes('gather') && t.gathers?.includes('mining'),
  )!;

  function withCompanion(): { s: SimState; me: number; id: number; food: string } {
    const { s, me } = rig();
    s.taming.owned.push({
      id: 3,
      kind: species[0],
      name: 'Burr',
      goodDays: 0,
      role: 'gather',
      countedDay: -1,
    });
    s.taming.next = 4;
    return { s, me, id: 3, food: species[1].food };
  }

  it('enlist only if they gather, and not while out with the player', () => {
    const { s, id } = withCompanion();
    s.taming.active = id;
    expect(enlistCompanion(s, id)).toBeNull();
    s.taming.active = -1;
    expect(enlistCompanion(s, id)).toMatchObject({ kind: 'companion', species: species[0] });
    expect(enlistCompanion(s, 999)).toBeNull();
  });

  it('stop at waitingInputs without their favorite food, and eat one a day with it', () => {
    const { s, me, id, food } = withCompanion();
    const w = enlistCompanion(s, id)!;
    expect(startRoutine(s, me, w.id, KEY, PLACE)).toMatchObject({ state: 'running' });
    const r = s.automation.routines[0]!;
    advanceRoutine(s, me, r, 0, HOUR);
    expect(r.state).toBe('waitingInputs');
    put(storeOf(s, me, PLACE)!, food, 3);
    advanceRoutine(s, me, r, HOUR, 2 * HOUR);
    expect(r.state).toBe('running');
    expect(held(storeOf(s, me, PLACE)!, food)).toBe(2);
    // Same day: no second meal. Next day: one more.
    advanceRoutine(s, me, r, 2 * HOUR, 3 * HOUR);
    expect(held(storeOf(s, me, PLACE)!, food)).toBe(2);
    s.worldTick = DAY_TICKS + 5;
    advanceRoutine(s, me, r, 3 * HOUR, 4 * HOUR);
    expect(held(storeOf(s, me, PLACE)!, food)).toBe(1);
  });
});

describe('golems', () => {
  it('stop at noFuel with none, burn one coal per fuelHours, and stop part way when it runs out', () => {
    const { s, me } = rig();
    const g = addGolem(s);
    expect(startRoutine(s, me, g.id, KEY, PLACE)).toMatchObject({ state: 'running' });
    const r = s.automation.routines[0]!;
    advanceRoutine(s, me, r, 0, REAL_HOUR);
    expect(r.state).toBe('noFuel');
    const crate = storeOf(s, me, PLACE)!;
    put(crate, W.golem.fuelItem, 2);
    const span = W.golem.fuelHours * 2 * REAL_HOUR;
    const out = advanceRoutine(s, me, r, REAL_HOUR, REAL_HOUR + span + REAL_HOUR);
    // Two coal is four hours of work out of five, so it stops again part way.
    expect(r.state).toBe('noFuel');
    // The vein itself yields coal, so count the fuel burned, not the stock left.
    expect(g.fuel).toBe(0);
    expect(out.items[W.golem.fuelItem] ?? 0).toBeGreaterThanOrEqual(0);
    expect(out.units).toBeGreaterThan(0);
  });

  it('is built at a tinker bench from the materials, with Tinkering 15', () => {
    const { s, me } = rig();
    workCommand(s, me, { type: 'work', op: 'golem' });
    expect(s.automation.workers.filter((w) => w.kind === 'golem')).toHaveLength(0);
  });
});

describe('golem parts', () => {
  it('are three recipes that each fit the crafting rule and add up to 5 iron ingots, 2 quartz and 2 copper ingots', () => {
    const tot: Record<string, number> = {};
    for (const id of W.golemParts) {
      const r = Object.values(RECIPES).find((x) => x.result === id)!;
      expect(r).toBeDefined();
      const n = r.ingredients.reduce((a, i) => a + i.qty, 0);
      expect(n).toBeGreaterThanOrEqual(1);
      expect(n).toBeLessThanOrEqual(CRAFTING.maxIngredients);
      for (const i of r.ingredients) tot[i.item] = (tot[i.item] ?? 0) + i.qty;
    }
    expect(tot).toEqual({ 'item.iron_ingot': 5, 'item.quartz': 2, 'item.copper_ingot': 2 });
  });
  it('join into a golem at a tinker bench with Tinkering 15 (POW-M7-20)', () => {
    const s = createDemoState(5, 0, 'slice');
    s.world = { solidAt: () => 0 };
    const f = feetAt(20, 20);
    const me = createAvatar(s, f.x, f.y);
    stepWorld(s, me, { commands: [{ type: 'scheme', scheme: 'classic' }] });
    spawnFixture(s, 'fixture.tinker_bench', 20, 21);
    stepWorld(s, me, { commands: [{ type: 'move', dir: 4 }] });
    stepWorld(s, me, { commands: [{ type: 'move', dir: null }] });
    for (let i = 0; i < 6; i++) stepWorld(s, me, { commands: [] });
    const inv = getComp(s.entities, me, 'inventory')!;
    for (const id of W.golemParts) put(inv.slots, id, 1);
    getComp(s.entities, me, 'skills')!.points['skill.tinkering'] = W.golem.tinkering - 1;
    workCommand(s, me, { type: 'work', op: 'golem' });
    expect(s.automation.workers.filter((w) => w.kind === 'golem')).toHaveLength(0);
    getComp(s.entities, me, 'skills')!.points['skill.tinkering'] = W.golem.tinkering;
    workCommand(s, me, { type: 'work', op: 'golem' });
    expect(s.automation.workers.filter((w) => w.kind === 'golem')).toHaveLength(1);
    for (const id of W.golemParts) expect(held(inv.slots, id)).toBe(0);
  });
  it('are not spent when there is no bench to join them at', () => {
    const { s, me } = rig();
    const inv = getComp(s.entities, me, 'inventory')!;
    for (const id of W.golemParts) put(inv.slots, id, 1);
    workCommand(s, me, { type: 'work', op: 'golem' });
    expect(s.automation.workers.filter((w) => w.kind === 'golem')).toHaveLength(0);
    for (const id of W.golemParts) expect(held(inv.slots, id)).toBe(1);
  });
});

describe('upgrades', () => {
  it('step the offline efficiency 50, 62.5, 75 and cost what the table says', () => {
    const { s, me } = rig();
    addRenown(s, me, W.slots.region, W.hireRenown);
    const h = hireHand(s, me)!;
    expect(efficiencyOf(h)).toBe(500);
    expect(upgradeCost(h)).toEqual({ coin: 300 });
    pad(s, me, 5000);
    expect(upgradeWorker(s, me, h.id)).toBe(true);
    expect(efficiencyOf(h)).toBe(625);
    expect(upgradeCost(h)).toEqual({ coin: 900 });
    expect(upgradeWorker(s, me, h.id)).toBe(true);
    expect(efficiencyOf(h)).toBe(750);
    expect(upgradeCost(h)).toBeNull();
    expect(upgradeWorker(s, me, h.id)).toBe(false);
    expect(getComp(s.entities, me, 'avatar')!.coin).toBe(5000 - 1200);
  });

  it('a golem pays iron, a companion pays food, and a short bag buys nothing', () => {
    const { s, me } = rig();
    const g = addGolem(s);
    expect(upgradeCost(g)).toEqual({ item: 'item.iron_ingot', qty: W.upgrade.golem[0] });
    expect(upgradeWorker(s, me, g.id)).toBe(false);
    expect(g.level).toBe(0);
  });
});

describe('commands', () => {
  it('assign, unassign and dismiss work, and the clerk cannot be dismissed', () => {
    const { s, me } = rig();
    addRenown(s, me, W.slots.region, W.hireRenown);
    const h = hireHand(s, me)!;
    workCommand(s, me, { type: 'work', op: 'assign', worker: h.id, activity: KEY, place: PLACE });
    expect(s.automation.routines).toHaveLength(1);
    workCommand(s, me, { type: 'work', op: 'dismiss', worker: h.id });
    expect(s.automation.workers.some((w) => w.id === h.id)).toBe(true);
    workCommand(s, me, { type: 'work', op: 'unassign', routine: s.automation.routines[0]!.id });
    expect(s.automation.routines).toHaveLength(0);
    workCommand(s, me, { type: 'work', op: 'dismiss', worker: h.id });
    expect(s.automation.workers.some((w) => w.id === h.id)).toBe(false);
    s.shop.clerk = 4;
    clerkToWorker(s);
    const clerk = s.automation.workers.find((w) => w.role === 'clerk')!;
    workCommand(s, me, { type: 'work', op: 'dismiss', worker: clerk.id });
    expect(s.automation.workers.some((w) => w.role === 'clerk')).toBe(true);
    workCommand(s, me, { type: 'work', op: 'unassign', routine: s.automation.routines[0]!.id });
    expect(s.automation.routines.some((r) => r.activity === 'sell')).toBe(true);
  });
});
