import { describe, expect, it } from 'vitest';
import { MAGIC } from '../../src/content/balance/magic';
import { COMBAT } from '../../src/content/balance/combat';
import { TECHNIQUES } from '../../src/content/combat/techniques';
import { ITEMS } from '../../src/content/items';
import { MAGIC_WEAPON_RECIPES, MAGIC_WEAPONS } from '../../src/content/items/magicGear';
import { ITEM_STRINGS } from '../../src/content/strings/items';
import { createAvatar, feetAt } from '../../src/sim/avatar';
import { spawnEnemy } from '../../src/sim/combat/enemy';
import { syncSignature } from '../../src/sim/combat/knowledge';
import { boltCost, strikesFar, techniqueCost } from '../../src/sim/combat/magic';
import { assign, learnTechnique } from '../../src/sim/combat/techniques';
import { equip, give, unequip } from '../../src/sim/items';
import type { Command } from '../../src/sim/kernel/commands';
import { Dir, type Direction } from '../../src/sim/kernel/fixed';
import { createDemoState, deserializeState, serializeState } from '../../src/sim/state';
import { stepWorld } from '../../src/sim/step';
import { swapLoadout } from '../../src/sim/combat/techniques';

/** An avatar on open ground, facing a creature that cannot fall. */
function rig(o: { points?: Record<string, number>; wear?: string[]; gap?: number } = {}) {
  const s = createDemoState(11, 0, 'slice');
  s.weatherOverride = 'clear';
  s.world = {
    solidAt: (x: number, y: number) => (x < 0 || y < 0 || x > 60 || y > 60 ? 1 : 0),
  };
  const f = feetAt(20, 20);
  const me = createAvatar(s, f.x, f.y);
  const sk = s.entities.comps.skills[me]!;
  for (const [id, n] of Object.entries(o.points ?? {})) {
    sk.points[id] = n;
    if (!sk.awake.includes(id)) sk.awake.push(id);
  }
  const wear = (id: string, q = 0): void => {
    give(s, me, id, 1, 'start', q ? { q: q as 1 } : {});
    const inv = s.entities.comps.inventory[me]!;
    expect(
      equip(
        s,
        me,
        inv.slots.findIndex((x) => x?.item === id),
      ),
    ).toBe(true);
  };
  for (const id of o.wear ?? []) wear(id);
  const run = (n: number, cmds: Command[] = []) => {
    const out = [];
    for (let i = 0; i < n; i++) {
      stepWorld(s, me, { commands: i === 0 ? cmds : [] });
      out.push(...s.events.list);
    }
    return out;
  };
  run(1, [{ type: 'scheme', scheme: 'classic' }]);
  run(1, [{ type: 'move', dir: Dir.E as Direction }]);
  run(1, [{ type: 'move', dir: null }]);
  const p = s.entities.comps.pos[me]!;
  const foe = spawnEnemy(
    s,
    'creature.mossling',
    Math.round(p.x / 256) + (o.gap ?? 26),
    Math.round(p.y / 256),
  );
  s.entities.comps.pools[foe]!.hp = 1_000_000;
  s.entities.comps.pools[foe]!.hpMax = 1_000_000;
  s.entities.comps.fighter[me]!.lock = foe;
  const pools = s.entities.comps.pools[me]!;
  /** The first plain (not critical) blow of a school on the foe, casting or striking until one lands. */
  const blow = (cmd: Command, tag: string): number => {
    for (let k = 0; k < 40; k++) {
      pools.foc = pools.focMax;
      s.entities.comps.fighter[me]!.cooldowns.fill(0);
      for (const e of run(40, [cmd]))
        if (e.type === 'damageDealt' && e.dst === foe && e.tag === tag && !e.crit && !e.bonus)
          return e.amount;
    }
    return 0;
  };
  return { s, me, foe, pools, wear, run, blow };
}

const BOLT = 'technique.ember_bolt';
const cast = (slot: number): Command => ({ type: 'technique', slot, phase: 'press', aim: null });

function emberBolt(points: Record<string, number>, wear: string[]): number {
  const r = rig({ points, wear });
  learnTechnique(r.s, r.me, BOLT);
  assign(r.s, r.me, 1, BOLT);
  return r.blow(cast(1), 'ember');
}

