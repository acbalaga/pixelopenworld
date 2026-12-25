import { describe, expect, it } from 'vitest';
import { DESERT } from '../../src/content/balance/desert';
import {
  DESERT_BOSSES,
  GRINDER_BOSS,
  LENS_BOSS,
  NOON_LION_BOSS,
  RECORDER_BOSS,
} from '../../src/content/regions/glass_desert/bosses';
import { findBoss } from '../../src/content/registry';
import { ITEMS } from '../../src/content/items';
import {
  BURNING_GLASS_BUILT,
  HOUSE_OF_RULES_BUILT,
  HOURGLASS_BUILT,
  MIRROR_STAIR_BUILT,
} from '../../src/content/world/dungeons/glassDesert';
import { GD_MINIS } from '../../src/content/world/dungeons/glassDesertMinis';
import { BOOK_ORDER } from '../../src/content/world/dungeons/houseOfRules';
import { SIGNS } from '../../src/content/world/dungeons/glassParts';
import { FIXTURES } from '../../src/content/world/fixtures';
import { startAttack } from '../../src/sim/combat/fighter';
import { glassPct } from '../../src/sim/desert';
import { countItem, dropFromBag, give } from '../../src/sim/items';
import { getComp, query } from '../../src/sim/kernel/entities';
import type { SimEvent } from '../../src/sim/kernel/events';
import { otherAt, otherTile } from '../../src/sim/mirrorRoom';
import { deserializeState, serializeState, type Components } from '../../src/sim/state';
import { stepWorld } from '../../src/sim/step';
import { hasStatus } from '../../src/sim/mods';
import { fixturesSystem } from '../../src/sim/systems/fixtures';
import { DungeonBot } from '../support/dungeonBot';
import '../support/content';

/**
 * The Glass Desert's dungeons (POW-M9-07 part A): light that burns, signs that are the law, sand that
 * runs, another you in the glass, and four bosses with their ways out that are not a fight.
 */
type Built = typeof BURNING_GLASS_BUILT;
const at = (d: Built, room: string, x: number, y: number): DungeonBot =>
  new DungeonBot(d, { room, at: { x, y } });
const mini = (n: string): Built => GD_MINIS.find((m) => m.def.id === `dungeon.${n}`)! as Built;

function run(b: DungeonBot, ticks: number, cmd?: (i: number) => unknown): SimEvent[] {
  const seen: SimEvent[] = [];
  for (let i = 0; i < ticks; i++) {
    const c = cmd?.(i);
    stepWorld(b.s, b.me, { commands: c ? [c] : [], worldTick: b.s.worldTick + 1 } as never);
    seen.push(...b.s.events.list);
  }
  return seen;
}
const comp = <K extends keyof Components>(b: DungeonBot, id: number, k: K): Components[K] =>
  getComp(b.s.entities, id, k as never) as unknown as Components[K];
const hp = (b: DungeonBot, id: number): number => comp(b, id, 'pools').hp;
const full = (b: DungeonBot, id: number): number => comp(b, id, 'pools').hpMax;
const tough = (b: DungeonBot): void => {
  const p = comp(b, b.me, 'pools');
  p.hpMax = p.hp = 100000;
};
const put = (b: DungeonBot, id: number, room: string, x: number, y: number): void => {
  const t = b.d.regionTile(room, { x, y });
  Object.assign(comp(b, id, 'pos'), { x: (t.x * 16 + 8) * 256, y: (t.y * 16 + 14) * 256 });
};
const local = (b: DungeonBot): [number, number] => {
  const o = b.d.roomOrigin(b.room);
  return [b.tile.x - o.x, b.tile.y - o.y];
};
const boss = (b: DungeonBot): number => {
  for (let i = 0; i < 60 && !query(b.s.entities, 'boss').length; i++) b.tick();
  return query(b.s.entities, 'boss')[0]!;
};
const learn = (b: DungeonBot, skill: string, points: number): void => {
  comp(b, b.me, 'skills').points[`skill.${skill}`] = points;
};
const flags = (b: DungeonBot): string[] => comp(b, b.me, 'journal').flags;
const how = (b: DungeonBot, id: number): string | undefined =>
  getComp(b.s.entities, id, 'boss')?.resolved ?? undefined;
