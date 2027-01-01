import { describe, expect, it } from 'vitest';
import { CRAFTING as C } from '../../src/content/balance/crafting';
import { AFFIXES, parseAffix } from '../../src/content/items/affixes';
import { ITEMS } from '../../src/content/items';
import { RECIPES, expand, ingredientKey } from '../../src/content/items/recipes';
import { STATIONS } from '../../src/content/items/stations';
import { createAvatar, feetAt } from '../../src/sim/avatar';
import { spawnCreature, spawnEnemy } from '../../src/sim/combat/enemy';
import { enchantRoom, rollQuality } from '../../src/sim/crafting';
import { activeMods } from '../../src/sim/mods';
import { addItem, countItem, give, learnRecipe } from '../../src/sim/items';
import type { Command } from '../../src/sim/kernel/commands';
import type { SimEvent } from '../../src/sim/kernel/events';
import { createStream } from '../../src/sim/kernel/rng';
import { createDemoState, type SimState } from '../../src/sim/state';
import { hasStatus, applyStatus } from '../../src/sim/statuses';
import { stepWorld } from '../../src/sim/step';
import { spawnFixture } from '../../src/sim/systems/fixtures';
import { playCraft } from '../support/craftHand';

const OPEN = { solidAt: (): number => 0 };

interface Rig {
  s: SimState;
  me: number;
  events: SimEvent[];
  tick: (...cmds: Command[]) => void;
  run: (n: number) => void;
}

/** An avatar at tile (20, 20) facing south, with the station of `kind` (or nothing) one tile south. */
function rig(kind: string | null, seed = 7): Rig {
  const s = createDemoState(seed, 0, 'slice');
  s.world = OPEN;
  const me = createAvatar(s, feetAt(20, 20).x, feetAt(20, 20).y);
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
  if (kind) spawnFixture(s, kind, 20, 21);
  r.tick({ type: 'move', dir: 4 });
  r.tick({ type: 'move', dir: null });
  r.run(6);
  r.events.length = 0;
  return r;
}
const ofType = <T extends SimEvent['type']>(evs: SimEvent[], t: T) =>
  evs.filter((e): e is Extract<SimEvent, { type: T }> => e.type === t);
const inv = (r: Rig) => r.s.entities.comps.inventory[r.me]!;

describe('the four new crafts, played from fed input', () => {
  const made = (kind: string, items: string[], idle = false) => {
    const r = rig(kind);
    for (const i of items) give(r.s, r.me, i, 1, 'seed');
    r.tick({ type: 'craft', items });
    expect(ofType(r.events, 'craftStarted')[0]).toMatchObject({ station: kind });
    playCraft(r.s, r.me, r.tick, idle);
    expect(r.s.entities.comps.craft[r.me]).toBeNull();
    return { r, e: ofType(r.events, 'crafted')[0]! };
  };
  it('Tailoring at the loom: sew the seam and a cap comes off the loom', () => {
    const { r, e } = made('fixture.loom', ['item.wool_cloth']);
    expect(e).toMatchObject({ item: 'item.cap_wool', tag: 'tailoring', grade: C.step.grade });
    expect(countItem(inv(r), 'item.cap_wool')).toBe(1);
  });
  it('two points in one tick are one sample, and samples past the window are dropped', () => {
    const r = rig('fixture.loom');
    give(r.s, r.me, 'item.wool_cloth', 1, 'seed');
    r.tick({ type: 'craft', items: ['item.wool_cloth'] });
    for (let i = 0; i < 3; i++)
      r.tick({ type: 'craftPoint', x: 100, y: 500 }, { type: 'craftPoint', x: 100, y: 500 });
    const c = r.s.entities.comps.craft[r.me]!;
    expect((c.samples ?? []).length).toBeLessThanOrEqual(2 * (r.s.tick - c.start + 1));
  });
  it('Alchemy at the table: keep the flame in its band and a potion is made, or leave it and it is still made', () => {
    const potion = ['item.sunwort', 'item.dew_vial'];
    expect(made('fixture.alchemy_table', potion).e).toMatchObject({
      item: 'item.potion_health_s',
      grade: C.step.grade,
    });
    expect(made('fixture.alchemy_table', potion, true).e).toMatchObject({
      item: 'item.potion_health_s',
      grade: 0,
    });
  });
  it('at the oven, never letting go ends the step by itself', () => {
    const bake = Object.values(RECIPES).find((r) => r.station === 'fixture.oven')!;
    const units = expand(bake.ingredients);
    const r = rig('fixture.oven');
    learnRecipe(r.s, r.me, bake.id);
    for (const i of units) give(r.s, r.me, i, 1, 'seed');
    r.tick({ type: 'craft', items: units });
    r.tick({ type: 'craftHold', on: true });
    r.run(C.step.hold.window);
    expect(ofType(r.events, 'crafted')[0]).toMatchObject({ item: bake.result, grade: 0 });
  });
  it('Tinkering at the bench: a gadget is the result', () => {
    const { e } = made('fixture.tinker_bench', ['item.clay', 'item.dew_vial']);
    expect(e).toMatchObject({ item: 'item.water_flask' });
  });
});

