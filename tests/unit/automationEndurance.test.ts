import { describe, expect, it } from 'vitest';
import { AUTOMATION as A, WORKERS as W } from '../../src/content/balance/automation';
import { HOMESTEAD } from '../../src/content/balance/housing';
import { ITEMS } from '../../src/content/items';
import { CLAIMS } from '../../src/content/world/claims';
import { RECIPES } from '../../src/content/items/recipes';
import { TAMEABLES } from '../../src/content/taming';
import { validateSave } from '../../src/save/integrity';
import { createAvatar, feetAt } from '../../src/sim/avatar';
import { buyClaim } from '../../src/sim/automation/claims';
import { held, storeOf } from '../../src/sim/automation/places';
import { recordManual } from '../../src/sim/automation/rate';
import { startRoutine } from '../../src/sim/automation/routine';
import { enlistCompanion, hireHand, payHand } from '../../src/sim/automation/workers';
import { build, grantDeed, upgrade } from '../../src/sim/homestead';
import { give, removeItem } from '../../src/sim/items';
import { getComp } from '../../src/sim/kernel/entities';
import { earnCoin, recordCraft, recordKill, soldItems, spendCoin } from '../../src/sim/ledger';
import { addRenown, noteSale, renownIn } from '../../src/sim/renown';
import { capTicks, settle } from '../../src/sim/settle';
import { collectAll } from '../../src/sim/settle/collect';
import { addXp, offerTrial, passTrial, pointsOf } from '../../src/sim/skills';
import { createDemoState, type SimState } from '../../src/sim/state';
import { stepWorld } from '../../src/sim/step';
import { spawnFixture } from '../../src/sim/systems/fixtures';
import { buyPrice, sellPrice } from '../../src/sim/systems/npcs';
import { plainFor, T0 } from '../support/saves';

/**
 * Endurance run for automation (POW-M7-20, the M7-08 scope it left open): three workers, a hand, a
 * companion and a golem, over 3 real days. Each day has an hour of play with the Routines running
 * online, then the game is closed overnight and the gap is settled the way the game does it at
 * boot. Every save along the way goes through the whole validator, not only the Routine rules, and
 * must raise nothing.
 *
 * The character starts with history on record: hours of play earlier, made through the same
 * ledger calls the sim makes (each gather is an item, its XP and a manual rate record). That
 * history is what lets a save reach three workers; the run under test is what comes after it.
 */

const TPS = 30;
const HOUR_MS = 3_600_000;
const HOUR_TICKS = A.hourTicks;
const ORE = 'gather:node.copper_vein';
const WOOD = 'gather:node.oak_tree';
/** Hours of play on record before the run, spread over this many real days. */
const PRIOR_HOURS = 60;
const PRIOR_DAYS = 14;

interface Clock {
  /** Wall clock now, in ms. */
  wall: number;
}

/** One manual gather, the way the sim records it: the item, the XP, the rate and proof. */
function gatherByHand(s: SimState, me: number, key: string, item: string, skill: string): void {
  give(s, me, item, 1, 'gather');
  addXp(s, me, skill, 12);
  recordManual(s, me, key, { units: 1 });
}

/** Sells what the bag holds of an item at the shop price. */
function sell(s: SimState, me: number, item: string): void {
  const inv = getComp(s.entities, me, 'inventory')!;
  let n = 0;
  for (const st of inv.slots) if (st?.item === item) n += st.qty;
  if (n === 0) return;
  removeItem(inv, item, n);
  soldItems(s, item, n);
  earnCoin(s, me, sellPrice(item) * n, 'sale');
  noteSale(s, me, 'dawnmeadow', sellPrice(item) * n);
}

/**
 * Stocks a claim's crate the way a player does: walks into the claim and moves each stack of the
 * item from the bag with the crate command (POW-M7-20), then walks back.
 */
function stock(s: SimState, me: number, claim: string, item: string): void {
  const p = getComp(s.entities, me, 'pos')!;
  const back = { x: p.x, y: p.y };
  const c = CLAIMS[claim]!;
  const f = feetAt(c.x0 + 1, c.y0 + 1);
  p.x = f.x;
  p.y = f.y;
  const inv = getComp(s.entities, me, 'inventory')!;
  for (let slot = 0; slot < inv.slots.length; slot++)
    if (inv.slots[slot]?.item === item)
      stepWorld(s, me, {
        commands: [{ type: 'work', op: 'crate', place: `claim:${claim}`, dir: 'in', slot }],
        worldTick: s.tick + 1,
      });
  expect(held(storeOf(s, me, `claim:${claim}`)!, item)).toBeGreaterThan(0);
  p.x = back.x;
  p.y = back.y;
}

