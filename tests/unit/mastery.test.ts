import { describe, expect, it } from 'vitest';
import { T75 } from '../../src/content/balance/techniques75';
import { ATTACKS } from '../../src/content/combat/attacks';
import { TECHNIQUE_LIST, TECHNIQUES } from '../../src/content/combat/techniques';
import { MASTERY, TECHNIQUES_75 } from '../../src/content/combat/techniques75';
import { SKILLS } from '../../src/content/skills';
import { TECHNIQUE_STRINGS } from '../../src/content/strings/techniques';
import { calloutFor } from '../../src/ui/combat/callout';
import { knowQuiet } from '../support/know';
import { createAvatar, feetAt } from '../../src/sim/avatar';
import { spawnCreature, spawnEnemy } from '../../src/sim/combat/enemy';
import { dealDamage, type HitInfo } from '../../src/sim/combat/fighter';
import { mastered } from '../../src/sim/combat/knowledge';
import { gatehouseAt } from '../../src/sim/combat/masteryMarks';
import { assign, knows } from '../../src/sim/combat/techniques';
import { trackFight } from '../../src/sim/fight';
import { equip, give, unequip } from '../../src/sim/items';
import type { Command } from '../../src/sim/kernel/commands';
import { isAlive, setComp, spawn } from '../../src/sim/kernel/entities';
import { emit, type SimEvent } from '../../src/sim/kernel/events';
import { masterySystem } from '../../src/sim/combat/mastery';
import { Dir, type Direction } from '../../src/sim/kernel/fixed';
import { quiverOf } from '../../src/sim/quiver';
import { createDemoState, type SimState } from '../../src/sim/state';
import { applyStatus, hasStatus } from '../../src/sim/statuses';
import { stepWorld } from '../../src/sim/step';

/**
 * The rank 75 techniques of a fight (POW-M9-10B, design/16 section 5): one test per rule, on the
 * real sim. Those that work by themselves outside a fight are in `masteryCrafts.test.ts`.
 */

let solid: (tx: number, ty: number) => number = () => 0;
const WORLD = {
  solidAt: (tx: number, ty: number): number =>
    tx < 0 || ty < 0 || tx > 60 || ty > 60 ? 1 : solid(tx, ty),
};

interface Rig {
  s: SimState;
  me: number;
  events: SimEvent[];
  run: (n: number, ...cmds: Command[]) => void;
}

function rig(): Rig {
  solid = () => 0;
  const s = createDemoState(7, 0, 'slice');
  s.world = WORLD;
  const me = createAvatar(s, feetAt(20, 20).x, feetAt(20, 20).y);
  knowQuiet(s, me);
  const events: SimEvent[] = [];
  const tick = (...cmds: Command[]): void => {
    stepWorld(s, me, { commands: cmds });
    events.push(...s.events.list);
  };
  const run = (n: number, ...cmds: Command[]): void => {
    for (let i = 0; i < n; i++) tick(...(i === 0 ? cmds : []));
  };
  tick({ type: 'scheme', scheme: 'classic' });
  run(2, { type: 'move', dir: Dir.E as Direction });
  run(3, { type: 'move', dir: null });
  events.length = 0;
  return { s, me, events, run };
}

const ofType = <T extends SimEvent['type']>(evs: SimEvent[], t: T) =>
  evs.filter((e): e is Extract<SimEvent, { type: T }> => e.type === t);