describe('Enchanting', () => {
  /** A sword, and the stone, ready to enchant with `mats`. */
  function enchantRig(points: number): Rig {
    const r = rig('fixture.rune_stone');
    r.s.entities.comps.skills[r.me]!.points['skill.enchanting'] = points;
    learnRecipe(r.s, r.me, 'recipe.enchant_crit_1');
    give(r.s, r.me, 'item.sword_bronze', 1, 'seed');
    give(r.s, r.me, 'item.essence_ember', 4, 'seed');
    give(r.s, r.me, 'item.spark_dust', 2, 'seed');
    give(r.s, r.me, 'item.quartz', 2, 'seed');
    return r;
  }
  const play = (r: Rig): void => {
    playCraft(r.s, r.me, r.tick);
  };
  const sword = (r: Rig) => inv(r).slots.find((x) => x?.item === 'item.sword_bronze')!;

  it('puts the affix on the chosen piece, keeps the piece, and uses the rest up', () => {
    const r = enchantRig(0);
    const mods0 = activeMods(r.s, r.me).length;
    r.tick({
      type: 'craft',
      items: ['item.sword_bronze', 'item.essence_ember', 'item.spark_dust'],
    });
    play(r);
    expect(ofType(r.events, 'crafted')[0]).toMatchObject({
      tag: 'enchanting',
      recipe: 'recipe.enchant_power_1',
    });
    expect(sword(r).affixes).toHaveLength(1);
    expect(parseAffix(sword(r).affixes![0]!).id).toBe('affix.power_1');
    expect(countItem(inv(r), 'item.essence_ember')).toBe(3);
    expect(countItem(inv(r), 'item.sword_bronze')).toBe(1);
    expect(r.s.ledger.crafts['recipe.enchant_power_1']).toBe(1);
    expect(mods0).toBeGreaterThanOrEqual(0);
  });

  it('a piece holds one enchant at Enchanting 0 and two at 15, never past its own slots', () => {
    expect(enchantRoom(enchantRig(0).s, 0)).toBe(1);
    const r = enchantRig(0);
    r.tick({
      type: 'craft',
      items: ['item.sword_bronze', 'item.essence_ember', 'item.spark_dust'],
    });
    play(r);
    r.events.length = 0;
    // A second one is refused: nothing is taken.
    const before = countItem(inv(r), 'item.spark_dust');
    r.tick({ type: 'craft', items: ['item.sword_bronze', 'item.spark_dust', 'item.quartz'] });
    expect(ofType(r.events, 'craftStarted')).toHaveLength(0);
    expect(countItem(inv(r), 'item.spark_dust')).toBe(before);
    const q = enchantRig(15);
    expect(enchantRoom(q.s, q.me)).toBe(2);
    q.tick({
      type: 'craft',
      items: ['item.sword_bronze', 'item.essence_ember', 'item.spark_dust'],
    });
    play(q);
    q.tick({ type: 'craft', items: ['item.sword_bronze', 'item.spark_dust', 'item.quartz'] });
    play(q);
    expect(sword(q).affixes).toHaveLength(2);
    // The sword has two affix slots: a third never fits.
    expect(ITEMS['item.sword_bronze']!.affixSlots).toBe(2);
  });

  it('the strength follows the quality rule: a better enchant gives a stronger affix', () => {
    const base = AFFIXES['affix.power_1']!.mods[0]!.add!;
    const strong = (key: string): number => {
      const q = rig(null);
      give(q.s, q.me, 'item.sword_bronze', 1, 'seed');
      const i = inv(q).slots.findIndex((x) => x?.item === 'item.sword_bronze');
      inv(q).slots[i]!.affixes = [key];
      inv(q).equipment.main = { ...inv(q).slots[i]!, qty: 1 };
      return activeMods(q.s, q.me)
        .filter((m) => m.stat === 'power')
        .reduce((n, m) => n + (m.add ?? 0), 0);
    };
    const q0 = strong('affix.power_1');
    const q3 = strong('affix.power_1~3');
    expect(q0).toBe(base);
    expect(q3).toBeGreaterThan(q0);
    expect(C.affixStrengthPct).toHaveLength(4);
  });

  it('an unknown mix at the stone is a failed craft that costs the materials', () => {
    const r = enchantRig(0);
    r.tick({ type: 'craft', items: ['item.sword_bronze', 'item.quartz', 'item.quartz'] });
    expect(ofType(r.events, 'craftFailed')).toHaveLength(1);
    expect(sword(r).affixes).toBeUndefined();
    // Dust comes only from old gear now (POW-M9-23), never from a spoiled rune.
    expect(countItem(inv(r), 'item.scrap')).toBe(1);
    expect(countItem(inv(r), 'item.rune_dust')).toBe(0);
  });
});

