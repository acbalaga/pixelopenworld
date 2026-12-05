import { Run, TPS } from '../../tests/support/bots';
import { FARMING } from '../../src/content/balance/farming';
import { HUSBANDRY } from '../../src/content/balance/husbandry';
import { SKILLS_BALANCE } from '../../src/content/balance/skills';
import { CROPS } from '../../src/content/farming/crops';
import { ITEMS } from '../../src/content/items';
import type { Quality } from '../../src/content/items/types';
import { trialKey } from '../../src/content/skills';
import { DAY_TICKS, harvest, lease, plant, till, water, refill } from '../../src/sim/farming';
import {
  buyAnimal,
  clean,
  collect,
  dayStart,
  feed,
  leasePens,
  touch,
  waterPen,
} from '../../src/sim/husbandry';
import { give, spawnNode } from '../../src/sim/items';
import { earnCoin, spendCoin } from '../../src/sim/ledger';
import { fairOf, shopCommand } from '../../src/sim/shop';
import { spawnFixture } from '../../src/sim/systems/fixtures';
import { xpToNext, recomputePools } from '../../src/sim/skills';
import { buyPrice, sellPrice } from '../../src/sim/economy';
import { dayIndex } from '../../src/sim/time';
import { FISH, GATHER, type Policy } from './policies';

/**
 * Manual rates (POW-M7-13). One runner measures every loop a Routine can run: units made per real
 * hour, the share of ticks the avatar spent doing the loop (not walking or waiting), and coin per
 * hour with the output sold to Brin (or, for the stall, what the stall paid). Each loop runs at two
 * skill points, 15 and 30. The bot drives the real rules (the same functions the commands call);
 * the harness has no pathfinding, so a walk to a plot or a node is a fixed number of active ticks.
 *
 * Setup writes state in this tool only. Nothing here ships.
 */

/** Buys `qty` of an item at the shop price, in the ledger: coin in from a seed, coin out as a purchase. */
export function shop(run: Run, item: string, qty: number): void {
  const cost = buyPrice(item) * qty;
  earnCoin(run.s, run.me, cost, 'seed');
  spendCoin(run.s, run.me, cost, 'purchase');
  give(run.s, run.me, item, qty, 'shop');
}

/** The ticks one action costs the bot, walking included, for the loops that are not a sweep. */
export const ACT_TICKS = 45;

export interface Meter {
  /** Ticks spent doing the loop. */
  active: number;
  /** What the inputs would have sold for to Brin, in coin. */
  inputCoin: number;
}

export interface RateLoop {
  id: string;
  label: string;
  /** Activity key the Routine will use (design/06, M7-02). */
  activity: string;
  skill: string;
  seed: number;
  /** How long one measurement runs, in ticks. */
  ticks: number;
  /** World ticks added at the start (so a run can start in a crop's season). */
  worldOffset?: number;
  /** Ledger sources whose `itemsMade` count as output, or a function for the stall. */
  sources: readonly string[];
  setup(run: Run): void;
  /** One iteration. */
  step(run: Run, n: number, m: Meter): void;
  /** Items to sell to Brin at the end. Defaults to every item made. */
  coinFrom?: 'sale' | 'stall';
}

export interface Measure {
  loop: string;
  activity: string;
  points: number;
  hours: number;
  units: number;
  unitsPerHour: number;
  activeShare: number;
  coinPerHour: number;
  spentPerHour: number;
  /** Skill XP per hour by hand, from the rate record the loop left (XP per 1000 units). */
  xpPerHour: number;
  failures: string[];
}

const act = (run: Run, m: Meter, fn: () => void, min = 0): void => {
  const t0 = run.ticks;
  fn();
  if (run.ticks - t0 < min) run.run(min - (run.ticks - t0));
  m.active += run.ticks - t0;
};

/** Sets the skill, and the Trial flags up to it, so XP never carries the loop past the point. */
export function pinSkill(run: Run, skill: string, points: number): void {
  const sk = run.s.entities.comps.skills[run.me]!;
  sk.points[skill] = points;
  sk.xp[skill] = 0;
  for (const t of SKILLS_BALANCE.thresholds)
    if (t <= points && !sk.passed.includes(trialKey(skill, t))) sk.passed.push(trialKey(skill, t));
  // The points are paid for in the ledger, as if the bot had earned them, so the validator agrees.
  let cost = 0;
  for (let i = 0; i < points; i++) cost += xpToNext(i);
  const led = run.s.ledger.xpEarned;
  led[skill] = Math.max(led[skill] ?? 0, cost);
  recomputePools(run.s, run.me);
}

const made = (run: Run, sources: readonly string[]): number =>
  sources.reduce(
    (n, s) => n + Object.values(run.s.ledger.itemsMade[s] ?? {}).reduce((a, b) => a + b, 0),
    0,
  );

