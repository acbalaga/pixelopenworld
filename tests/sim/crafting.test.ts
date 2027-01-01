import { describe, expect, it } from 'vitest';
import { CRAFTING as C } from '../../src/content/balance/crafting';
import { ITEMS } from '../../src/content/items';
import { RECIPES, expand } from '../../src/content/items/recipes';
import { createAvatar, feetAt } from '../../src/sim/avatar';
import {
  craftMeter,
  craftOdds,
  craftable,
  qualityOdds,
  rollQuality,
  unitsOf,
  type ActingSource,
} from '../../src/sim/crafting';
import { give, learnRecipe, spawnCampPot } from '../../src/sim/items';
import type { Command } from '../../src/sim/kernel/commands';
import { validateCommand } from '../../src/sim/kernel/commands';
import type { SimEvent } from '../../src/sim/kernel/events';
import { createStream } from '../../src/sim/kernel/rng';
import { offerTrial, trialPassed } from '../../src/sim/skills';
import { createDemoState, type SimState } from '../../src/sim/state';
import { stepWorld } from '../../src/sim/step';
import { spawnFixture } from '../../src/sim/systems/fixtures';
import { onTalk } from '../../src/sim/systems/requests';
import { playCraft } from '../support/craftHand';

const OPEN = { solidAt: (): number => 0 };

interface Rig {
  s: SimState;
  me: number;
  events: SimEvent[];
  tick: (...cmds: Command[]) => void;
  run: (n: number) => void;
}

/** An avatar at tile (20, 20) with the station of `kind` one tile south, facing it. */
function rig(kind: 'anvil' | 'bench' | 'pot', seed = 7): Rig {
  const s = createDemoState(seed, 0, 'slice');
  s.world = OPEN;
  const f = feetAt(20, 20);
  const me = createAvatar(s, f.x, f.y);
  const r: Rig = {
    s,
    me,
    events: [],
    tick: (...cmds) => {
      stepWorld(s, me, { commands: cmds });
      r.events.push(...s.events.list);
    },
    run: (n) => {
      for (let i = 0; i < n; i++) r.tick();
    },
  };
  r.tick({ type: 'scheme', scheme: 'classic' });
  if (kind === 'pot') {
    const p = s.entities.comps.pos[me]!;
    spawnCampPot(s, Math.round(p.x / 256), Math.round(p.y / 256) + 10);
  } else spawnFixture(s, kind === 'anvil' ? 'fixture.anvil' : 'fixture.workbench', 20, 21);
  // Face south, towards the station.
  r.tick({ type: 'move', dir: 4 });
  r.tick({ type: 'move', dir: null });
  r.run(6);
  r.events.length = 0;
  return r;
}

const ofType = <T extends SimEvent['type']>(evs: SimEvent[], t: T) =>
  evs.filter((e): e is Extract<SimEvent, { type: T }> => e.type === t);
const bag = (r: Rig) => r.s.entities.comps.inventory[r.me]!;
const count = (r: Rig, item: string): number =>
  bag(r)
    .slots.filter((x) => x?.item === item)
    .reduce((n, x) => n + x!.qty, 0);
const stash = (r: Rig, item: string, qty = 1, q = 0): void =>
  give(r.s, r.me, item, qty, 'start', q ? { q: q as 1 | 2 | 3 } : {});

/** Stocks the bag for `n` of a recipe and crafts them with a flawless hand, or none at all. */
function craft(r: Rig, id: string, hand: 'flawless' | 'none' = 'flawless', n = 1) {
  const rec = RECIPES[id]!;
  const units = unitsOf(rec);
  learnRecipe(r.s, r.me, id);
  for (const u of new Set(units)) {
    const need = units.filter((x) => x === u).length * n;
    const have = count(r, u);
    if (have < need) stash(r, u, need - have);
  }
  r.events.length = 0;
  r.tick({ type: 'craft', items: units, ...(n > 1 ? { n } : {}) });
  expect(ofType(r.events, 'craftStarted')).toHaveLength(1);
  playCraft(r.s, r.me, r.tick, hand === 'none');
  return ofType(r.events, 'crafted').at(-1)!;
}