const has = (ev: SimEvent[], type: string): boolean => ev.some((e) => e.type === type);
const lowTo = (b: DungeonBot, id: number, pct: number): void => {
  comp(b, id, 'pools').hp = Math.floor((full(b, id) * pct) / 100);
};
describe('light that burns', () => {
  it('goes through a curtain of wax it is turned on, and a plain lamp does not', () => {
    const b = at(BURNING_GLASS_BUILT, 'g3', 12, 9);
    tough(b);
    expect(b.isOpen('bg_veil_a')).toBe(false);
    b.use('bg_mirror_wax_a');
    b.wait(20);
    expect(b.isOpen('bg_veil_a')).toBe(true);
    expect(FIXTURES['fixture.bg_lamp_porch']!.beam?.burns).toBeUndefined();
  });

  it('costs whoever stands in it a share of their Health, on a beat', () => {
    const b = at(BURNING_GLASS_BUILT, 'g3', 12, 8);
    b.wait(3);
    const { every, heroPct } = DESERT.rooms.beam;
    const was = hp(b, b.me);
    // Between the lamp and the first mirror.
    put(b, b.me, 'g3', 14, 8);
    run(b, every * 3);
    const lost = was - hp(b, b.me);
    const step = Math.ceil((full(b, b.me) * heroPct) / 100);
    expect(lost).toBeGreaterThanOrEqual(step * 2);
    expect(lost).toBeLessThanOrEqual(step * 4);
  });
});

describe('signs that are the law', () => {
  it('a hook takes the sign you carry, gives it back, and changes one for another', () => {
    const b = at(HOUSE_OF_RULES_BUILT, 'h1', 4, 9);
    const inv = (): ((k: string) => number) => (k) => countItem(comp(b, b.me, 'inventory'), k);
    b.use('hr_hook_door');
    expect(inv()(SIGNS.fall)).toBe(1);
    expect(b.isOpen('hr_hook_door')).toBe(false);
    b.use('hr_hook_door');
    expect(inv()(SIGNS.fall)).toBe(0);
    expect(b.isOpen('hr_hook_door')).toBe(true);
    give(b.s, b.me, SIGNS.speak, 1, 'chest');
    b.use('hr_hook_door');
    expect([inv()(SIGNS.fall), inv()(SIGNS.speak)]).toEqual([1, 0]);
  });

  it('a hole is floor while its hook says so, and a hole again after', () => {
    const b = at(HOUSE_OF_RULES_BUILT, 'h1', 4, 9);
    const far = { x: 6, y: 4 };
    const over = b.d.regionTile('h1', far);
    expect(b.path(over)).toBeNull();
    b.use('hr_hook_door');
    b.use('hr_hook_hole');
    b.wait(2);
    expect(b.path(over)).not.toBeNull();
    b.use('hr_hook_hole');
    b.wait(2);
    expect(b.path(over)).toBeNull();
  });

  it('never takes the floor from under whoever is on it', () => {
    const b = at(HOUSE_OF_RULES_BUILT, 'h1', 4, 9);
    b.use('hr_hook_door');
    b.use('hr_hook_hole');
    b.wait(2);
    put(b, b.me, 'h1', 7, 5);
    comp(b, b.fixtures('hr_hook_hole')[0]!, 'fixture').fed = [];
    b.wait(5);
    expect(b.isOpen('hr_hole_porch')).toBe(true);
    put(b, b.me, 'h1', 7, 7);
    b.wait(5);
    expect(b.isOpen('hr_hole_porch')).toBe(false);
  });

  it('nobody is heard under the wrong sign', () => {
    const b = at(HOUSE_OF_RULES_BUILT, 'h4', 14, 7);
    b.use('hr_ear');
    expect(b.isOpen('hr_ear')).toBe(false);
    comp(b, b.fixtures('hr_hook_hearing')[0]!, 'fixture').fed = [SIGNS.speak];
    b.use('hr_ear');
    expect(b.isOpen('hr_ear')).toBe(true);
  });

  it('a quiet room notices nothing till the sign comes down', () => {
    const b = at(HOUSE_OF_RULES_BUILT, 'h4', 14, 7);
    b.wait(3);
    expect(glassPct(b.s, b.me)).toBe(0);
    comp(b, b.fixtures('hr_hook_hearing')[0]!, 'fixture').fed = [];
    b.wait(3);
    expect(glassPct(b.s, b.me)).toBe(100);
  });

  it('a sign or a plank cannot be dropped, so none is ever lost', () => {
    for (const s of [...Object.values(SIGNS)]) {
      expect(ITEMS[s]!.kept).toBe(true);
      const b = at(HOUSE_OF_RULES_BUILT, 'h1', 4, 9);
      give(b.s, b.me, s, 1, 'chest');
      const slot = comp(b, b.me, 'inventory').slots.findIndex((k) => k?.item === s);
      expect(dropFromBag(b.s, b.me, slot)).toBe(false);
    }
  });

  it('what a hook holds is in the save', () => {
    const b = at(HOUSE_OF_RULES_BUILT, 'h1', 4, 9);
    b.use('hr_hook_door');
    b.use('hr_hook_hole');
    const text = serializeState(b.s);
    const s = deserializeState(text, b.s.world);
    expect(serializeState(s)).toBe(text);
    const fed = query(s.entities, 'fixture')
      .map((id) => getComp(s.entities, id, 'fixture')!)
      .filter((f) => /hr_hook_(door|hole)$/.test(f.kind))
      .map((f) => [f.kind, f.fed]);
    expect(Object.fromEntries(fed)).toEqual({
      'fixture.hr_hook_door': [],
      'fixture.hr_hook_hole': [SIGNS.fall],
    });
  });
});