const px = (r: Rig, id = r.me) => ({
  x: Math.round(r.s.entities.comps.pos[id]!.x / 256),
  y: Math.round(r.s.entities.comps.pos[id]!.y / 256),
});
function wear(r: Rig, item: string): void {
  const inv = r.s.entities.comps.inventory[r.me]!;
  if (!inv.slots.some((x) => x?.item === item)) give(r.s, r.me, item, 1, 'start');
  equip(
    r.s,
    r.me,
    inv.slots.findIndex((x) => x?.item === item),
  );
}
/** Rank 75 in the technique's skill (its Trial passed), slotted in slot 1, pools full. */
function slot(r: Rig, id: string): void {
  const t = TECHNIQUES[id]!;
  const sk = r.s.entities.comps.skills[r.me]!;
  sk.points[t.skill] = 75;
  if (!sk.awake.includes(t.skill)) sk.awake.push(t.skill);
  expect(assign(r.s, r.me, 1, id), id).toBe(true);
  full(r);
}
const full = (r: Rig): void => {
  const p = r.s.entities.comps.pools[r.me]!;
  p.sta = p.staMax;
  p.foc = p.focMax;
};
const press: Command = { type: 'technique', slot: 1, phase: 'press', aim: null };
/** A parked creature `dx` px east of the avatar: no AI, so it neither wanders nor fights back. */
function foeAt(r: Rig, dx: number, dy = 0, keepAi = false): number {
  const p = px(r);
  const foe = keepAi
    ? spawnCreature(r.s, 'creature.mossling', p.x + dx, p.y + dy)
    : spawnEnemy(r.s, 'creature.mossling', p.x + dx, p.y + dy);
  r.s.entities.comps.pools[foe]!.hp = 5000;
  r.s.entities.comps.pools[foe]!.hpMax = 5000;
  return foe;
}
/** A creature's blow on `dst`, struck from `src`. */
function blow(r: Rig, src: number, dst: number, tag = 'creature'): void {
  const from = px(r, src);
  const h: HitInfo = {
    src,
    from: { x: from.x, y: from.y - 6 },
    power: 10,
    rank: 0,
    mult: 100,
    stagger: 0,
    knock: 0,
    element: 100,
    heavy: false,
    tag,
  };
  dealDamage(r.s, dst, h);
}
const untilOf = (r: Rig, id: number, status: string): number =>
  (r.s.entities.comps.statuses[id] ?? []).find((s) => s.id === status)?.until ?? -1;

const clouds = (r: Rig, kind: string): number =>
  r.s.entities.comps.cloud.filter((c) => c?.kind === kind).length;
const hp = (r: Rig, id: number): number => r.s.entities.comps.pools[id]!.hp;

describe('the rank 75 band in data', () => {
  it('has one technique for each of the 36 skills, each from its Trial', () => {
    const band = TECHNIQUE_LIST.filter((t) => t.band === 75);
    expect(band).toHaveLength(36);
    expect(Object.keys(MASTERY).sort()).toEqual(Object.keys(SKILLS).sort());
    for (const t of TECHNIQUES_75) {
      expect(t.source, t.id).toBe('trial');
      if (t.attack) expect(ATTACKS[t.attack], t.id).toBeDefined();
      expect(TECHNIQUE_STRINGS[t.nameKey]!.length, t.id).toBeLessThanOrEqual(20);
      expect(TECHNIQUE_STRINGS[t.descKey], t.id).toBeTruthy();
    }
    expect(band.filter((t) => t.kind === 'active')).toHaveLength(14);
  });

  it('is known at rank 75, not before', () => {
    const r = rig();
    const sk = r.s.entities.comps.skills[r.me]!;
    sk.awake.push('skill.gale');
    sk.points['skill.gale'] = 74;
    expect(knows(r.s, r.me, TECHNIQUES['technique.gale_skystep']!)).toBe(false);
    expect(mastered(r.s, r.me, 'skill.gale')).toBe(false);
    sk.points['skill.gale'] = 75;
    expect(knows(r.s, r.me, TECHNIQUES['technique.gale_skystep']!)).toBe(true);
    expect(mastered(r.s, r.me, 'skill.gale')).toBe(true);
  });
});