describe('a spell is as strong as its caster is in its school', () => {
  it('grows with the school, and not with the sword in hand', () => {
    const novice = emberBolt({ 'skill.ember': 0 }, ['item.sword_iron']);
    const master = emberBolt({ 'skill.ember': 100 }, ['item.sword_iron']);
    const swordsman = emberBolt({ 'skill.ember': 0, 'skill.blades': 100 }, ['item.sword_iron']);
    expect(novice).toBeGreaterThan(0);
    expect(master / novice).toBeGreaterThan(1.85);
    expect(swordsman).toBe(novice);
  });
});

describe('caster cloth and charms (POW-M9-18)', () => {
  const SILKS = ['item.hood_silk', 'item.robe_silk', 'item.skirt_silk'];

  it('make spells hit harder, and a blade no harder', () => {
    const at = { 'skill.ember': 15 };
    expect(emberBolt(at, ['item.staff_ash', ...SILKS])).toBeGreaterThan(
      emberBolt(at, ['item.staff_ash']),
    );
    const strike = (wear: string[]): number =>
      rig({ wear, gap: 16 }).blow({ type: 'attack' }, 'blades');
    expect(strike(['item.sword_iron', ...SILKS])).toBe(strike(['item.sword_iron']));
  });

  it('deepen Focus while worn, and give it back when taken off', () => {
    const r = rig({ wear: [...SILKS, 'item.charm_sun'] });
    const extra = MAGIC.cloth.focMax[2] + MAGIC.charm.focMax[2];
    expect(r.pools.focMax).toBe(COMBAT.pools.focMax + extra);
    for (const slot of ['head', 'body', 'legs', 'accessory'] as const)
      expect(unequip(r.s, r.me, slot)).toBe(true);
    expect(r.pools.focMax).toBe(COMBAT.pools.focMax);
  });

  it('bring Focus back faster, by the percent they say', () => {
    const gained = (wear: string[]): number => {
      const r = rig({ wear });
      r.pools.foc = 0;
      r.run(100);
      return r.pools.foc;
    };
    const plain = gained([]);
    expect(gained(SILKS) / plain).toBeCloseTo(1 + MAGIC.cloth.focRegen[2] / 100, 1);
  });

  it('a finer robe does more, and a worn-out one less', () => {
    const focus = (q: number, dur?: number): number => {
      const r = rig();
      r.wear('item.robe_silk', q);
      if (dur !== undefined) {
        r.s.entities.comps.inventory[r.me]!.equipment.body!.dur = dur;
        unequip(r.s, r.me, 'head');
        r.wear('item.cap_wool');
      }
      return r.pools.focMax - COMBAT.pools.focMax;
    };
    expect(focus(3)).toBeGreaterThan(focus(0));
    expect(focus(0, 0)).toBeLessThan(focus(0));
  });

  it('every tier of caster cloth and every charm carries magic, and no iron does', () => {
    const magic = ['focMax', 'focRegen', 'spellPct', 'focCostPct'];
    const has = (id: string): boolean =>
      (ITEMS[id]?.equip?.mods ?? []).some((m) => magic.includes(m.stat));
    for (const w of ['silk', 'sailcloth', 'heat', 'waxed', 'snowfelt'])
      for (const p of ['hood', 'robe', 'skirt'])
        expect(has(`item.${p}_${w}`), `${p} ${w}`).toBe(true);
    for (const id of [
      'outfit_scholar',
      'amulet_bone',
      'charm_sun',
      'charm_jet',
      'amulet_moonstone',
    ])
      expect(has(`item.${id}`), id).toBe(true);
    for (const id of ['helm_iron', 'cuirass_froststeel', 'outfit_leather', 'ring_silver'])
      expect(has(`item.${id}`), id).toBe(false);
  });
});