describe('sand that runs', () => {
  it('fills the hole in the hall that has it and buries the door there, and the other way about', () => {
    const b = at(HOURGLASS_BUILT, 's2', 11, 11);
    const now = (): boolean[] =>
      ['hg7_hole_upper', 'hg7_bank_upper', 'hg7_hole_lower', 'hg7_bank_lower'].map((k) =>
        b.isOpen(k),
      );
    b.wait(3);
    expect(now()).toEqual([true, false, false, true]);
    b.use('hg7_glass');
    b.wait(3);
    expect(now()).toEqual([false, true, true, false]);
    b.use('hg7_glass');
    b.wait(3);
    expect(now()).toEqual([true, false, false, true]);
  });
});

describe('another you in the glass', () => {
  it('stands where you would in it, and in the room turned round goes left as you go right', () => {
    const a = at(MIRROR_STAIR_BUILT, 'm1', 4, 8);
    const o = a.d.roomOrigin('m1');
    expect(otherTile(a.s, o.x + 4, o.y + 8)).toEqual({ x: o.x + 4, y: o.y + 6 });
    const b = at(MIRROR_STAIR_BUILT, 'm4', 2, 6);
    const p = b.d.roomOrigin('m4');
    expect(otherTile(b.s, p.x + 2, p.y + 10)).toEqual({ x: p.x + 13, y: p.y + 6 });
  });

  it('is stopped by what stands on its own side, and stops you', () => {
    // In the gallery, a hole on the far side only.
    const b = at(MIRROR_STAIR_BUILT, 'm2', 1, 12);
    const grid = b.s.world!;
    const o = b.d.roomOrigin('m2');
    let tried = 0;
    for (let y = 9; y <= 14; y++)
      for (let x = 1; x <= 14; x++) {
        const other = otherTile(b.s, o.x + x, o.y + y)!;
        const here = grid.solidAt(o.x + x, o.y + y);
        const there = grid.solidAt(other.x, other.y);
        if (here !== 0 || there === 0 || grid.solidAt(o.x + x, o.y + y + 1) !== 0) continue;
        const under = otherTile(b.s, o.x + x, o.y + y + 1)!;
        if (grid.solidAt(under.x, under.y) !== 0) continue;
        put(b, b.me, 'm2', x, y + 1);
        run(b, 20, () => ({ type: 'move', dir: 0 }));
        expect(local(b), `${x},${y}`).toEqual([x, y + 1]);
        tried++;
      }
    expect(tried).toBeGreaterThan(2);
  });

  it('treads its own plates', () => {
    const b = at(MIRROR_STAIR_BUILT, 'm1', 2, 7);
    const plate = b.tileOf(b.fixtures('ms_plate_first')[0]!);
    const o = b.d.roomOrigin('m1');
    const mine = otherTile(b.s, plate.x, plate.y);
    // Where I stand for the other to be on it.
    put(b, b.me, 'm1', plate.x - o.x, 14 - (plate.y - o.y));
    b.wait(3);
    expect(mine).not.toBeNull();
    expect(otherAt(b.s, comp(b, b.me, 'pos'), 0)!.x >> 12).toBe(plate.x);
    expect(b.isOpen('ms_plate_first')).toBe(true);
  });
});