describe('Thousand Cuts', () => {
  const cuts = (r: Rig): number =>
    ofType(r.events, 'attackStarted').filter((e) => e.attack === 'technique.blades_thousand_cuts')
      .length;

  it('goes on cutting while Stamina lasts and a foe is near', () => {
    const r = rig();
    wear(r, 'item.sword_rusty');
    foeAt(r, 20);
    slot(r, 'technique.blades_thousand_cuts');
    r.run(200, press);
    expect(cuts(r)).toBeGreaterThan(4);
    expect(r.s.entities.comps.pools[r.me]!.sta).toBeLessThan(
      r.s.entities.comps.pools[r.me]!.staMax,
    );
    expect(hasStatus(r.s, r.me, 'cutting')).toBe(false);
  });

  it('stops at a blow, and with nobody near', () => {
    const r = rig();
    wear(r, 'item.sword_rusty');
    const foe = foeAt(r, 20);
    slot(r, 'technique.blades_thousand_cuts');
    r.run(12, press);
    blow(r, foe, r.me);
    r.run(2);
    expect(hasStatus(r.s, r.me, 'cutting')).toBe(false);
    const alone = rig();
    wear(alone, 'item.sword_rusty');
    slot(alone, 'technique.blades_thousand_cuts');
    alone.run(60, press);
    expect(cuts(alone)).toBe(1);
  });
});

describe('Fault Line', () => {
  it('runs out ahead and hits every foe in the line', () => {
    const r = rig();
    wear(r, 'item.maul_iron');
    const near = foeAt(r, 24);
    const far = foeAt(r, 70);
    const aside = foeAt(r, 24, 50);
    slot(r, 'technique.heavy_fault_line');
    r.run(60, press);
    expect(hp(r, near)).toBeLessThan(5000);
    expect(hp(r, far)).toBeLessThan(5000);
    expect(hp(r, aside)).toBe(5000);
  });
});

describe('Hold the Line', () => {
  it('turns a blow back on whoever strikes, once, and a step lifts the point', () => {
    const r = rig();
    wear(r, 'item.spear_iron');
    const foe = foeAt(r, 20);
    slot(r, 'technique.polearms_hold_the_line');
    r.run(3, press);
    const mine = hp(r, r.me);
    blow(r, foe, r.me);
    masterySystem(r.s);
    expect(hp(r, r.me)).toBe(mine);
    expect(hp(r, foe)).toBeLessThan(5000);
    const moved = rig();
    wear(moved, 'item.spear_iron');
    slot(moved, 'technique.polearms_hold_the_line');
    moved.run(3, press);
    expect(hasStatus(moved.s, moved.me, 'planted')).toBe(true);
    moved.run(4, { type: 'move', dir: Dir.E as Direction });
    expect(hasStatus(moved.s, moved.me, 'planted')).toBe(false);
  });
});

describe('Arrowfall', () => {
  it('rains on a circle for three seconds and uses arrows', () => {
    const r = rig();
    give(r.s, r.me, 'item.arrow_t0', 20, 'start');
    wear(r, 'item.bow_short');
    const foe = foeAt(r, 90);
    const before = quiverOf(r.s, r.me)!.n[0]!;
    slot(r, 'technique.archery_arrowfall');
    r.run(20, press);
    expect(clouds(r, 'arrowfall')).toBe(1);
    expect(quiverOf(r.s, r.me)!.n[0]).toBe(before - T75.arrowfall.arrows);
    r.run(100);
    expect(clouds(r, 'arrowfall')).toBe(0);
    const hits = ofType(r.events, 'damageDealt').filter((e) => e.dst === foe).length;
    expect(hits).toBeGreaterThanOrEqual(5);
  });
});

describe('Open Hand', () => {
  it('needs a foe in reach, and throws it into the next one', () => {
    const none = rig();
    unequip(none.s, none.me, 'main');
    slot(none, 'technique.unarmed_open_hand');
    none.run(2, press);
    expect(ofType(none.events, 'techniqueUsed')).toHaveLength(0);
    const r = rig();
    const a = foeAt(r, 18);
    const b = foeAt(r, 70);
    const was = px(r, a).x;
    unequip(r.s, r.me, 'main');
    slot(r, 'technique.unarmed_open_hand');
    r.run(20, press);
    expect(hp(r, a)).toBeLessThan(5000);
    expect(hp(r, b)).toBeLessThan(5000);
    expect(px(r, a).x).toBeGreaterThan(was + 20);
  });
});