describe('the manual step is graded by the sim from its own record of the taps', () => {
  it('the sim records the tick of each tap itself, judges each blow and ends the step', () => {
    const r = rig('anvil');
    const e = craft(r, 'recipe.copper_ingot');
    expect(ofType(r.events, 'craftTap')).toHaveLength(3);
    expect(ofType(r.events, 'craftMark').map((m) => m.how)).toEqual([2, 2, 2]);
    expect(e).toMatchObject({ item: 'item.copper_ingot', grade: C.step.grade });
    // A tap with nothing under way does nothing.
    r.tick({ type: 'craftStep' });
    expect(ofType(r.events, 'craftTap')).toHaveLength(3);
    expect(r.s.entities.comps.craft[r.me]).toBeNull();
  });
  it('with no taps the step runs out by itself, with no grade', () => {
    const r = rig('anvil');
    const start = r.s.tick + 1;
    expect(craft(r, 'recipe.copper_ingot', 'none').grade).toBe(0);
    expect(r.s.tick - start).toBeLessThanOrEqual(C.step.idle + 2);
  });
  it('the context key is the tap during a craft, and a key and a button for one press are one tap', () => {
    const r = rig('anvil');
    for (const u of unitsOf(RECIPES['recipe.copper_ingot']!)) stash(r, u);
    r.tick({ type: 'craft', items: unitsOf(RECIPES['recipe.copper_ingot']!) });
    r.tick({ type: 'interact' }, { type: 'craftStep' });
    r.tick({ type: 'craftStep' });
    expect(ofType(r.events, 'craftTap')).toHaveLength(1);
  });
  it('a step only takes the input it is played with', () => {
    const r = rig('anvil');
    for (const u of unitsOf(RECIPES['recipe.copper_ingot']!)) stash(r, u);
    r.tick({ type: 'craft', items: unitsOf(RECIPES['recipe.copper_ingot']!) });
    r.tick({ type: 'craftHold', on: true }, { type: 'craftPoint', x: 5, y: 5 });
    const c = r.s.entities.comps.craft[r.me]!;
    expect([c.taps, c.samples, c.holdFrom]).toEqual([[], undefined, undefined]);
    const b = rig('bench');
    stash(b, 'item.oak_log', 2);
    b.tick({ type: 'craft', items: ['item.oak_log', 'item.oak_log'] });
    // The context key is held for the saw. Its press is not a tap of its own.
    b.tick({ type: 'interact' }, { type: 'craftHold', on: true }, { type: 'craftHold', on: true });
    b.tick({ type: 'craftHold', on: false });
    expect(b.s.entities.comps.craft[b.me]!.taps).toEqual([1, 2]);
  });
  it('the commands validate', () => {
    const one = { type: 'craft', items: ['item.copper_ore', 'item.coal'] };
    expect(validateCommand(one).ok).toBe(true);
    expect(validateCommand({ ...one, n: C.batch.max })).toMatchObject({
      ok: true,
      command: { n: C.batch.max },
    });
    for (const n of [0, -1, 1.5, C.batch.max + 1, '3', NaN])
      expect(validateCommand({ ...one, n }).ok, String(n)).toBe(false);
    expect(validateCommand({ type: 'craft', items: [] }).ok).toBe(false);
    // Four, and the piece at the rune stone (POW-M9-23). Any other station refuses a fifth.
    const units = (n: number): string[] => Array.from({ length: n }, () => 'item.copper_ore');
    expect(validateCommand({ type: 'craft', items: units(5) }).ok).toBe(true);
    expect(validateCommand({ type: 'craft', items: units(6) }).ok).toBe(false);
    const r = rig('anvil');
    give(r.s, r.me, 'item.copper_ore', 5, 'seed');
    r.tick({ type: 'craft', items: units(5) });
    expect(ofType(r.events, 'craftStarted')).toHaveLength(0);
    expect(validateCommand({ type: 'craftStep' }).ok).toBe(true);
    expect(validateCommand({ type: 'repair', slot: 2 }).ok).toBe(true);
    expect(validateCommand({ type: 'repair', slot: -1 }).ok).toBe(false);
  });
});

