import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { MAGIC } from '../../src/content/balance/magic';
import { COMBAT } from '../../src/content/balance/combat';
import { TECHNIQUES } from '../../src/content/combat/techniques';
import { ITEMS } from '../../src/content/items';
import { MAGIC_WEAPON_RECIPES, MAGIC_WEAPONS } from '../../src/content/items/magicGear';
import { ITEM_STRINGS } from '../../src/content/strings/items';
import { validateSave } from '../../src/save/integrity';
import { migrate } from '../../src/save/migrations';
import { CURRENT_SCHEMA, type SavePlain } from '../../src/save/types';
import { createAvatar, feetAt } from '../../src/sim/avatar';
import { spawnEnemy } from '../../src/sim/combat/enemy';
import { firstSpell } from '../../src/sim/combat/knowledge';
import { strikesFar, techniqueCost } from '../../src/sim/combat/magic';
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
    const has = (id: string): boolean => (ITEMS[id]?.equip?.mods?.length ?? 0) > 0;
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
    for (const tier of [1, 2, 3, 4, 5, 6]) {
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

  it('a wand and a staff strike from a distance for nothing, a rod does not reach', () => {
    for (const [id, gap] of [
      ['item.wand_oak', 60],
      ['item.staff_oak', 80],
    ] as const) {
      const r = rig({ points: { 'skill.gale': 3 }, wear: [id], gap });
      const before = r.pools.foc;
      expect(r.blow({ type: 'attack' }, 'gale'), id).toBeGreaterThan(0);
      expect(r.pools.foc, id).toBeGreaterThanOrEqual(before);
    }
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

describe('the first button with a magic weapon', () => {
  it('holds the first spell of the strongest school that no other button has', () => {
    const r = rig({ points: { 'skill.ember': 9, 'skill.tide': 4 }, wear: ['item.staff_oak'] });
    const slots = () => r.s.entities.comps.fighter[r.me]!.slots;
    expect(slots()[0]).toBeNull();
    // Learning puts a spell in the next free slot, so the first button waits for one to spare.
    learnTechnique(r.s, r.me, BOLT);
    learnTechnique(r.s, r.me, 'technique.tide_splash');
    expect(slots()).toEqual([null, BOLT, 'technique.tide_splash', null]);
    assign(r.s, r.me, 1, null);
    expect(slots()[0]).toBe(BOLT);
    // Put back on a button of its own, it is on one button only.
    assign(r.s, r.me, 3, BOLT);
    expect(slots().filter((x) => x === BOLT)).toHaveLength(1);
    assign(r.s, r.me, 2, null);
    expect(slots()[0]).toBe('technique.tide_splash');
    expect(firstSpell(r.s, r.me)).toBe('technique.tide_splash');
  });

  it('never doubles a spell when loadouts swap', () => {
    const r = rig({ points: { 'skill.ember': 9 }, wear: ['item.staff_oak'] });
    learnTechnique(r.s, r.me, BOLT);
    r.run(30);
    r.s.entities.comps.pos[r.foe]!.x += 400 * 256;
    const slots = () => r.s.entities.comps.fighter[r.me]!.slots;
    for (let i = 0; i < 3; i++) {
      expect(swapLoadout(r.s, r.me)).toBe(true);
      expect(slots().filter((x) => x === BOLT)).toHaveLength(1);
    }
  });
});

describe('schema 65 to 66', () => {
  const old = (): SavePlain =>
    (
      JSON.parse(
        readFileSync(join(__dirname, '..', 'fixtures', 'saves', 'schema-65.json'), 'utf8'),
      ) as { plain: SavePlain }
    ).plain;

  it('gives a saved mage in silk the deeper Focus pool, and flags nothing', () => {
    const before = old();
    expect(before.schema).toBe(65);
    const was = deserializeState(before.sim);
    const me = was.entities.comps.avatar.findIndex((a) => a);
    expect(was.entities.comps.inventory[me]!.equipment.body!.item).toBe('item.robe_silk');
    const up = migrate(before);
    expect(up.schema).toBe(CURRENT_SCHEMA);
    const now = deserializeState(up.sim);
    expect(now.entities.comps.pools[me]!.focMax - was.entities.comps.pools[me]!.focMax).toBe(
      MAGIC.cloth.focMax[2] + MAGIC.charm.focMax[3],
    );
    expect(now.entities.comps.inventory[me]!.recipes).toContain('recipe.wand_oak');
    expect(validateSave(up).reasons).toEqual([]);
  });

  it('a mage saved mid-fight, bolt in the air, comes back the same', () => {
    const r = rig({ points: { 'skill.ember': 5 }, wear: ['item.staff_oak'], gap: 90 });
    r.run(12, [{ type: 'attack' }]);
    expect(r.s.entities.comps.projectile.some((p) => p?.plain)).toBe(true);
    const text = serializeState(r.s);
    expect(serializeState(deserializeState(text))).toBe(text);
  });
});