describe('Gatehouse', () => {
  it('stands ahead for four seconds and stops bolts there', () => {
    const r = rig();
    wear(r, 'item.sword_rusty');
    wear(r, 'item.shield_wood');
    slot(r, 'technique.shieldcraft_gatehouse');
    r.run(3, press);
    const me = px(r);
    expect(gatehouseAt(r.s, { x: me.x + 30, y: me.y - 6 })).toBe(true);
    expect(gatehouseAt(r.s, { x: me.x + 90, y: me.y - 6 })).toBe(false);
    r.run(T75.gatehouse.ticks + 2);
    expect(clouds(r, 'gatehouse')).toBe(0);
  });
});

describe('Afterimage', () => {
  it('a dodge leaves a double that small foes go for, and not again at once', () => {
    const r = rig();
    const sk = r.s.entities.comps.skills[r.me]!;
    sk.awake.push('skill.evasion');
    sk.points['skill.evasion'] = 75;
    const foe = foeAt(r, 40, 0, true);
    r.s.entities.comps.ai[foe]!.target = r.me;
    r.s.entities.comps.ai[foe]!.state = 'approach';
    r.run(2, { type: 'dodge', dir: Dir.W as Direction });
    expect(clouds(r, 'double')).toBe(1);
    expect(r.s.mastery?.double?.ids).toEqual([foe]);
    r.run(T75.afterimage.ticks + 2);
    expect(r.s.mastery?.double).toBeUndefined();
    full(r);
    r.run(3, { type: 'dodge', dir: Dir.E as Direction });
    expect(clouds(r, 'double')).toBe(0);
  });
});

describe('Falling Star', () => {
  it('lands after a moment, hits hard and leaves fire', () => {
    const r = rig();
    const foe = foeAt(r, 70);
    slot(r, 'technique.ember_falling_star');
    r.run(6, press);
    expect(clouds(r, 'star')).toBe(1);
    expect(hp(r, foe)).toBe(5000);
    r.run(T75.star.fallTicks);
    expect(hp(r, foe)).toBeLessThan(5000);
    expect(clouds(r, 'fire')).toBe(1);
  });
});

describe('Spring Tide', () => {
  it('goes out all round, and puts out fire', () => {
    const r = rig();
    const a = foeAt(r, 40);
    const b = foeAt(r, -40);
    const p = px(r);
    const fire = spawn(r.s.entities);
    setComp(r.s.entities, fire, 'pos', { x: (p.x + 30) * 256, y: p.y * 256 });
    setComp(r.s.entities, fire, 'cloud', { kind: 'fire', until: 9000, radius: 20, src: a });
    applyStatus(r.s, r.me, 'burning', a);
    slot(r, 'technique.tide_spring_tide');
    r.run(40, press);
    expect(hp(r, a)).toBeLessThan(5000);
    expect(hp(r, b)).toBeLessThan(5000);
    expect(clouds(r, 'fire')).toBe(0);
    expect(hasStatus(r.s, r.me, 'burning')).toBe(false);
  });
});

describe('Skystep', () => {
  it('leaps up to four tiles, three in a row, then rests', () => {
    const r = rig();
    slot(r, 'technique.gale_skystep');
    const xs = [px(r).x];
    for (let i = 0; i < 4; i++) {
      full(r);
      r.run(12, press);
      xs.push(px(r).x);
    }
    expect(xs.slice(1, 4).map((x, i) => x - xs[i]!)).toEqual([64, 64, 64]);
    expect(xs[4]).toBe(xs[3]);
  });

  it('crosses a gap, and never a wall', () => {
    const gap = rig();
    solid = (x) => (x === 21 || x === 22 ? 2 : 0);
    slot(gap, 'technique.gale_skystep');
    const x0 = px(gap).x;
    gap.run(6, press);
    expect(px(gap).x).toBeGreaterThan(x0 + 40);
    const wall = rig();
    solid = (x) => (x === 21 ? 1 : 0);
    slot(wall, 'technique.gale_skystep');
    const w0 = px(wall).x;
    wall.run(6, press);
    expect(px(wall).x).toBe(w0);
  });
});