describe('making many at once (POW-M9-12)', () => {
  const INGOT = 'recipe.copper_ingot';
  it('plays the step once and makes them all, each from its own ingredients', () => {
    const r = rig('anvil');
    const e = craft(r, INGOT, 'flawless', 6);
    expect(ofType(r.events, 'craftTap')).toHaveLength(3);
    const made = ofType(r.events, 'crafted');
    expect(made).toHaveLength(6);
    expect(made.map((x) => x.run!.more)).toEqual([true, true, true, true, true, false]);
    expect(e.run).toMatchObject({ of: 6, grade: C.step.grade, more: false });
    expect(e.run!.made.reduce((a, b) => a + b, 0)).toBe(6);
    expect(count(r, 'item.copper_ingot')).toBe(6);
    expect(count(r, 'item.copper_ore')).toBe(0);
    expect(count(r, 'item.coal')).toBe(0);
    expect(r.s.ledger.crafts[INGOT]).toBe(6);
    expect(r.s.ledger.itemsMade.craft?.['item.copper_ingot']).toBe(6);
    expect(r.s.craftRun).toBeUndefined();
  });
  it('saves taps and not time: a run is no faster than the same pieces made one by one', () => {
    const ticks = (n: number, times: number): number => {
      const r = rig('anvil');
      const from = r.s.tick;
      for (let i = 0; i < times; i++) craft(r, INGOT, 'flawless', n);
      return r.s.tick - from;
    };
    expect(ticks(10, 1)).toBeGreaterThanOrEqual(ticks(1, 10));
  });
  it('only the first piece can be a Masterwork, and a poor hand is poor for the whole run', () => {
    const best = {
      skillPts: 100,
      tier: 1,
      matSum: 9,
      matN: 3,
      grade: 30,
      source: 'manual',
    } as const;
    expect(qualityOdds(best)[3]).toBeGreaterThan(0.5);
    const after = qualityOdds({ ...best, following: true });
    expect(after[3]).toBe(0);
    expect(after[2]).toBe(1);
    const mean = (hand: 'flawless' | 'none'): number => {
      let sum = 0;
      for (let seed = 1; seed < 9; seed++) {
        const m = craft(rig('anvil', seed), INGOT, hand, 12).run!.made;
        expect(m[3]).toBeLessThanOrEqual(1);
        sum += m.reduce((a, x, q) => a + x * q, 0);
      }
      return sum;
    };
    expect(mean('flawless')).toBeGreaterThan(mean('none'));
  });
  it('walking off ends it after the piece in hand, and the rest stays in the bag', () => {
    const r = rig('anvil');
    stash(r, 'item.copper_ore', 20);
    stash(r, 'item.coal', 10);
    r.tick({ type: 'craft', items: ['item.copper_ore', 'item.copper_ore', 'item.coal'], n: 10 });
    while (ofType(r.events, 'crafted').length < 3) r.run(1);
    r.tick({ type: 'move', dir: 0 });
    r.run(400);
    const made = ofType(r.events, 'crafted');
    expect(made).toHaveLength(4);
    expect(made.at(-1)!.run).toMatchObject({ of: 10, more: false });
    expect(count(r, 'item.copper_ore')).toBe(12);
    expect(count(r, 'item.coal')).toBe(6);
  });
  it('asked for more than the bag holds, it makes what there is', () => {
    const r = rig('anvil');
    stash(r, 'item.copper_ore', 5);
    stash(r, 'item.coal', 9);
    r.tick({ type: 'craft', items: ['item.copper_ore', 'item.copper_ore', 'item.coal'], n: 8 });
    playCraft(r.s, r.me, r.tick);
    expect(ofType(r.events, 'crafted')).toHaveLength(2);
    expect(count(r, 'item.copper_ore')).toBe(1);
    expect(count(r, 'item.coal')).toBe(7);
  });
  it('a load in the middle keeps the piece in hand and the rest of the bag', () => {
    const r = rig('anvil');
    stash(r, 'item.copper_ore', 8);
    stash(r, 'item.coal', 4);
    r.tick({ type: 'craft', items: ['item.copper_ore', 'item.copper_ore', 'item.coal'], n: 4 });
    while (ofType(r.events, 'crafted').length < 2) r.run(1);
    // What a load does: the run is not in the save, the craft in hand is.
    r.s.craftRun = undefined;
    r.run(300);
    expect(count(r, 'item.copper_ingot')).toBe(3);
    expect(count(r, 'item.copper_ore')).toBe(2);
    expect(r.s.entities.comps.craft[r.me]).toBeNull();
  });
  it('things with no quality have no step: they are only worked', () => {
    const r = rig('bench');
    const id = 'recipe.arrow_t0';
    expect(ITEMS[RECIPES[id]!.result]!.quality).toBeFalsy();
    for (const u of unitsOf(RECIPES[id]!)) stash(r, u);
    r.tick({ type: 'craft', items: unitsOf(RECIPES[id]!) });
    expect(craftMeter(r.s, r.me)).toMatchObject({ work: { n: 1, of: 1 } });
    r.tick({ type: 'craftHold', on: true });
    playCraft(r.s, r.me, r.tick);
    const e = ofType(r.events, 'crafted')[0]!;
    expect(e.grade).toBeUndefined();
    expect(ofType(r.events, 'craftMark')).toHaveLength(0);
  });
  it('the panel counts what can be made and gives the odds the roll has', () => {
    const r = rig('anvil');
    const units = unitsOf(RECIPES[INGOT]!);
    expect(craftable(bag(r), units)).toBe(0);
    stash(r, 'item.copper_ore', 9, 2);
    stash(r, 'item.coal', 60);
    expect(craftable(bag(r), units)).toBe(4);
    const odds = craftOdds(r.s, r.me, RECIPES[INGOT]!, units, 30);
    expect(odds.reduce((a, b) => a + b, 0)).toBeCloseTo(1, 10);
    const bare = rig('anvil');
    stash(bare, 'item.copper_ore', 9);
    stash(bare, 'item.coal', 9);
    const plain = craftOdds(bare.s, bare.me, RECIPES[INGOT]!, units, 30);
    expect(odds[0]!).toBeLessThan(plain[0]!);
    // The same rule the roll uses, over many rolls.
    const rng = createStream(3, 'craft');
    const o = { skillPts: 12, tier: 2, matSum: 4, matN: 3, grade: 20, source: 'manual' as const };
    const n = [0, 0, 0, 0];
    for (let i = 0; i < 20_000; i++) n[rollQuality(rng, o)]!++;
    qualityOdds(o).forEach((p, q) => expect(n[q]! / 20_000).toBeCloseTo(p, 1));
  });
});