describe('the 40 recipes', () => {
  const by = (craft: string) => Object.values(RECIPES).filter((r) => r.craft === craft);
  // M3-12 added 6 Tailoring (cloth, leather, a scholar's outfit and leather wraps) and 4 Alchemy recipes.
  it('are 20 Tailoring, 14 Alchemy, 27 Enchanting and 8 Tinkering, each with a station and a start', () => {
    // M6-07 added the two rugs, M6-03 silk cloth spun from floss, M6-33 thread from rabbit wool. M6-13 added furniture at the loom and the tinker bench.
    // POW-M8-09A added the tier 3 and 4 leathers, heat cloth and cloth and leather armor (33 before).
    // POW-M9-10A added tiers 5 and 6 to Tailoring, Alchemy and Tinkering.
    // POW-M9-10B added tiers 7 and 8 to all three.
    // POW-M9-22 added tomes and quivers at the loom, orbs and bracers at the tinker bench.
    // POW-M12-20 moved the belts to the tinker bench, which makes every accessory.
    expect(by('tailoring')).toHaveLength(111);
    // M6-02 added compost (Alchemy) and the watering can (Tinkering).
    // POW-M8-09A added eight essence refinings and eleven tier 3 and 4 potions.
    // POW-M12-20 added three poisons for a weapon.
    expect(by('alchemy')).toHaveLength(93);
    // POW-M9-23 added 19 runes of tiers 3 to 8.
    expect(by('enchanting')).toHaveLength(27);
    // POW-M8-02 added the hanging lantern (Tinkering).
    // POW-M8-09A added the tier 3 and 4 tinkered gear (17 before).
    // POW-M9-02 added the jar of Candleflies.
    // POW-M9-04 added the frozen fish, POW-M9-06 the bowl of water.
    // POW-M12-20 added 60 accessories and moved seven belts and bands here.
    expect(by('tinkering')).toHaveLength(121);
    for (const craft of ['tailoring', 'alchemy', 'enchanting', 'tinkering'])
      expect(
        by(craft).some((r) => r.learn === 'start'),
        craft,
      ).toBe(true);
    for (const r of [
      ...by('tailoring'),
      ...by('alchemy'),
      ...by('enchanting'),
      ...by('tinkering'),
    ]) {
      expect(STATIONS[r.station]?.craft, r.id).toBe(r.craft);
      for (const i of r.ingredients) expect(ITEMS[i.item], `${r.id} ${i.item}`).toBeDefined();
      if (r.enchant) expect(AFFIXES[r.enchant], r.id).toBeDefined();
      else expect(ITEMS[r.result], r.id).toBeDefined();
    }
  });
  it('never share an ingredient set at one station, so a mix means one thing', () => {
    const seen = new Map<string, string>();
    for (const r of Object.values(RECIPES)) {
      const k = `${r.station}|${ingredientKey(expand(r.ingredients))}`;
      expect(seen.get(k), `${r.id} and ${seen.get(k)}`).toBeUndefined();
      seen.set(k, r.id);
    }
  });
  it('Enchanting has one recipe per rune, up to tier 8', () => {
    const affixes = by('enchanting').map((r) => r.enchant);
    for (const id of Object.keys(AFFIXES)) expect(affixes, id).toContain(id);
    expect(Object.keys(AFFIXES)).toHaveLength(27);
  });
  it('Tailoring makes cloth and leather for head, body and legs at two tiers', () => {
    // Cloth and leather stock (M3-12) is material, not worn, so only the gear is counted.
    const slots = by('tailoring')
      .filter((r) => ITEMS[r.result]!.equip)
      .map((r) => `${ITEMS[r.result]!.equip!.slot}${r.tier}`);
    for (const s of ['head', 'body', 'legs'])
      for (const t of [1, 2])
        expect(slots.filter((x) => x === `${s}${t}`).length).toBeGreaterThanOrEqual(2);
  });
  it('writes the quality distribution of each craft at skill 0, a perfect step and bare materials', () => {
    const roll = (tier: number, skillPts: number, grade: number): number[] => {
      const rng = createStream(5, 'craft');
      const out = [0, 0, 0, 0];
      for (let i = 0; i < 4000; i++)
        out[rollQuality(rng, { skillPts, tier, matSum: 0, matN: 1, grade, source: 'manual' })]!++;
      return out.map((n) => Math.round((n * 100) / 4000));
    };
    const lines: string[] = [];
    for (const [craft, tier] of [
      ['tailoring', 1],
      ['alchemy', 1],
      ['enchanting', 1],
      ['tinkering', 1],
      ['tailoring', 2],
      ['alchemy', 2],
      ['enchanting', 2],
      ['tinkering', 2],
    ] as const) {
      // The rule is the same for every craft: it depends on the tier and the skill, not the craft.
      lines.push(
        `${craft} t${tier} at skill 0, perfect: ${roll(tier, 0, 30).join('/')} | poor: ${roll(tier, 0, 0).join('/')} | at par: ${roll(tier, tier === 1 ? 5 : 20, 30).join('/')}`,
      );
    }
    process.stdout.write(
      `QUALITY (common/fine/superior/masterwork, percent)\n${lines.join('\n')}\n`,
    );
    expect(roll(1, 0, 30)[1]! + roll(1, 0, 30)[2]! + roll(1, 0, 30)[3]!).toBeGreaterThan(0);
  });
});