describe('small rooms with a rule of their own', () => {
  it('a tune: the wrong note puts every plate up, and any plate of a note will do', () => {
    const b = at(mini('gm10'), 'a', 6, 11);
    const step = (kind: string, nth = 0): void => {
      const t = b.tileOf(b.fixtures(kind)[nth]!);
      const o = b.d.roomOrigin('a');
      put(b, b.me, 'a', t.x - o.x, t.y - o.y);
      fixturesSystem(b.s);
    };
    step('gm10_snake', 1);
    step('gm10_jar');
    const down = (): number =>
      ['snake', 'jar', 'sun', 'eye', 'moon'].filter((n) =>
        b.fixtures(`gm10_${n}`).some((f) => comp(b, f, 'fixture').open),
      ).length;
    expect(down()).toBe(2);
    step('gm10_moon');
    expect(down()).toBe(0);
    for (const n of ['snake', 'jar', 'sun', 'eye', 'moon']) step(`gm10_${n}`);
    expect(down()).toBe(5);
  });

  it('an echo: the gate opens when the call comes back, and shuts after it', () => {
    const b = at(mini('gm6'), 'a', 6, 10);
    b.use('gm6_bell_a');
    const from = b.s.worldTick;
    const { after, holds } = FIXTURES['fixture.gm6_gate_a']!.echo!;
    let opened = 0;
    let shut = 0;
    put(b, b.me, 'a', 5, 11);
    for (let i = 0; i < after + holds + 30; i++) {
      run(b, 1);
      if (b.isOpen('gm6_gate_a')) opened ||= b.s.worldTick - from;
      else if (opened) shut ||= b.s.worldTick - from;
    }
    expect(Math.abs(opened - after)).toBeLessThan(12);
    expect(Math.abs(shut - after - holds)).toBeLessThan(14);
  });

  it('a room asleep hears a walk no more than a cat, and wakes at a run or a roll', () => {
    for (const loud of ['sprint', 'dodge'] as const) {
      const b = at(mini('gm2'), 'a', 6, 10);
      b.wait(2);
      expect(glassPct(b.s, b.me)).toBe(0);
      run(b, 10, () => ({ type: 'move', dir: 2 }));
      expect(glassPct(b.s, b.me)).toBe(0);
      const ev = run(b, 45, (i) =>
        loud === 'sprint'
          ? { type: 'move', dir: i % 30 < 15 ? 2 : 6, full: true }
          : i === 0
            ? { type: 'dodge', dir: 6 }
            : null,
      );
      expect(has(ev, 'wokeRoom'), loud).toBe(true);
      expect(glassPct(b.s, b.me)).toBeGreaterThan(0);
    }
  });

  it('salt wants wet hands', () => {
    const b = at(mini('gm8'), 'a', 6, 9);
    tough(b);
    const wall = (): number =>
      b.fixtures('gm8_wall').filter((f) => comp(b, f, 'fixture').open).length;
    b.use('gm8_wall');
    expect(wall()).toBe(0);
    b.use('gm8_trough');
    expect(hasStatus(b.s, b.me, 'wet')).toBe(true);
    b.use('gm8_wall');
    expect(wall()).toBe(1);
  });

  it('one breath of the furnace makes one thing', () => {
    const b = at(mini('gm9'), 'a', 6, 10);
    tough(b);
    b.use('gm9_bead');
    expect(b.isOpen('gm9_bead')).toBe(false);
    b.use('gm9_furnace');
    b.use('gm9_bead');
    expect(b.isOpen('gm9_bead')).toBe(true);
    expect(b.isOpen('gm9_furnace')).toBe(false);
  });

  it('the room with no roof is as hot at midnight as at noon', () => {
    const b = at(mini('gm7'), 'a', 3, 10);
    tough(b);
    b.s.frost.cold = 0;
    run(b, 90);
    expect(b.s.frost.cold).toBeGreaterThan(0);
  });

  it('the wagon is there one day in three', () => {
    const m = FIXTURES[mini('gm11').def.id.replace('dungeon.', 'fixture.') + '_mouth'];
    expect(m?.when ?? FIXTURES['fixture.gm11_mouth']?.when).toEqual({ sand: 1 });
  });
});