describe('quality roll', () => {
  const N = 10_000;
  const shares = (o: {
    skill: number;
    tier: number;
    matAvg: number;
    grade: number;
    source?: ActingSource;
  }): number[] => {
    const rng = createStream(12345, 'craft');
    const n = [0, 0, 0, 0];
    for (let i = 0; i < N; i++)
      n[
        rollQuality(rng, {
          skillPts: o.skill,
          tier: o.tier,
          matSum: o.matAvg * 4,
          matN: 4,
          grade: o.grade,
          source: o.source ?? 'manual',
        })
      ]!++;
    return n.map((x) => x / N);
  };
  const fine = (s: number[]): number => s[1]! + s[2]! + s[3]!;

  it('10,000 rolls at three skill levels and three material qualities: every input moves it the right way', () => {
    const bySkill = [0, 15, 30].map((skill) => shares({ skill, tier: 2, matAvg: 1, grade: 15 }));
    const byMat = [0, 1, 2].map((matAvg) => shares({ skill: 15, tier: 2, matAvg, grade: 15 }));
    const byGrade = [0, 15, 30].map((grade) => shares({ skill: 15, tier: 2, matAvg: 1, grade }));
    for (const set of [bySkill, byMat, byGrade]) {
      expect(fine(set[1]!)).toBeGreaterThan(fine(set[0]!));
      expect(fine(set[2]!)).toBeGreaterThan(fine(set[1]!));
      // Common falls as each input rises.
      expect(set[1]![0]!).toBeLessThan(set[0]![0]!);
      expect(set[2]![0]!).toBeLessThan(set[1]![0]!);
    }
    // Masterwork only shows at the top.
    expect(bySkill[0]![3]!).toBeLessThan(bySkill[2]![3]!);
  });

  it('skill above par stops counting at 15 points, and below at minus 15', () => {
    const a = shares({ skill: 30, tier: 2, matAvg: 1, grade: 15 });
    const b = shares({ skill: 80, tier: 2, matAvg: 1, grade: 15 });
    expect(b).toEqual(a);
    const c = shares({ skill: 0, tier: 5, matAvg: 1, grade: 15 });
    const d = shares({ skill: 0, tier: 8, matAvg: 1, grade: 15 });
    expect(d).toEqual(c);
  });

  it('a routine source never rolls Masterwork across 10,000 rolls, a manual one does', () => {
    const top = { skill: 100, tier: 2, matAvg: 3, grade: 30 };
    const manual = shares({ ...top, source: 'manual' });
    const routine = shares({ ...top, source: 'routine' });
    expect(manual[3]).toBeGreaterThan(0.3);
    expect(routine[3]).toBe(0);
    // What would have been Masterwork stops at Superior.
    expect(routine[2]).toBeCloseTo(manual[2]! + manual[3]!, 10);
  });

  it('ingredients with no quality do not count against the average', () => {
    const rng1 = createStream(5, 'craft');
    const rng2 = createStream(5, 'craft');
    const a = rollQuality(rng1, {
      skillPts: 15,
      tier: 2,
      matSum: 0,
      matN: 0,
      grade: 15,
      source: 'manual',
    });
    const b = rollQuality(rng2, {
      skillPts: 15,
      tier: 2,
      matSum: 0,
      matN: 0,
      grade: 15,
      source: 'manual',
    });
    expect(a).toBe(b);
  });
});