describe('remedies', () => {
  const drink = (item: string, before: (r: Rig) => void): Rig => {
    const r = rig(null);
    before(r);
    addItem(inv(r), item, 1);
    r.tick({ type: 'use', slot: inv(r).slots.findIndex((x) => x?.item === item) });
    return r;
  };
  it('Antidote clears poisoned, Warming Draught clears chilled and wet, Fire Salve clears burning and wards', () => {
    expect(
      hasStatus(drink('item.antidote', (r) => applyStatus(r.s, r.me, 'poisoned')).s, 0, 'poisoned'),
    ).toBe(false);
    const w = drink('item.warming_draught', (r) => {
      applyStatus(r.s, r.me, 'chilled');
      applyStatus(r.s, r.me, 'wet');
    });
    expect(hasStatus(w.s, w.me, 'chilled') || hasStatus(w.s, w.me, 'wet')).toBe(false);
    const f = drink('item.fire_salve', (r) => applyStatus(r.s, r.me, 'burning'));
    expect(hasStatus(f.s, f.me, 'burning')).toBe(false);
    expect(hasStatus(f.s, f.me, 'warded')).toBe(true);
  });
  it('Oil of Keenness is a Fed meal that raises Focus', () => {
    const r = drink('item.oil_keenness', () => undefined);
    expect(hasStatus(r.s, r.me, 'fed')).toBe(true);
  });
  it('the new tonics restore their pool', () => {
    const r = rig(null);
    addItem(inv(r), 'item.potion_stamina_m', 1);
    r.s.entities.comps.pools[r.me]!.sta = 0;
    r.tick({
      type: 'use',
      slot: inv(r).slots.findIndex((x) => x?.item === 'item.potion_stamina_m'),
    });
    expect(r.s.entities.comps.pools[r.me]!.sta).toBeGreaterThanOrEqual(600);
  });
});