describe('Standing Stones', () => {
  it('raises four, a blow bursts one over the foes near it, and the rest go in time', () => {
    const r = rig();
    slot(r, 'technique.stone_standing_stones');
    r.run(3, press);
    const up = (): number =>
      r.s.entities.comps.fixture.filter((f) => f?.kind === 'fixture.standing_stone').length;
    expect(up()).toBe(4);
    const foe = foeAt(r, 34, -24);
    wear(r, 'item.sword_rusty');
    r.run(5, { type: 'move', dir: Dir.NE as Direction });
    r.run(1, { type: 'move', dir: null });
    r.run(20, { type: 'attack' });
    expect(up()).toBeLessThan(4);
    expect(ofType(r.events, 'mastery').some((e) => e.what === 'stone')).toBe(true);
    expect(hp(r, foe)).toBeLessThan(5000);
    r.run(T75.stones.ticks + 60);
    expect(up()).toBe(0);
  });
});

describe('Second Breath', () => {
  it('a blow that would fell you leaves 1 Health, once', () => {
    const r = rig();
    const foe = foeAt(r, 20);
    slot(r, 'technique.mending_second_breath');
    r.run(3, press);
    expect(hasStatus(r.s, r.me, 'second_breath')).toBe(true);
    r.s.entities.comps.pools[r.me]!.hp = 5;
    blow(r, foe, r.me);
    r.run(1);
    expect(hp(r, r.me)).toBeGreaterThanOrEqual(1);
    expect(hasStatus(r.s, r.me, 'second_breath')).toBe(false);
    const said = calloutFor(r.s, r.me, { type: 'secondBreath', who: r.me });
    expect(said?.text).toBe('Second Breath');
  });
});

describe('Borrowed Shadow', () => {
  it('needs a creature beaten first, then calls its shadow to fight for you a while', () => {
    const r = rig();
    slot(r, 'technique.hexing_borrowed_shadow');
    r.run(2, press);
    expect(r.s.mastery?.shadow).toBeUndefined();
    emit(r.s.events, { type: 'killed', src: r.me, dst: -1, kind: 'creature.mossling' } as SimEvent);
    masterySystem(r.s);
    r.s.events.list.length = 0;
    const foe = foeAt(r, 40, 0, true);
    r.run(2, press);
    const sh = r.s.mastery!.shadow!;
    expect(sh.kind).toBe('creature.mossling');
    expect(r.s.entities.comps.fighter[sh.ent]!.team).toBe(0);
    r.run(240);
    expect(ofType(r.events, 'damageDealt').some((e) => e.src === sh.ent && e.dst === foe)).toBe(
      true,
    );
    r.run(T75.shadow.ticks);
    expect(r.s.mastery?.shadow).toBeUndefined();
    expect(isAlive(r.s.entities, sh.ent)).toBe(false);
  });
});

describe('Vanish', () => {
  it('hides you in the middle of a fight, once in each', () => {
    const calm = rig();
    slot(calm, 'technique.stealth_vanish');
    calm.run(2, press);
    expect(hasStatus(calm.s, calm.me, 'hidden')).toBe(false);
    const r = rig();
    const foe = foeAt(r, 40, 0, true);
    slot(r, 'technique.stealth_vanish');
    r.s.entities.comps.ai[foe]!.target = r.me;
    r.s.entities.comps.ai[foe]!.state = 'approach';
    blow(r, foe, r.me);
    trackFight(r.s, r.me);
    r.run(20);
    r.run(1, press);
    expect(hasStatus(r.s, r.me, 'hidden')).toBe(true);
    expect(r.s.entities.comps.ai[foe]!.target).not.toBe(r.me);
    expect(ofType(r.events, 'techniqueUsed')).toHaveLength(1);
  });
});

describe('The Whole Room', () => {
  it('lifts the party when it ends', () => {
    const r = rig();
    slot(r, 'technique.performance_whole_room');
    r.run(110, press);
    expect(hasStatus(r.s, r.me, 'encore')).toBe(true);
    expect(untilOf(r, r.me, 'encore') - r.s.tick).toBeLessThanOrEqual(T75.room.ticks);
  });
});