describe('trying a mix', () => {
  it('a recipe not learned is refused with nothing spent, and made once it is learned (POW-M9-23)', () => {
    const r = rig('anvil');
    const id = 'recipe.sword_steel';
    const units = unitsOf(RECIPES[id]!);
    for (const u of units) stash(r, u);
    r.tick({ type: 'craft', items: units });
    expect(ofType(r.events, 'denied')).toEqual([{ type: 'denied', id: r.me, reason: 'unlearned' }]);
    expect(r.s.entities.comps.craft[r.me]).toBeNull();
    for (const u of new Set(units)) expect(count(r, u)).toBe(units.filter((x) => x === u).length);
    learnRecipe(r.s, r.me, id);
    r.tick({ type: 'craft', items: units });
    while (r.s.entities.comps.craft[r.me]) r.tick();
    expect(count(r, 'item.sword_steel')).toBe(1);
  });
  it("no match gives the craft's fail item and takes the ingredients: slag, wood scraps, burnt mess", () => {
    for (const [kind, fail] of [
      ['anvil', 'item.slag'],
      ['bench', 'item.wood_scraps'],
      ['pot', 'item.burnt_mess'],
    ] as const) {
      const r = rig(kind);
      stash(r, 'item.clay', 1);
      stash(r, 'item.coal', 1);
      r.tick({ type: 'craft', items: ['item.clay', 'item.coal'] });
      expect(ofType(r.events, 'craftFailed'), kind).toHaveLength(1);
      expect(count(r, fail), kind).toBe(1);
      expect(count(r, 'item.clay'), kind).toBe(0);
      expect(r.s.entities.comps.craft[r.me]).toBeNull();
    }
  });
  it('a recipe of another craft is a failure here: a sword at the pot', () => {
    const r = rig('pot');
    const units = unitsOf(RECIPES['recipe.sword_iron']!);
    for (const u of units) stash(r, u);
    r.tick({ type: 'craft', items: units });
    expect(count(r, 'item.sword_iron')).toBe(0);
    expect(count(r, 'item.burnt_mess')).toBe(1);
  });
  it('needs a station in front and the ingredients, and takes nothing otherwise', () => {
    const r = rig('anvil');
    stash(r, 'item.copper_ore', 1);
    r.tick({ type: 'craft', items: ['item.copper_ore', 'item.copper_ore', 'item.coal'] });
    expect(count(r, 'item.copper_ore')).toBe(1);
    expect(r.s.entities.comps.craft[r.me]).toBeNull();
    // Five units is too many.
    r.tick({ type: 'craft', items: Array(5).fill('item.copper_ore') });
    expect(count(r, 'item.copper_ore')).toBe(1);
  });
  it('the start recipes are known from the first day, and the others are not', () => {
    const r = rig('anvil');
    const start = Object.values(RECIPES).filter((x) => x.learn === 'start');
    // The eight furniture recipes are bought, not taught up front (G6a playtest).
    // POW-M6-32 added the three arrow batches, known from the first day (24 before).
    // POW-M8-05B added pitch, tarred plank, rope and sail canvas; POW-M8-09A the nine tier 3 and 4
    // refining recipes (ingots, planks, leathers, heat cloth, rivets, fittings), like the tier 1 and 2 ones.
    // POW-M9-10A added eleven: nine of tier 5 and 6 refining, and two arrow batches.
    // POW-M9-18 added three: the first wand, staff and spell rod.
    // POW-M9-10B added ten: eight of tier 7 and 8 refining, and two arrow batches.
    // POW-M9-22 added five: the first off-hand piece of each kind.
    expect(start).toHaveLength(71);
    for (const x of start) expect(bag(r).recipes).toContain(x.id);
    expect(bag(r).recipes).not.toContain('recipe.sword_iron');
    expect(learnRecipe(r.s, r.me, 'recipe.sword_iron')).toBe(true);
    expect(learnRecipe(r.s, r.me, 'recipe.sword_iron')).toBe(false);
  });
  // M3-12 added the gear and cloth recipes nothing made before: 7 smithing, 2 woodworking.
  it('there are 140 recipes: 23 smithing, 23 woodworking, 100 cooking', () => {
    const by = (c: string): number => Object.values(RECIPES).filter((x) => x.craft === c).length;
    // M6-02 added the hoe to Woodworking, M6-07 six furniture pieces; M6-04 brought Cooking to 100, M6-32 added three arrow batches.
    // POW-M8-03B added the moss cake. POW-M8-05B added pitch, tarred plank (woodworking), rope and sail canvas (tailoring).
    // POW-M8-09A added the tier 3 and 4 refining, gear and 22 dishes.
    expect([by('smithing'), by('woodworking'), by('cooking')]).toEqual([131, 124, 200]); // POW-M12-20 moved the two metal bands to the tinker bench. // POW-M9-10 part C added 29 dishes. // POW-M9-22 added eight side blades. // POW-M9-08 added the Crown's twelve dishes. // POW-M9-18 added wands, staves and spell rods. // POW-M9-10B added tiers 7 and 8. // POW-M9-05 part B added the pine carving. POW-M9-04 added the sled and Frostspine's twelve dishes. // POW-M9-02 added Sunken Mire's twelve dishes. // POW-M9-10A added tiers 5 and 6. POW-M8-10 added the Cold Forge's anvil bell.
    for (const x of Object.values(RECIPES))
      expect(expand(x.ingredients).length, x.id).toBeLessThanOrEqual(C.maxIngredients);
  });
});