/**
 * Clears the bag of what the loop made and returns what Brin would pay for it at his sell price.
 * Brin's purse refills slowly and caps what he can pay in one visit (80 to 150 coin), which would
 * measure his purse and not the loop, so the bot values the stack at his price and drops it.
 */
function clearOutputs(run: Run, sources: readonly string[]): number {
  const made = new Set(sources.flatMap((s) => Object.keys(run.s.ledger.itemsMade[s] ?? {})));
  const inv = run.s.entities.comps.inventory[run.me]!;
  let coin = 0;
  inv.slots.forEach((x, i) => {
    if (!x || !made.has(x.item) || ITEMS[x.item]?.tool) return;
    coin += sellPrice(x.item, (x.q ?? 0) as Quality) * x.qty;
    inv.slots[i] = null;
  });
  return coin;
}

export async function measureLoop(loop: RateLoop, points: number): Promise<Measure> {
  const run = new Run(loop.seed);
  run.worldOffset = loop.worldOffset ?? 0;
  pinSkill(run, loop.skill, points);
  loop.setup(run);
  const m: Meter = { active: 0, inputCoin: 0 };
  const start = run.ticks;
  const u0 = made(run, loop.sources);
  const s0 = run.s.ledger.stallSoldQty
    ? Object.values(run.s.ledger.stallSoldQty).reduce((a, b) => a + b, 0)
    : 0;
  const bought0 = run.s.ledger.coinSpent['purchase'] ?? 0;
  const stall0 = run.s.ledger.coinEarned['stall'] ?? 0;
  const failures: string[] = [];
  let n = 0;
  let seen = 0;
  let value = 0;
  while (run.ticks - start < loop.ticks) {
    pinSkill(run, loop.skill, points);
    loop.step(run, n++, m);
    // The bot keeps its bag clear the way a player does: Brin buys what the loop made.
    if (loop.coinFrom !== 'stall' && n % 10 === 0) value += clearOutputs(run, loop.sources);
    await run.autosave();
    for (; seen < run.snapshots.length; seen++) {
      const t = run.snapshots[seen]!.loaded.plain.trust;
      if (t.state !== 'intact')
        failures.push(
          `${loop.id} at ${points}: tick ${run.snapshots[seen]!.tick}: ${t.reasons.join(', ')}`,
        );
    }
  }
  await run.save();
  {
    const t = run.snapshots[run.snapshots.length - 1]!.loaded.plain.trust;
    if (t.state !== 'intact')
      failures.push(`${loop.id} at ${points}: final: ${t.reasons.join(', ')}`);
  }
  if (loop.coinFrom !== 'stall') value += clearOutputs(run, loop.sources);
  const hours = (run.ticks - start) / TPS / 3600;
  const stallQty = Object.values(run.s.ledger.stallSoldQty ?? {}).reduce((a, b) => a + b, 0) - s0;
  const units = loop.coinFrom === 'stall' ? stallQty : made(run, loop.sources) - u0;
  const coin = loop.coinFrom === 'stall' ? (run.s.ledger.coinEarned['stall'] ?? 0) - stall0 : value;
  return {
    loop: loop.id,
    activity: loop.activity,
    points,
    hours,
    units,
    unitsPerHour: units / hours,
    activeShare: m.active / (run.ticks - start),
    coinPerHour: coin / hours,
    spentPerHour: ((run.s.ledger.coinSpent['purchase'] ?? 0) - bought0 + m.inputCoin) / hours,
    xpPerHour: ((run.s.automation.rates[loop.activity]?.xpPerKilo ?? 0) * (units / hours)) / 1000,
    failures,
  };
}

// ---- Gathering at a claim: a vein or a tree, four of them in reach ----

const NODES: readonly [number, number][] = [
  [12, 40],
  [12, 43],
  [12, 46],
  [12, 49],
];

function swing(run: Run, n: number, m: Meter): void {
  const [x, y] = NODES[n % NODES.length] as [number, number];
  act(run, m, () => {
    run.stand(x + 1, y, 6);
    run.tick({ type: 'interact' });
    // Take the sweet hit on every swing (a mine has one, a tree has three).
    for (let i = 0; i < 400 && run.s.entities.comps.gather[run.me]; i++) {
      const g = run.s.entities.comps.gather[run.me]!;
      if (i === 14 + g.swing * 25) run.tick({ type: 'interact' });
      else run.tick();
    }
  });
  // Nodes come back on a timer. With four in reach the bot waits for the next one.
  if (!NODE_READY(run, n + 1)) run.run(60);
}