describe('wands, staves and spell rods', () => {
  it('one of each at every tier, named, and made by hand', () => {
    for (const tier of [1, 2, 3, 4, 5, 6, 7, 8]) {
      const kinds = MAGIC_WEAPONS.filter((w) => w.tier === tier).map((w) => w.equip!.weapon);
      expect(kinds.sort(), `tier ${tier}`).toEqual(['rod', 'staff', 'wand']);
    }
    for (const w of MAGIC_WEAPONS) {
      expect(ITEM_STRINGS[w.nameKey], w.id).toBeTruthy();
      expect(
        MAGIC_WEAPON_RECIPES.some((r) => r.result === w.id),
        w.id,
      ).toBe(true);
    }
  });

  it('a staff casts harder than a wand or a rod of its tier', () => {
    const at = { 'skill.ember': 15 };
    const staff = emberBolt(at, ['item.staff_ash']);
    expect(staff).toBeGreaterThan(emberBolt(at, ['item.wand_ash']));
    expect(staff).toBeGreaterThan(emberBolt(at, ['item.spell_rod_iron']));
  });

  it('a wand casts for less Focus, and arms still cost their Stamina', () => {
    const r = rig({ points: { 'skill.ember': 15 }, wear: ['item.wand_ash'] });
    const t = TECHNIQUES[BOLT]!;
    const want = (t.cost!.amount * (100 + MAGIC.wand.focCostPct)) / 100;
    expect(techniqueCost(r.s, r.me, t)).toBe(want);
    learnTechnique(r.s, r.me, BOLT);
    assign(r.s, r.me, 1, BOLT);
    r.pools.foc = want;
    r.run(1, [cast(1)]);
    expect(r.pools.foc).toBeLessThan(want / 2);
    const lunge = TECHNIQUES['technique.blades_lunge']!;
    expect(techniqueCost(r.s, r.me, lunge)).toBe(lunge.cost!.amount);
  });

  it('a rod gives Focus back when it hits, and nothing when it misses', () => {
    const back = (gap: number): number => {
      const r = rig({ points: { 'skill.tide': 5 }, wear: ['item.spell_rod_iron'], gap });
      r.pools.foc = 0;
      const hit = r.run(12, [{ type: 'attack' }]).some((e) => e.type === 'damageDealt');
      expect(hit).toBe(gap < 40);
      return r.pools.foc;
    };
    expect(back(20) - back(200)).toBe(MAGIC.rod.focBack);
  });

  it('a wand and a staff strike from a distance, a rod does not reach', () => {
    for (const [id, gap] of [
      ['item.wand_oak', 60],
      ['item.staff_oak', 80],
    ] as const)
      expect(
        rig({ points: { 'skill.gale': 3 }, wear: [id], gap }).blow({ type: 'attack' }, 'gale'),
        id,
      ).toBeGreaterThan(0);
    expect(['wand', 'staff', 'rod', 'bow', 'sword', undefined].map(strikesFar)).toEqual([
      true,
      true,
      false,
      true,
      false,
      false,
    ]);
  });

  it('their own blow practices the strongest school, and starts no reaction', () => {
    const r = rig({
      points: { 'skill.ember': 4, 'skill.tide': 9, 'skill.mending': 30 },
      wear: ['item.wand_oak'],
    });
    const seen = r.run(60, [{ type: 'attack' }]);
    const hit = seen.find((e) => e.type === 'damageDealt' && e.dst === r.foe);
    expect(hit).toMatchObject({ tag: 'tide' });
    expect(hit).not.toHaveProperty('elem');
    expect(seen.some((e) => e.type === 'skillXp' && e.skill === 'skill.tide')).toBe(true);
    expect(seen.some((e) => e.type === 'statusApplied' && e.id === r.foe)).toBe(false);
  });

  it('with no magic learned a wand still works, and teaches nothing', () => {
    const r = rig({ wear: ['item.wand_oak'] });
    const seen = r.run(60, [{ type: 'attack' }]);
    expect(seen.some((e) => e.type === 'damageDealt' && e.dst === r.foe)).toBe(true);
    expect(seen.some((e) => e.type === 'skillXp')).toBe(false);
  });
});