/** The history: play on record, skills, coin, the Hedge Warden, a storehouse at tier 2, Renown 30. */
function history(): { s: SimState; me: number; clock: Clock } {
  const s = createDemoState(909, 0, 'slice');
  s.world = { solidAt: () => 0 };
  const f = feetAt(30, 30);
  const me = createAvatar(s, f.x, f.y, 'Bot_1');
  // Gathering by hand across many sessions: each window of play fills one rate window.
  const per = Math.floor((PRIOR_HOURS * HOUR_TICKS) / 3600);
  for (let i = 0; i < 3600; i++) {
    s.tick = i * per;
    s.worldTick = s.tick;
    const ore = i % 2 === 0;
    gatherByHand(
      s,
      me,
      ore ? ORE : WOOD,
      ore ? 'item.copper_ore' : 'item.oak_log',
      ore ? 'skill.mining' : 'skill.logging',
    );
    if (i % 40 === 39) {
      sell(s, me, 'item.copper_ore');
      sell(s, me, 'item.oak_log');
    }
  }
  for (let i = 0; i < 400; i++) addXp(s, me, 'skill.tinkering', 20);
  // The rank 15 Trials, passed: the XP banked behind them is released.
  for (const skill of ['mining', 'logging', 'tinkering']) {
    expect(offerTrial(s, me, `trial.${skill}.15`), skill).toBe(true);
    expect(passTrial(s, me, `trial.${skill}.15`), skill).toBe(true);
    expect(pointsOf(s, me, `skill.${skill}`), skill).toBeGreaterThanOrEqual(15);
  }
  s.tick = PRIOR_HOURS * HOUR_TICKS;
  s.worldTick = s.tick;
  // The Hedge Warden, settled.
  recordKill(s, 'creature.old_bramblehide');
  getComp(s.entities, me, 'journal')!.flags.push(HOMESTEAD.bossFlag);
  addRenown(s, me, 'dawnmeadow', W.slots.renown - renownIn(s, me, 'dawnmeadow'));
  // Made by hand: planks, ingots, quartz, the golem's parts, the tools and the feed.
  const made: [string, number, 'craft' | 'gather' | 'shop'][] = [
    ['item.oak_plank', 24, 'craft'],
    ['item.iron_ingot', 4, 'craft'],
    ['item.golem_frame', 1, 'craft'],
    ['item.golem_limbs', 1, 'craft'],
    ['item.golem_core', 1, 'craft'],
    ['item.pick_copper', 1, 'craft'],
    ['item.axe_copper', 1, 'craft'],
    ['item.coal', 30, 'gather'],
    [TAMEABLES['creature.burrow_mole']!.food, 6, 'shop'],
  ];
  for (const [item, qty, src] of made) {
    expect(ITEMS[item], item).toBeDefined();
    if (src === 'craft') {
      const rec = RECIPES[`recipe.${item.slice(5)}`]!;
      const n = Math.ceil(qty / rec.qty);
      for (let i = 0; i < n; i++) recordCraft(s, rec.id);
      give(s, me, item, n * rec.qty, 'craft');
    } else if (src === 'shop') {
      spendCoin(s, me, buyPrice(item) * qty, 'purchase');
      give(s, me, item, qty, 'shop');
    } else give(s, me, item, qty, src);
  }
  // A tamed mole.
  s.taming.owned.push({
    id: s.taming.next++,
    kind: 'creature.burrow_mole',
    name: 'Moss',
    goodDays: 3,
    role: 'gather',
    countedDay: -1,
  });
  // The storehouse, built and raised to tier 2.
  expect(grantDeed(s, me)).toBe(true);
  const site = HOMESTEAD.site;
  expect(build(s, me, 'store', site.x + 4, site.y + 4)).toBe(true);
  expect(upgrade(s, me, s.homestead.built.find((b) => b.kind === 'store')!.id)).toBe(true);
  const clock = { wall: T0 + PRIOR_DAYS * 24 * HOUR_MS };
  return { s, me, clock };
}