describe('what a craft makes', () => {
  it("gear and tools carry the maker's mark, materials do not, and the ledger counts both", () => {
    const r = rig('anvil');
    craft(r, 'recipe.copper_ingot');
    for (const u of ['item.copper_ingot', 'item.copper_ingot', 'item.oak_plank'])
      if (count(r, u) < 2) stash(r, u, 2);
    craft(r, 'recipe.pick_copper');
    const pick = bag(r).slots.find((x) => x?.item === 'item.pick_copper')!;
    expect(pick.mark).toBe(1);
    expect(pick.dur).toBe(ITEMS['item.pick_copper']!.durability);
    const ingot = bag(r).slots.find((x) => x?.item === 'item.copper_ingot');
    expect(ingot?.mark).toBeUndefined();
    expect(r.s.ledger.marked['item.pick_copper']).toBe(1);
    expect(r.s.ledger.marked['item.copper_ingot']).toBeUndefined();
    expect(r.s.ledger.crafts['recipe.pick_copper']).toBe(1);
    expect(r.s.ledger.itemsMade.craft?.['item.pick_copper']).toBe(1);
  });
  it('a recipe with a quantity makes that many: two planks from two logs', () => {
    const r = rig('bench');
    const e = craft(r, 'recipe.oak_plank');
    expect(e.qty).toBe(2);
    expect(count(r, 'item.oak_plank')).toBe(2);
    expect(r.s.ledger.itemsMade.craft?.['item.oak_plank']).toBe(2);
  });
  it('a craft with Fine materials rolls higher than Common ones over many crafts', () => {
    const avg = (q: number): number => {
      const r = rig('pot', 3);
      learnRecipe(r.s, r.me, 'recipe.herb_tea');
      let sum = 0;
      for (let i = 0; i < 80; i++) {
        stash(r, 'item.sunwort', 1, q);
        stash(r, 'item.dewmint', 1, q);
        sum += craft(r, 'recipe.herb_tea').quality;
      }
      return sum / 80;
    };
    expect(avg(2)).toBeGreaterThan(avg(0));
  });
  it('a top craft makes a Masterwork, tallied in the ledger, and a Masterwork the ledger does not know is flagged', () => {
    const r = rig('anvil', 9);
    r.s.entities.comps.skills[r.me]!.points['skill.smithing'] = 100;
    let got = false;
    for (let i = 0; i < 40 && !got; i++) {
      const e = craft(r, 'recipe.copper_ingot');
      got = e.quality === 3;
    }
    expect(got).toBe(true);
    const held = bag(r).slots.find((x) => x?.item === 'item.copper_ingot' && x.q === 3)!;
    expect(held).toBeDefined();
    expect(r.s.ledger.masterworks['item.copper_ingot']).toBeGreaterThanOrEqual(held.qty);
  });
});