const NODE_READY = (run: Run, n: number): boolean => {
  const [x, y] = NODES[n % NODES.length] as [number, number];
  for (let id = 0; id < run.s.entities.capacity; id++) {
    const node = run.s.entities.comps.node[id];
    const p = run.s.entities.comps.pos[id];
    if (node && p && Math.floor(p.x / 4096) === x && Math.floor(p.y / 4096) === y)
      return run.s.worldTick >= node.readyAt;
  }
  return true;
};

const gatherLoop = (
  id: string,
  skill: string,
  node: string,
  tool: string,
  seed: number,
  activity: string,
): RateLoop => ({
  id,
  label: `${id}: work four ${node} nodes with a copper tool, sell the yield`,
  activity,
  skill,
  seed,
  ticks: 60 * 60 * TPS,
  sources: ['gather'],
  setup(run) {
    for (const [x, y] of NODES) spawnNode(run.s, node, x * 16 + 8, y * 16 + 14);
    shop(run, tool, 1);
  },
  step: swing,
});

export const MINE = gatherLoop(
  'mine',
  'skill.mining',
  'node.copper_vein',
  'item.pick_copper',
  21,
  'gather:node.copper_vein',
);
export const LOG = gatherLoop(
  'log',
  'skill.logging',
  'node.oak_tree',
  'item.axe_copper',
  22,
  'gather:node.oak_tree',
);

// ---- Farming: four leased plots, one crop at a time, over three in-game days ----

const SPRING = DAY_TICKS * 7 * 0 + DAY_TICKS / 2;
const CROP = CROPS['crop.potato']!;

export const FARM: RateLoop = {
  id: 'farm',
  label: 'farm: four leased plots, potatoes, till, plant, water, harvest, replant, three days',
  activity: 'farm',
  skill: 'skill.farming',
  seed: 23,
  ticks: 3 * DAY_TICKS,
  worldOffset: SPRING,
  sources: ['harvest'],
  setup(run) {
    earnCoin(run.s, run.me, 2000, 'seed');
    shop(run, 'item.hoe', 1);
    shop(run, 'item.watering_can', 1);
    run.s.weatherOverride = 'clear';
    run.s.worldTick = run.ticks + run.worldOffset;
    lease(run.s, run.me, 4, FARMING.lease.maxWeeks);
    for (let i = 0; i < 4; i++) till(run.s, run.me, i);
  },
  step(run, _n, m) {
    for (let i = 0; i < 4; i++) {
      const p = run.s.farm.plots[i]!;
      if (p.crop) {
        act(
          run,
          m,
          () => {
            harvest(run.s, run.me, i);
            refill(run.s, run.me);
            if (p.crop) water(run.s, run.me, i);
          },
          ACT_TICKS,
        );
      }
      if (!p.crop) {
        act(
          run,
          m,
          () => {
            if (run.count(CROP.seed) < 1) shop(run, CROP.seed, 1);
            const slot = run.s.entities.comps.inventory[run.me]!.slots.findIndex(
              (x) => x?.item === CROP.seed,
            );
            if (plant(run.s, run.me, i, slot)) water(run.s, run.me, i);
          },
          ACT_TICKS,
        );
      }
    }
    run.run(600);
  },
};

// ---- Pens: one pen, four hens, feed and water and pets each day, three days ----

export const PENS: RateLoop = {
  id: 'pens',
  label: 'pens: one pen, four hens, troughs filled, pets and the eggs taken each day, three days',
  activity: 'pens',
  skill: 'skill.husbandry',
  seed: 24,
  ticks: 3 * DAY_TICKS,
  worldOffset: dayStart(10),
  sources: ['animal'],
  setup(run) {
    earnCoin(run.s, run.me, 5000, 'seed');
    shop(run, 'item.watering_can', 1);
    run.s.weatherOverride = 'clear';
    run.s.worldTick = run.ticks + run.worldOffset;
    leasePens(run.s, run.me, HUSBANDRY.pens, HUSBANDRY.lease.maxWeeks);
    for (let i = 0; i < 4; i++) buyAnimal(run.s, run.me, 'animal.hen');
    shop(run, CROP.seed, 200);
  },
  step(run, _n, m) {
    const k = run.s.husbandry.pens.findIndex((p) => p.kind === 'animal.hen');
    // Once per in-game hour the bot visits: it tends what a day asks and takes what is ready.
    act(
      run,
      m,
      () => {
        feed(run.s, run.me, k);
        waterPen(run.s, run.me, k);
        clean(run.s, run.me, k);
        for (let a = 0; a < 4; a++) touch(run.s, run.me, k, a, 'pet');
        collect(run.s, run.me, k);
      },
      ACT_TICKS * 6,
    );
    run.run(DAY_TICKS / 24 - ACT_TICKS * 6);
  },
};