describe('bolts are paid for in Focus, as arrows are in arrows (POW-M9-19)', () => {
  it('cost more with every tier or two, less from a wand, and nothing from a rod or a bow', () => {
    const by = (kind: string): number[] =>
      MAGIC_WEAPONS.filter((w) => w.equip!.weapon === kind)
        .sort((a, b) => a.tier - b.tier)
        .map((w) => boltCost(w.id));
    const wand = by('wand');
    const staff = by('staff');
    expect(wand).toHaveLength(8);
    expect(staff).toHaveLength(8);
    for (let i = 0; i < 8; i++) {
      expect(wand[i]).toBeGreaterThan(0);
      expect(staff[i]).toBeGreaterThan(wand[i]!);
      if (i > 0) expect(staff[i]).toBeGreaterThan(staff[i - 1]!);
      if (i > 0) expect(wand[i]).toBeGreaterThanOrEqual(wand[i - 1]!);
      // The weapon's details give the cost in whole points.
      expect(wand[i]! % 10).toBe(0);
      expect(staff[i]! % 10).toBe(0);
    }
    expect(by('rod').every((n) => n === 0)).toBe(true);
    expect(['item.bow_short', 'item.sword_iron', undefined].map(boltCost)).toEqual([0, 0, 0]);
  });

  /** One bolt loosed with `foc` in the pool: what it took, and the bolt. */
  function loose(item: string, foc: (max: number) => number) {
    const r = rig({ points: { 'skill.ember': 5 }, wear: [item], gap: 90 });
    r.pools.foc = foc(r.pools.focMax);
    const events = [];
    let took = 0;
    for (let i = 0; i < 30; i++) {
      const before = r.pools.foc;
      events.push(...r.run(1, i === 0 ? [{ type: 'attack' }] : []));
      took = Math.max(took, before - r.pools.foc);
      const bolt = r.s.entities.comps.projectile.find((p) => p);
      if (bolt) return { took, bolt, dim: events.some((e) => e.type === 'boltDim') };
    }
    throw new Error('no bolt flew');
  }

  it('a bolt takes its cost, and one the pool cannot spare flies dim for nothing', () => {
    for (const id of ['item.wand_ash', 'item.staff_ash']) {
      const full = loose(id, (max) => max);
      expect(full.took, id).toBeGreaterThan(boltCost(id) - 10);
      expect(full.took, id).toBeLessThanOrEqual(boltCost(id));
      expect(full.dim, id).toBe(false);
      expect(full.bolt.dim, id).toBeUndefined();
      const low = loose(id, (max) => Math.floor((max * MAGIC.bolt.reservePct) / 100));
      expect(low.took, id).toBe(0);
      expect(low.dim, id).toBe(true);
      expect(low.bolt.dim, id).toBe(true);
      expect(low.bolt.power / full.bolt.power, id).toBeCloseTo(MAGIC.bolt.dimPct / 100, 1);
    }
  });

  it('never leaves a mage without a spell: bolts alone stop at the reserve', () => {
    const r = rig({ points: { 'skill.ember': 5 }, wear: ['item.staff_ash'], gap: 60 });
    let low = r.pools.foc;
    for (let i = 0; i < 40; i++) {
      r.run(22, [{ type: 'attack' }]);
      low = Math.min(low, r.pools.foc);
    }
    expect(low).toBeGreaterThanOrEqual(Math.floor((r.pools.focMax * MAGIC.bolt.reservePct) / 100));
  });
});