describe('repair at the anvil', () => {
  it('costs one material of the tier, restores a share of the durability, and pays Smithing', () => {
    const r = rig('anvil');
    stash(r, 'item.pick_copper');
    const slot = bag(r).slots.findIndex((x) => x?.item === 'item.pick_copper');
    const max = ITEMS['item.pick_copper']!.durability!;
    bag(r).slots[slot]!.dur = 10;
    stash(r, 'item.copper_ingot');
    const xp0 = r.s.entities.comps.skills[r.me]!.xp['skill.smithing'] ?? 0;
    r.tick({ type: 'repair', slot });
    expect(bag(r).slots[slot]!.dur).toBe(Math.min(max, 10 + Math.ceil((max * C.repairPct) / 100)));
    expect(count(r, 'item.copper_ingot')).toBe(0);
    expect(ofType(r.events, 'repaired')).toHaveLength(1);
    const sk = r.s.entities.comps.skills[r.me]!;
    expect((sk.xp['skill.smithing'] ?? 0) + (sk.points['skill.smithing'] ?? 0)).toBeGreaterThan(
      xp0,
    );
  });
  it('refuses with no material, at full durability, or away from an anvil', () => {
    const r = rig('anvil');
    stash(r, 'item.pick_copper');
    const slot = bag(r).slots.findIndex((x) => x?.item === 'item.pick_copper');
    r.tick({ type: 'repair', slot });
    expect(ofType(r.events, 'repaired')).toHaveLength(0);
    bag(r).slots[slot]!.dur = 5;
    r.tick({ type: 'repair', slot });
    expect(ofType(r.events, 'repaired')).toHaveLength(0);
    stash(r, 'item.copper_ingot');
    const pot = rig('pot');
    stash(pot, 'item.pick_copper');
    stash(pot, 'item.copper_ingot');
    const ps = bag(pot).slots.findIndex((x) => x?.item === 'item.pick_copper');
    bag(pot).slots[ps]!.dur = 5;
    pot.tick({ type: 'repair', slot: ps });
    expect(ofType(pot.events, 'repaired')).toHaveLength(0);
    r.tick({ type: 'repair', slot });
    expect(ofType(r.events, 'repaired')).toHaveLength(1);
    r.events.length = 0;
    bag(r).slots[slot]!.dur = ITEMS['item.pick_copper']!.durability!;
    stash(r, 'item.copper_ingot');
    r.tick({ type: 'repair', slot });
    expect(ofType(r.events, 'repaired')).toHaveLength(0);
  });
});

describe('the two Trials, in scripted runs through the crafting engine', () => {
  it('smithing: an iron sword at Fine or better, made at the anvil', () => {
    const r = rig('anvil', 21);
    expect(offerTrial(r.s, r.me, 'trial.smithing.15')).toBe(true);
    learnRecipe(r.s, r.me, 'recipe.sword_iron');
    r.s.entities.comps.skills[r.me]!.points['skill.smithing'] = 14;
    const done = (): boolean => trialPassed(r.s.entities.comps.skills[r.me]!, 'skill.smithing', 15);
    let tries = 0;
    while (!done() && tries < 60) {
      craft(r, 'recipe.sword_iron');
      tries++;
    }
    expect(done()).toBe(true);
  });
  it('cooking: a Hearty Stew at Fine or better, handed to Hesper', () => {
    const r = rig('pot', 22);
    expect(offerTrial(r.s, r.me, 'trial.cooking.15')).toBe(true);
    r.s.entities.comps.skills[r.me]!.points['skill.cooking'] = 14;
    let fine = false;
    for (let i = 0; i < 60 && !fine; i++) {
      const e = craft(r, 'recipe.hearty_stew');
      fine = e.quality >= 1;
    }
    expect(fine).toBe(true);
    onTalk(r.s, r.me, 'npc.cook');
    expect(trialPassed(r.s.entities.comps.skills[r.me]!, 'skill.cooking', 15)).toBe(true);
  });
});