describe("the desert's four bosses", () => {
  it('each has a way past that is not a fight, and is in the pack', () => {
    for (const d of DESERT_BOSSES) {
      expect(findBoss(d.id)).toBe(d);
      expect((d.objective?.steps ?? []).length).toBeGreaterThan(0);
    }
  });

  it('the Lens gets its own beam back off a mirror somebody stands behind', () => {
    const b = at(BURNING_GLASS_BUILT, 'g5', 6, 13);
    tough(b);
    const id = boss(b);
    const r = LENS_BOSS.turnback!;
    const aim = (): SimEvent[] => {
      put(b, id, 'g5', 12, 9);
      const f = comp(b, id, 'fighter');
      f.state = 'idle';
      const p = comp(b, b.me, 'pos');
      startAttack(b.s, id, r.attack, { x: p.x / 256, y: p.y / 256 });
      return run(b, 60);
    };
    // Straight out from the Lens through the mirror at (7, 12) stands the hero.
    put(b, b.me, 'g5', 4, 14);
    const was = hp(b, id);
    expect(has(aim(), 'turnedBack')).toBe(false);
    comp(b, b.fixtures('bg_turn_3')[0]!, 'fixture').open = true;
    b.s.events.list.length = 0;
    // The mirror's own place, and the hero in line past it.
    const m = comp(b, b.fixtures('bg_turn_3')[0]!, 'pos');
    const c = comp(b, id, 'pos');
    put(b, id, 'g5', 12, 9);
    const u = { x: m.x - c.x, y: m.y - c.y };
    Object.assign(comp(b, b.me, 'pos'), {
      x: c.x + Math.round(u.x * 1.35),
      y: c.y + Math.round(u.y * 1.35),
    });
    expect(has(aim(), 'turnedBack')).toBe(true);
    expect(was - hp(b, id)).toBeGreaterThanOrEqual(Math.ceil((full(b, id) * r.hurtPct) / 100));
    expect(b.isOpen('bg_turn_3')).toBe(false);
  });

  it('the Lens closes when its light is split, for Enchanting 60', () => {
    const b = at(BURNING_GLASS_BUILT, 'g5', 13, 16);
    tough(b);
    const id = boss(b);
    b.use('bg_mirror_old');
    b.wait(5);
    b.use('bg_prism');
    expect(b.isOpen('bg_prism')).toBe(false);
    learn(b, 'enchanting', 60);
    b.use('bg_prism');
    b.wait(3);
    expect(how(b, id)).toBe('objective');
    expect(flags(b)).toContain('cleared:boss.burning_lens');
  });

  it('the Recorder writes a rule, fines whoever breaks it, and pays when its board comes down', () => {
    const b = at(HOUSE_OF_RULES_BUILT, 'h5', 13, 15);
    tough(b);
    const id = boss(b);
    const r = RECORDER_BOSS.decrees!;
    const made = run(b, r.every);
    const d = made.find((e) => e.type === 'decree');
    expect(d).toMatchObject({ step: 'made', rule: 'roll' });
    const was = hp(b, b.me);
    const broke = run(b, 25, (i) => (i === 0 ? { type: 'dodge', dir: 4 } : null));
    expect(broke.some((e) => e.type === 'decree' && e.step === 'broken')).toBe(true);
    expect(was - hp(b, b.me)).toBeGreaterThanOrEqual(Math.ceil((full(b, b.me) * r.finePct) / 100));
    const bossHp = hp(b, id);
    b.use(comp(b, id, 'boss').decree!.board.replace('fixture.', ''));
    run(b, 3);
    expect(bossHp - hp(b, id)).toBeGreaterThanOrEqual(Math.ceil((full(b, id) * r.hurtPct) / 100));
    expect(comp(b, id, 'boss').decree).toBeUndefined();
  });

  it('a load in the middle of a rule leaves the rule standing', () => {
    const b = at(HOUSE_OF_RULES_BUILT, 'h5', 13, 15);
    tough(b);
    boss(b);
    run(b, RECORDER_BOSS.decrees!.every);
    const text = serializeState(b.s);
    expect(serializeState(deserializeState(text, b.s.world))).toBe(text);
  });

  it('the Recorder files itself away with its five books in order, for Deciphering 60', () => {
    const b = at(HOUSE_OF_RULES_BUILT, 'h5', 5, 13);
    tough(b);
    const id = boss(b);
    b.use('hr_index');
    expect(b.isOpen('hr_index')).toBe(false);
    learn(b, 'deciphering', 60);
    b.use('hr_index');
    for (const n of BOOK_ORDER) b.use(`hr_book_${n}`);
    b.wait(3);
    expect(how(b, id)).toBe('objective');
  });

  it('the Grinder drags the floor toward it, and rests between', () => {
    const b = at(HOURGLASS_BUILT, 's5', 13, 15);
    tough(b);
    const id = boss(b);
    const r = GRINDER_BOSS.drags!;
    comp(b, id, 'fighter').state = 'idle';
    let near = 0;
    const seen: number[] = [];
    for (let i = 0; i < r.period * 2; i++) {
      put(b, id, 's5', 13, 8);
      put(b, b.me, 's5', 13, 13);
      const y = comp(b, b.me, 'pos').y;
      const ev = run(b, 1);
      if (has(ev, 'bossDrag')) seen.push(b.s.tick);
      if (comp(b, b.me, 'pos').y < y) near++;
    }
    expect(seen.length).toBeGreaterThanOrEqual(1);
    expect(near).toBeGreaterThan(r.on / 2);
    expect(near).toBeLessThan(r.period * 2 * 0.6);
  });

  it('a fall of sand on the Grinder hurts it and lays it open, and on bare floor does nothing', () => {
    const b = at(HOURGLASS_BUILT, 's5', 13, 15);
    tough(b);
    const id = boss(b);
    const f = GRINDER_BOSS.falls!;
    const home = comp(b, id, 'ai').home;
    const under = (n: number): void => {
      const s = f.spots[n]!;
      Object.assign(comp(b, id, 'pos'), {
        x: home.x + s.at[0] * 16 * 256,
        y: home.y + s.at[1] * 16 * 256,
      });
    };
    // The grates are where the numbers say.
    const grates = b.fixtures('hg7_grate').map((g) => b.tileOf(g));
    for (const s of f.spots)
      expect(grates).toContainEqual({
        x: (home.x >> 12) + s.at[0],
        y: (home.y >> 12) + s.at[1],
      });
    under(0);
    const was = hp(b, id);
    for (const n of [1, 0]) {
      const lever = b.fixtures(`hg7_fall_${n + 1}`)[0]!;
      const t = b.tileOf(lever);
      Object.assign(comp(b, b.me, 'pos'), {
        x: (t.x * 16 + 8) * 256,
        y: ((t.y + 1) * 16 + 14) * 256,
      });
      const fell: SimEvent[] = [];
      for (let i = 0; i < 6; i++) {
        under(0);
        fell.push(...run(b, 1, () => (i === 2 ? { type: 'interact' } : { type: 'move', dir: 0 })));
      }
      expect(fell.find((e) => e.type === 'sandFall')).toMatchObject({ hit: n === 0 });
    }
    expect(was - hp(b, id)).toBeGreaterThanOrEqual(Math.ceil((full(b, id) * f.hurtPct) / 100));
    expect(comp(b, id, 'fighter').state).toBe('stagger');
  });

  it('the Grinder stops with its glass on its side, for Tinkering 60', () => {
    const b = at(HOURGLASS_BUILT, 's5', 16, 14);
    tough(b);
    const id = boss(b);
    b.use('hg7_side');
    expect(b.isOpen('hg7_side')).toBe(false);
    learn(b, 'tinkering', 60);
    b.use('hg7_side');
    b.wait(3);
    expect(how(b, id)).toBe('objective');
  });

  it('the Noon Lion lies in the light and mends till the three lenses are cracked', () => {
    const b = at(MIRROR_STAIR_BUILT, 'm6', 13, 16);
    tough(b);
    const id = boss(b);
    const r = NOON_LION_BOSS.basks!;
    lowTo(b, id, 60);
    const ev = run(b, r.every * 3 + 5);
    expect(ev.some((e) => e.type === 'basking' && e.step === 'down')).toBe(true);
    expect(comp(b, id, 'fighter').state).not.toBe('attack');
    expect(hp(b, id)).toBeGreaterThan((full(b, id) * 62) / 100);
    for (const n of ['1', '2', '3']) b.use(`ms_crack_${n}`);
    run(b, 3);
    expect(comp(b, id, 'boss').basked).toBe(true);
    expect(comp(b, id, 'fighter').state).toBe('stagger');
    const was = hp(b, id);
    run(b, r.every * 2);
    // Its own slow mending, and none of the light's.
    expect(hp(b, id) - was).toBeLessThan((full(b, id) * r.healPct) / 100);
  });

  it('a Shade for a Lion: sails, marks, winch, in that order, and it lets you by', () => {
    const b = at(MIRROR_STAIR_BUILT, 'm6', 13, 18);
    tough(b);
    const id = boss(b);
    b.use('ms_winch');
    expect(b.isOpen('ms_winch')).toBe(false);
    b.use('ms_sails');
    expect(b.isOpen('ms_sails')).toBe(false);
    learn(b, 'tailoring', 50);
    learn(b, 'deciphering', 60);
    b.use('ms_marks');
    expect(b.isOpen('ms_marks')).toBe(false);
    for (const n of ['sails', 'marks', 'winch']) b.use(`ms_${n}`);
    b.wait(3);
    expect(how(b, id)).toBe('objective');
    b.wait(3);
    expect(b.isOpen('ms_crown_bar')).toBe(true);
  });

  it('nothing in the rooms of the four is a dead end once the boss is done', () => {
    for (const [d, bar] of [
      [BURNING_GLASS_BUILT, 'bg_dark_bar'],
      [HOURGLASS_BUILT, 'hg7_still_bar'],
      [MIRROR_STAIR_BUILT, 'ms_shade_bar'],
    ] as const) {
      const f = FIXTURES[`fixture.${bar}`]!;
      expect(f.flagGate, d.def.id).toMatch(/^cleared:boss\./);
    }
  });
});