/**
 * An input the player gathered or milled earlier, taken from the store. It cost no coin, so the
 * report shows what it would have sold for to Brin as the input cost, beside the coin.
 */
function stocked(run: Run, m: Meter, item: string, qty: number, source: 'seed'): void {
  give(run.s, run.me, item, qty, source);
  m.inputCoin += sellPrice(item) * qty;
}

// ---- Workshop: an oven and a workbench, two recipes from bought inputs ----

export const WORKSHOP: RateLoop = {
  id: 'workshop',
  label: 'workshop: flatbread at the oven and oak planks at the bench, inputs bought',
  activity: 'craft:recipe.flatbread',
  skill: 'skill.cooking',
  seed: 25,
  ticks: 60 * 60 * TPS,
  sources: ['cook', 'craft'],
  setup(run) {
    spawnFixture(run.s, 'fixture.oven', 40, 26);
    spawnFixture(run.s, 'fixture.workbench', 44, 26);
    const known = run.s.entities.comps.inventory[run.me]!.recipes;
    for (const r of ['recipe.flatbread', 'recipe.oak_plank']) if (!known.includes(r)) known.push(r);
    earnCoin(run.s, run.me, 3000, 'seed');
  },
  step(run, n, m) {
    if (n % 2 === 0) {
      if (run.count('item.flour') < 1) stocked(run, m, 'item.flour', 5, 'seed');
      if (run.count('item.salt') < 1) stocked(run, m, 'item.salt', 5, 'seed');
      act(run, m, () => {
        run.stand(40, 27, 0);
        run.tick({ type: 'cook', items: ['item.flour', 'item.salt'] });
        // Choose the items, then the manual step's window, in ticks (the bot never misses).
        run.run(ACT_TICKS + 100);
      });
    } else {
      if (run.count('item.oak_log') < 2) stocked(run, m, 'item.oak_log', 6, 'seed');
      act(run, m, () => {
        run.stand(44, 27, 0);
        run.tick({ type: 'cook', items: ['item.oak_log', 'item.oak_log'] });
        run.run(ACT_TICKS + 100);
      });
    }
  },
};

// ---- Stall: dishes on a market street stall, the player standing in Hearthford, one day ----

export const STALL: RateLoop = {
  id: 'stall',
  label: 'stall: a market street stall stocked with dishes, one in-game day',
  activity: 'sell',
  skill: 'skill.bartering',
  seed: 26,
  ticks: DAY_TICKS,
  worldOffset: dayStart(10),
  sources: [],
  coinFrom: 'stall',
  setup(run) {
    earnCoin(run.s, run.me, 3000, 'seed');
    run.s.weatherOverride = 'clear';
    run.s.worldTick = run.ticks + run.worldOffset;
    run.s.world = { solidAt: () => 0 };
    run.stand(180, 180, 2);
    run.s.shop.license = true;
    const d = dayIndex(run.s.worldTick);
    for (const stall of [0, 1]) {
      shopCommand(run.s, run.me, { op: 'rent', stall, day: d });
      if (run.s.shop.rented.some((r) => r.day === d)) break;
    }
    shop(run, 'item.dish_bread', 60);
    shop(run, 'item.herb_tea', 60);
    for (const item of ['item.dish_bread', 'item.herb_tea'])
      for (let k = 0; k < 3; k++) {
        const at = run.s.entities.comps.inventory[run.me]!.slots.findIndex((x) => x?.item === item);
        shopCommand(run.s, run.me, {
          op: 'stock',
          venue: 'stall',
          slot: at,
          qty: 20,
          price: fairOf(run.s, item),
        });
      }
  },
  step(run, _n, m) {
    // The player stands at the stall. Sales accrue by the hour on the world clock.
    act(run, m, () => run.run(DAY_TICKS / 24));
  },
};

export const LOOPS: readonly RateLoop[] = [MINE, LOG, FARM, PENS, WORKSHOP, STALL];

/** The existing fish and forage policies, measured the same way. */
export function policyLoop(p: Policy, skill: string, activity: string): RateLoop {
  return {
    id: p.id,
    label: p.label,
    activity,
    skill,
    seed: p.seed,
    ticks: 60 * 60 * TPS,
    sources: ['gather'],
    setup: (run) => p.setup?.(run),
    step: (run, n, m) => act(run, m, () => p.step(run, n)),
  };
}

export const FORAGE_LOOP = policyLoop(GATHER, 'skill.foraging', 'gather:node.herb_patch');
export const FISH_LOOP = policyLoop(FISH, 'skill.fishing', 'gather:node.fishing_spot');
export const ALL_LOOPS: readonly RateLoop[] = [...LOOPS, FORAGE_LOOP, FISH_LOOP];
export const POINTS = [15, 30] as const;