/** Steps the world for `ticks`, with the Routines running online. */
function play(s: SimState, me: number, ticks: number): void {
  for (let i = 0; i < ticks; i++) stepWorld(s, me, { commands: [], worldTick: s.tick + 1 });
}

const flagged = (s: SimState, clock: Clock): string[] =>
  validateSave(
    plainFor(s, { playSeconds: s.tick / TPS, startedAt: T0, createdAt: clock.wall }),
  ).reasons.map((r) => `${r.code}: ${r.detail}`);

describe('automation endurance: three workers over 3 days raise no flag', () => {
  it('a hand, a companion and a golem at two claims, three days of play and nights away', () => {
    const { s, me, clock } = history();
    expect(flagged(s, clock)).toEqual([]);

    // Claims at the quarry and the grove, stocked with a pick, an axe, feed and coal.
    expect(buyClaim(s, me, 'quarry')).toBe(true);
    expect(buyClaim(s, me, 'grove')).toBe(true);
    stock(s, me, 'quarry', 'item.pick_copper');
    stock(s, me, 'quarry', 'item.coal');
    stock(s, me, 'quarry', TAMEABLES['creature.burrow_mole']!.food);
    stock(s, me, 'grove', 'item.axe_copper');

    // The workers: a hand paid a week ahead, the mole, and a golem joined at the tinker bench.
    const hand = hireHand(s, me)!;
    expect(hand).not.toBeNull();
    expect(payHand(s, me, hand.id, W.wage.daysAhead)).toBe(true);
    const mole = enlistCompanion(s, s.taming.owned[0]!.id)!;
    expect(mole).not.toBeNull();
    stepWorld(s, me, { commands: [{ type: 'scheme', scheme: 'classic' }], worldTick: s.tick + 1 });
    spawnFixture(s, 'fixture.tinker_bench', 30, 31);
    stepWorld(s, me, { commands: [{ type: 'move', dir: 4 }], worldTick: s.tick + 1 });
    stepWorld(s, me, { commands: [{ type: 'move', dir: null }], worldTick: s.tick + 1 });
    play(s, me, 6);
    stepWorld(s, me, { commands: [{ type: 'work', op: 'golem' }], worldTick: s.tick + 1 });
    const golem = s.automation.workers.find((w) => w.kind === 'golem')!;
    expect(golem).toBeDefined();
    expect(s.automation.workers.filter((w) => w.role !== 'clerk')).toHaveLength(3);

    expect(startRoutine(s, me, hand.id, WOOD, 'claim:grove')).toBeTruthy();
    expect(startRoutine(s, me, mole.id, ORE, 'claim:quarry')).toBeTruthy();
    expect(startRoutine(s, me, golem.id, ORE, 'claim:quarry')).toBeTruthy();
    s.automation.settledAt = clock.wall;

    for (let day = 0; day < 3; day++) {
      // An hour of play with the Routines running online, a save every quarter hour.
      for (let q = 0; q < 4; q++) {
        play(s, me, HOUR_TICKS / 4);
        clock.wall += HOUR_MS / 4;
        expect(flagged(s, clock), `day ${day} play ${q}`).toEqual([]);
      }
      // Collect the crates into the storehouse, then pay the hand: what a player does before closing.
      collectAll(s, me);
      payHand(s, me, hand.id, 1);
      // A night away: the gap settles at boot, up to the cap.
      const from = clock.wall;
      clock.wall += 16 * HOUR_MS;
      const granted = Math.min(16 * HOUR_MS, (capTicks(s) / TPS) * 1000);
      const away = settle(s, from, from + granted);
      expect(away.workers).toHaveLength(3);
      // Every worker kept working through the night: the crate kept its tools, fuel and feed.
      for (const w of away.workers) {
        expect(w.stop, `${w.name} night ${day}`).toBe('running');
        expect(w.units, `${w.name} night ${day}`).toBeGreaterThan(0);
      }
      expect(flagged(s, clock), `day ${day} after the night`).toEqual([]);
    }

    // The run did real work: every worker made goods.
    const made = s.ledger.itemsMade.routine ?? {};
    expect(made['item.copper_ore'] ?? 0).toBeGreaterThan(0);
    expect(made['item.oak_log'] ?? 0).toBeGreaterThan(0);
    expect(s.automation.active).toBeGreaterThan(3 * 3 * HOUR_TICKS);
  }, 240_000);
});