describe('the signature moves of magic weapons (POW-M9-19)', () => {
  const slot0 = (r: ReturnType<typeof rig>) => r.s.entities.comps.fighter[r.me]!.slots[0];
  const another = (r: ReturnType<typeof rig>, dx: number): number => {
    const p = r.s.entities.comps.pos[r.foe]!;
    const id = spawnEnemy(
      r.s,
      'creature.mossling',
      Math.round(p.x / 256) + dx,
      Math.round(p.y / 256),
    );
    r.s.entities.comps.pools[id]!.hp = r.s.entities.comps.pools[id]!.hpMax = 1_000_000;
    return id;
  };

  it('come with the weapon, with no magic learned, and go when it is put away', () => {
    for (const [item, move] of [
      ['item.staff_oak', 'technique.staff_orb'],
      ['item.wand_oak', 'technique.wand_quickfire'],
      ['item.spell_rod_copper', 'technique.rod_siphon'],
    ] as const) {
      const r = rig({ wear: [item] });
      expect(slot0(r), item).toBe(move);
      r.wear('item.sword_iron');
      expect(slot0(r), item).not.toBe(move);
      // And never on a button of its own choosing.
      assign(r.s, r.me, 2, move);
      expect(r.s.entities.comps.fighter[r.me]!.slots.slice(1)).not.toContain(move);
    }
  });

  it('leave the spells on the buttons the player gave them', () => {
    const r = rig({ points: { 'skill.ember': 9, 'skill.tide': 4 }, wear: ['item.staff_oak'] });
    learnTechnique(r.s, r.me, BOLT);
    learnTechnique(r.s, r.me, 'technique.tide_splash');
    syncSignature(r.s, r.me);
    expect(r.s.entities.comps.fighter[r.me]!.slots).toEqual([
      'technique.staff_orb',
      BOLT,
      'technique.tide_splash',
      null,
    ]);
  });

  it('Orb bursts where it lands, and what stands by the one it struck takes a share', () => {
    const r = rig({ points: { 'skill.ember': 9 }, wear: ['item.staff_oak'], gap: 50 });
    const near = another(r, 18);
    const far = another(r, 120);
    const seen = r.run(60, [cast(0)]);
    const on = (id: number) =>
      seen.flatMap((e) => (e.type === 'damageDealt' && e.dst === id && !e.crit ? [e.amount] : []));
    expect(seen.some((e) => e.type === 'magicBurst' && e.school === 'ember')).toBe(true);
    expect(seen.filter((e) => e.type === 'damageDealt' && e.dst === near)).toHaveLength(1);
    expect(seen.some((e) => e.type === 'damageDealt' && e.dst === far)).toBe(false);
    if (on(r.foe).length && on(near).length) expect(on(near)[0]).toBeLessThan(on(r.foe)[0]!);
  });

  it('Quickfire looses its five bolts for the one price', () => {
    const r = rig({ points: { 'skill.ember': 9 }, wear: ['item.wand_oak'], gap: 60 });
    const before = r.pools.foc;
    const flown = new Set<number>();
    let low = before;
    for (let i = 0; i < 40; i++) {
      r.run(1, i === 0 ? [cast(0)] : []);
      low = Math.min(low, r.pools.foc);
      r.s.entities.comps.projectile.forEach((p, id) => p && flown.add(id * 1000 + p.vx));
    }
    const t = TECHNIQUES['technique.wand_quickfire']!;
    expect(before - low).toBeLessThanOrEqual(techniqueCost(r.s, r.me, t));
    r.pools.foc = r.pools.focMax;
    r.run(60);
    const hits = r.run(40, [cast(0)]).filter((e) => e.type === 'damageDealt' && e.dst === r.foe);
    expect(hits).toHaveLength(MAGIC.quickfire.bolts);
  });

  it('Siphon wards its caster, who fights up close in cloth', () => {
    const r = rig({ wear: ['item.spell_rod_copper'], gap: 200 });
    const seen = r.run(20, [cast(0)]);
    expect(
      seen.some((e) => e.type === 'statusApplied' && e.id === r.me && e.status === 'warded'),
    ).toBe(true);
  });

  it('Siphon strikes all around and pays Focus back for each, up to its limit', () => {
    const back = (extra: number): number => {
      const r = rig({ points: { 'skill.tide': 5 }, wear: ['item.spell_rod_copper'], gap: 18 });
      for (let i = 0; i < extra; i++) another(r, i % 2 ? 4 : -36);
      r.pools.foc = 0;
      let paid = 0;
      for (let i = 0; i < 14; i++) {
        const before = r.pools.foc;
        r.run(1, i === 0 ? [cast(0)] : []);
        if (r.pools.foc - before > 20) paid += r.pools.foc - before;
      }
      return Math.round(paid / MAGIC.siphon.focBack);
    };
    expect(back(0)).toBe(1);
    expect(back(2)).toBe(3);
    expect(back(6)).toBe(MAGIC.siphon.maxTargets);
  });

  it('stay with the weapon when loadouts swap', () => {
    const r = rig({ points: { 'skill.ember': 9 }, wear: ['item.staff_oak'] });
    learnTechnique(r.s, r.me, BOLT);
    r.run(30);
    r.s.entities.comps.pos[r.foe]!.x += 400 * 256;
    const slots = () => r.s.entities.comps.fighter[r.me]!.slots;
    for (let i = 0; i < 4; i++) {
      expect(swapLoadout(r.s, r.me)).toBe(true);
      const holds = r.s.entities.comps.combatant[r.me]!.weapon === 'staff';
      expect(slots()[0] === 'technique.staff_orb').toBe(holds);
    }
  });
});

describe('a fight with magic weapons in a save', () => {
  it('a mage saved mid-fight, bolt in the air, comes back the same', () => {
    const r = rig({ points: { 'skill.ember': 5 }, wear: ['item.staff_oak'], gap: 90 });
    r.run(12, [{ type: 'attack' }]);
    expect(r.s.entities.comps.projectile.some((p) => p?.plain)).toBe(true);
    const text = serializeState(r.s);
    expect(serializeState(deserializeState(text))).toBe(text);
  });

  it('and so do an Orb and a dim bolt', () => {
    const r = rig({ points: { 'skill.ember': 5 }, wear: ['item.staff_oak'], gap: 90 });
    r.run(12, [cast(0)]);
    expect(r.s.entities.comps.projectile.some((p) => p?.burst)).toBe(true);
    r.pools.foc = 0;
    r.run(20);
    const dim = (): boolean => r.s.entities.comps.projectile.some((p) => p?.dim);
    for (let i = 0; i < 30 && !dim(); i++) r.run(1, i === 0 ? [{ type: 'attack' }] : []);
    expect(dim()).toBe(true);
    const text = serializeState(r.s);
    expect(serializeState(deserializeState(text))).toBe(text);
  });
});