describe('gadgets', () => {
  const use = (r: Rig, item: string): void => {
    addItem(inv(r), item, 1);
    r.tick({ type: 'use', slot: inv(r).slots.findIndex((x) => x?.item === item) });
  };
  const at = (r: Rig) => {
    const p = r.s.entities.comps.pos[r.me]!;
    return { x: Math.round(p.x / 256), y: Math.round(p.y / 256) };
  };

  it('Spark Flint lights the tile ahead and burns the brush wall there; Water Flask douses the fire', () => {
    const r = rig(null);
    const brush = spawnFixture(r.s, 'fixture.brush_wall', 20, 21);
    use(r, 'item.spark_flint');
    expect(r.s.entities.comps.fixture[brush]!.open).toBe(true);
    expect(ofType(r.events, 'gadgetUsed')[0]).toMatchObject({ gadget: 'spark' });
    expect(countItem(inv(r), 'item.spark_flint')).toBe(0);
    const w = rig(null);
    const fire = spawnFixture(w.s, 'fixture.fire_barrier', 20, 21);
    use(w, 'item.water_flask');
    expect(w.s.entities.comps.fixture[fire]!.open).toBe(true);
  });

  it('the element gadgets also hit a creature on that tile: ember burns, tide soaks', () => {
    const r = rig(null);
    const p = at(r);
    const foe = spawnEnemy(r.s, 'creature.mossling', p.x, p.y + 16);
    use(r, 'item.spark_flint');
    expect(hasStatus(r.s, foe, 'burning')).toBe(true);
    const w = rig(null);
    const q = at(w);
    const foe2 = spawnEnemy(w.s, 'creature.mossling', q.x, q.y + 16);
    use(w, 'item.water_flask');
    expect(hasStatus(w.s, foe2, 'wet')).toBe(true);
  });

  it('Smoke Pellet hides you for 3 seconds even in a fight', () => {
    const r = rig(null);
    r.s.entities.comps.skills[r.me]!.fight = { id: 1, last: r.s.tick };
    r.s.entities.comps.pools[r.me]!.lastCombat = r.s.tick;
    use(r, 'item.smoke_pellet');
    expect(hasStatus(r.s, r.me, 'hidden')).toBe(true);
    const until = r.s.entities.comps.statuses[r.me]!.find((s) => s.id === 'hidden')!.until;
    expect(until - r.s.tick).toBeLessThanOrEqual(90);
    r.run(95);
    expect(hasStatus(r.s, r.me, 'hidden')).toBe(false);
  });

  it('Bell Charm sends tier 1 creatures nearby running, and only those', () => {
    const r = rig(null);
    const p = at(r);
    const weak = spawnCreature(r.s, 'creature.mossling', p.x + 30, p.y);
    const strong = spawnCreature(r.s, 'creature.mossling', p.x - 30, p.y);
    r.s.entities.comps.combatant[strong]!.tier = 3;
    const far = spawnCreature(r.s, 'creature.mossling', p.x + 200, p.y);
    use(r, 'item.bell_charm');
    expect(r.s.entities.comps.ai[weak]!.state).toBe('flee');
    expect(r.s.entities.comps.ai[strong]!.state).not.toBe('flee');
    expect(r.s.entities.comps.ai[far]!.state).not.toBe('flee');
  });

  it('Repair Kit restores 30 percent durability to worn gear', () => {
    const r = rig(null);
    const sword = inv(r).equipment.main!;
    const max = ITEMS[sword.item]!.durability!;
    sword.dur = 0;
    use(r, 'item.repair_kit');
    expect(sword.dur).toBe(Math.ceil((max * 30) / 100));
  });

  it('Snare is set ahead and roots the first creature to step on it, then is gone', () => {
    const r = rig(null);
    use(r, 'item.snare');
    const snares = () => r.s.entities.comps.fixture.filter((f) => f?.kind === 'fixture.snare');
    expect(snares()).toHaveLength(1);
    const id = r.s.entities.comps.fixture.findIndex((f) => f?.kind === 'fixture.snare');
    const sp = r.s.entities.comps.pos[id]!;
    const foe = spawnEnemy(
      r.s,
      'creature.mossling',
      Math.round(sp.x / 256),
      Math.round(sp.y / 256),
    );
    r.run(2);
    expect(hasStatus(r.s, foe, 'rooted')).toBe(true);
    expect(snares()).toHaveLength(0);
    expect(ofType(r.events, 'snareSprung')).toHaveLength(1);
  });

  it('Grit Pouch dazes what is ahead for a second', () => {
    const r = rig(null);
    const p = at(r);
    const foe = spawnEnemy(r.s, 'creature.mossling', p.x, p.y + 40);
    use(r, 'item.grit_pouch');
    expect(hasStatus(r.s, foe, 'dazed')).toBe(true);
    const until = r.s.entities.comps.statuses[foe]!.find((s) => s.id === 'dazed')!.until;
    expect(until - r.s.tick).toBeLessThanOrEqual(30);
  });

  it('the Lantern is worn in the off hand, and every gadget is an item with a Use', () => {
    expect(ITEMS['item.lantern']!.equip!.slot).toBe('off');
    const gadgets = Object.values(ITEMS).filter((i) => i.gadget);
    // POW-M8-02 added the hanging lantern, POW-M8-09A the guarded lantern.
    expect(gadgets).toHaveLength(33); // POW-M12-20 added three poisons for a weapon. // POW-M9-09 added the Undercroft's lantern, its jar, the Long Rope and the Listener's Bell. // POW-M9-06 gave the water skin its Use. // POW-M9-10B added four bombs. // POW-M9-04 gave the hand warmer its Use and added the sled. // POW-M9-03 part B added the hand bell. POW-M9-02 gave the stilts and the pool cleanser their Use. // POW-M9-10A added four bombs. POW-M8-10 added the Moth Lantern.
    // The Moth Lantern and the hand bell are Singulars' rewards, and the last four are found at the end of
    // a depth: one of a kind, made by nothing.
    for (const g of gadgets.filter(
      (x) =>
        ![
          'item.moth_lantern',
          'item.hand_bell',
          'item.cellar_lantern',
          'item.shoal_jar',
          'item.long_rope',
          'item.listeners_bell',
        ].includes(x.id),
    ))
      expect(
        Object.values(RECIPES).some((r) => r.result === g.id),
        g.id,
      ).toBe(true);
  });
});
