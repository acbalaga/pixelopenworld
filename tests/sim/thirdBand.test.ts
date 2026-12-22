import { describe, expect, it } from 'vitest';
import { STATUS_BALANCE as SB } from '../../src/content/balance/status';
import { TECHNIQUE_BALANCE as TB } from '../../src/content/balance/techniques';
import { ATTACKS } from '../../src/content/combat/attacks';
import { STATUSES } from '../../src/content/combat/statuses';
import { TECHNIQUE_LIST, TECHNIQUES } from '../../src/content/combat/techniques';
import { knowQuiet } from '../support/know';
import { createAvatar, feetAt } from '../../src/sim/avatar';
import { spawnCreature, spawnEnemy } from '../../src/sim/combat/enemy';
import { dealDamage, type HitInfo } from '../../src/sim/combat/fighter';
import { assign, knows } from '../../src/sim/combat/techniques';
import { lightAt } from '../../src/sim/combat/fieldLight';
import { thirdBandSystem } from '../../src/sim/combat/thirdBand';
import { equip, give } from '../../src/sim/items';
import type { Command } from '../../src/sim/kernel/commands';
import { setComp, spawn } from '../../src/sim/kernel/entities';
import type { SimEvent } from '../../src/sim/kernel/events';
import { Dir, type Direction } from '../../src/sim/kernel/fixed';
import { createDemoState, type SimState } from '../../src/sim/state';
import { applyStatus, hasStatus } from '../../src/sim/statuses';
import { stepWorld } from '../../src/sim/step';
import { spawnFixture } from '../../src/sim/systems/fixtures';

/**
 * The third technique band (POW-M8-09 part B, design/14 section 5): one test per rule the ticket
 * names, on the real sim.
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
/** Rank 30 in the technique's skill (its Trial passed), slotted in slot 1, pools full. */
function slot(r: Rig, id: string): void {
  const t = TECHNIQUES[id]!;
  const sk = r.s.entities.comps.skills[r.me]!;
  sk.points[t.skill] = 30;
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

describe('the third band in data', () => {
  it('has fifteen rank 30 techniques, one per skill with actives, each from its Trial', () => {
    const band = TECHNIQUE_LIST.filter((t) => t.band === 30);
    expect(band).toHaveLength(15);
    expect(new Set(band.map((t) => t.skill)).size).toBe(15);
    for (const t of band) {
      expect(t.source, t.id).toBe('trial');
      if (t.attack) expect(ATTACKS[t.attack], t.id).toBeDefined();
    }
    expect(band.filter((t) => t.kind === 'passive').map((t) => t.id)).toEqual([
      'technique.evasion_riposte',
    ]);
  });

  it('adds Bleeding, damage over time; the band tags its fixture links', () => {
    expect(STATUSES.bleeding.tickEffect?.damage).toBe(SB.bleeding.damage);
    expect(TECHNIQUES['technique.ember_fire_field']!.tags).toContain('light');
    expect(TECHNIQUES['technique.tide_bubble']!.tags).toContain('quench');
    expect(TECHNIQUES['technique.gale_cyclone']!.tags).toContain('calm');
  });

  it('is known at rank 30, not before', () => {
    const r = rig();
    const rend = TECHNIQUES['technique.blades_rend']!;
    const sk = r.s.entities.comps.skills[r.me]!;
    sk.awake.push('skill.blades');
    sk.points['skill.blades'] = 29;
    expect(knows(r.s, r.me, rend)).toBe(false);
    sk.points['skill.blades'] = 30;
    expect(knows(r.s, r.me, rend)).toBe(true);
  });
});

describe('Rend', () => {
  const bleedFor = (staggered: boolean): number => {
    const r = rig();
    wear(r, 'item.sword_rusty');
    slot(r, 'technique.blades_rend');
    const foe = foeAt(r, 18);
    if (staggered) r.s.entities.comps.fighter[foe]!.state = 'stagger';
    r.run(1, press);
    let at = -1;
    for (let i = 0; i < 20 && at < 0; i++) {
      r.run(1);
      if (hasStatus(r.s, foe, 'bleeding')) at = r.s.tick;
    }
    expect(at, 'bleeding').toBeGreaterThan(0);
    return untilOf(r, foe, 'bleeding') - at;
  };

  it('leaves Bleeding, and Bleeding lasts twice as long on a Staggered target', () => {
    const plain = bleedFor(false);
    const staggered = bleedFor(true);
    expect(plain).toBe(TB.rend.bleedTicks);
    expect(staggered).toBe(Math.floor((TB.rend.bleedTicks * TB.rend.staggeredPct) / 100));
  });

  it('Bleeding hurts over time', () => {
    const r = rig();
    const foe = foeAt(r, 30);
    applyStatus(r.s, foe, 'bleeding', r.me);
    const hp = r.s.entities.comps.pools[foe]!.hp;
    r.run(SB.bleeding.every * 3 + 1);
    expect(r.s.entities.comps.pools[foe]!.hp).toBeLessThan(hp);
  });
});

describe('Quake', () => {
  it('runs along a line, Dazes, and breaks a raised guard', () => {
    const r = rig();
    wear(r, 'item.maul_oak');
    slot(r, 'technique.heavy_quake');
    const near = foeAt(r, 30);
    const far = foeAt(r, 70);
    const g = r.s.entities.comps.fighter[near]!;
    g.guard = true;
    g.guardT = 999;
    g.aim = { x: -1, y: 0 };
    r.run(40, press);
    expect(ofType(r.events, 'guardBroken').some((e) => e.who === near)).toBe(true);
    expect(ofType(r.events, 'damageDealt').some((e) => e.dst === far)).toBe(true);
    expect(
      ofType(r.events, 'statusApplied').some((e) => e.id === near && e.status === 'dazed'),
    ).toBe(true);
  });
});

describe('Vault', () => {
  const vault = (
    block?: (r: Rig) => void,
  ): { moved: number; denied: boolean; hit: (id: number) => boolean; r: Rig } => {
    const r = rig();
    wear(r, 'item.spear_ash');
    slot(r, 'technique.polearms_vault');
    const before = px(r).x;
    block?.(r);
    r.run(30, press);
    return {
      moved: px(r).x - before,
      denied: ofType(r.events, 'denied').some((e) => e.reason === 'requires'),
      hit: (id) => ofType(r.events, 'damageDealt').some((e) => e.dst === id),
      r,
    };
  };

  it('leaps three tiles forward over a unit and lands in a sweep that strikes it', () => {
    let foe = -1;
    const res = vault((rr) => {
      foe = foeAt(rr, 20);
    });
    expect(res.moved).toBeGreaterThanOrEqual(TB.vault.px - 2);
    expect(res.denied).toBe(false);
    expect(res.hit(foe)).toBe(true);
  });

  it('refuses a leap over a wall, water or a gap, and spends nothing', () => {
    const tile = (v: number) => (r: Rig) => {
      const t = Math.floor((px(r).x + 24) / 16);
      solid = (tx) => (tx === t ? v : 0);
    };
    for (const [what, b] of [
      ['wall', tile(1)],
      ['water', tile(2)],
      [
        'gap',
        (r: Rig) => {
          const id = spawnFixture(r.s, 'fixture.stone_gap', 0, 0);
          const p = r.s.entities.comps.pos[id]!;
          const me = r.s.entities.comps.pos[r.me]!;
          p.x = me.x + 24 * 256;
          p.y = me.y;
          r.s.entities.comps.body[id]!.solid = true;
        },
      ],
    ] as const) {
      const res = vault(b);
      expect(res.moved, what).toBe(0);
      expect(res.denied, what).toBe(true);
    }
  });
});

describe('Pinning Shot', () => {
  it('roots what it hits', () => {
    const r = rig();
    wear(r, 'item.bow_short');
    slot(r, 'technique.archery_pinning');
    const foe = foeAt(r, 60);
    r.run(50, press);
    expect(hasStatus(r.s, foe, 'rooted')).toBe(true);
  });
});

describe('Counter Grip', () => {
  it('catches a melee blow inside its window: no damage, the attacker thrown and Dazed', () => {
    const r = rig();
    wear(r, 'item.wraps_cloth');
    slot(r, 'technique.unarmed_counter_grip');
    const foe = foeAt(r, 14);
    r.run(1, press);
    expect(hasStatus(r.s, r.me, 'gripping')).toBe(true);
    const hp = r.s.entities.comps.pools[r.me]!.hp;
    blow(r, foe, r.me);
    expect(r.s.entities.comps.pools[r.me]!.hp).toBe(hp);
    expect(ofType(r.s.events.list, 'caught')).toHaveLength(1);
    expect(r.s.entities.comps.knock[foe]).toBeTruthy();
    thirdBandSystem(r.s);
    expect(hasStatus(r.s, foe, 'dazed')).toBe(true);
    // One catch per stance.
    expect(hasStatus(r.s, r.me, 'gripping')).toBe(false);
  });

  it('lets a blow through once the window has passed, and never catches an arrow or a spell', () => {
    const r = rig();
    wear(r, 'item.wraps_cloth');
    slot(r, 'technique.unarmed_counter_grip');
    const foe = foeAt(r, 14);
    r.run(1, press);
    blow(r, foe, r.me, 'ember');
    expect(ofType(r.s.events.list, 'caught')).toHaveLength(0);
    r.run(TB.counterGrip.ticks + 2);
    expect(hasStatus(r.s, r.me, 'gripping')).toBe(false);
    const hp = r.s.entities.comps.pools[r.me]!.hp;
    blow(r, foe, r.me);
    expect(r.s.entities.comps.pools[r.me]!.hp).toBeLessThan(hp);
  });
});

describe('Reflect', () => {
  it('turns a projectile back at its source', () => {
    const r = rig();
    wear(r, 'item.shield_wood');
    slot(r, 'technique.shieldcraft_reflect');
    const foe = foeAt(r, 60);
    r.run(1, press);
    expect(hasStatus(r.s, r.me, 'reflecting')).toBe(true);
    const me = r.s.entities.comps.pos[r.me]!;
    const b = r.s.entities.comps.body[r.me]!;
    const bolt = spawn(r.s.entities);
    setComp(r.s.entities, bolt, 'pos', { x: me.x + 30 * 256, y: me.y - (b.h >> 1) });
    setComp(r.s.entities, bolt, 'projectile', {
      owner: foe,
      team: 1,
      vx: -4 * 256,
      vy: 0,
      ttl: 40,
      power: 10,
      mult: 100,
      stagger: 0,
      knock: 0,
      element: 'archery',
    });
    const hp = r.s.entities.comps.pools[r.me]!.hp;
    r.run(25);
    expect(ofType(r.events, 'reflected')).toHaveLength(1);
    expect(r.s.entities.comps.pools[r.me]!.hp).toBe(hp);
    expect(ofType(r.events, 'damageDealt').some((e) => e.dst === foe && e.src === r.me)).toBe(true);
  });
});

describe('Riposte', () => {
  it('makes the first attack within its window after a perfect dodge a crit, once', () => {
    const r = rig();
    const sk = r.s.entities.comps.skills[r.me]!;
    sk.points['skill.evasion'] = 30;
    sk.awake.push('skill.evasion');
    const foe = foeAt(r, 14);
    r.s.events.list.push({ type: 'perfectDodge', id: r.me, src: foe });
    thirdBandSystem(r.s);
    expect(hasStatus(r.s, r.me, 'riposte')).toBe(true);
    r.s.events.list.length = 0;
    blow(r, r.me, foe, 'blades');
    expect(ofType(r.s.events.list, 'damageDealt')[0]!.crit).toBe(true);
    expect(hasStatus(r.s, r.me, 'riposte')).toBe(false);
  });

  it('is gone once the window passes, and needs the technique known', () => {
    const r = rig();
    const sk = r.s.entities.comps.skills[r.me]!;
    sk.points['skill.evasion'] = 30;
    sk.awake.push('skill.evasion');
    applyStatus(r.s, r.me, 'riposte', r.me);
    r.run(TB.riposte.ticks + 2);
    expect(hasStatus(r.s, r.me, 'riposte')).toBe(false);
    sk.points['skill.evasion'] = 15;
    r.s.events.list.length = 0;
    r.s.events.list.push({ type: 'perfectDodge', id: r.me, src: 0 });
    thirdBandSystem(r.s);
    expect(hasStatus(r.s, r.me, 'riposte')).toBe(false);
  });
});

describe('Fire Field', () => {
  it('sets a circle of ground burning: Burning to anything in it, and light, until it ends', () => {
    const r = rig();
    slot(r, 'technique.ember_fire_field');
    const foe = foeAt(r, TB.fireField.ahead);
    r.run(SB.fireField.every * 2, press);
    expect(hasStatus(r.s, foe, 'burning')).toBe(true);
    const c = px(r, foe);
    expect(lightAt(r.s, { x: c.x, y: c.y - 6 })).toBe(true);
    r.run(TB.fireField.ticks + 2);
    expect(lightAt(r.s, { x: c.x, y: c.y - 6 })).toBe(false);
  });
});

describe('Bubble and Cyclone', () => {
  it('Bubble leaves the target Wet and Rooted', () => {
    const r = rig();
    slot(r, 'technique.tide_bubble');
    const foe = foeAt(r, 50);
    r.run(40, press);
    expect(hasStatus(r.s, foe, 'wet')).toBe(true);
    expect(
      ofType(r.events, 'statusApplied').some((e) => e.id === foe && e.status === 'rooted'),
    ).toBe(true);
  });

  it('Cyclone pulls a small unit to its center and leaves a large one where it stands', () => {
    const r = rig();
    slot(r, 'technique.gale_cyclone');
    const small = foeAt(r, 40);
    const big = foeAt(r, 0, 40);
    r.s.entities.comps.body[big]!.w = 40 * 256;
    const s0 = px(r, small);
    const b0 = px(r, big);
    r.run(40, press);
    const s1 = px(r, small);
    const b1 = px(r, big);
    const me = px(r);
    expect(Math.abs(s1.x - me.x)).toBeLessThan(Math.abs(s0.x - me.x));
    expect(b1).toEqual(b0);
  });
});

describe('Stoneskin', () => {
  it('absorbs the next two hits, then lets the third through, and slows its wearer', () => {
    const r = rig();
    slot(r, 'technique.stone_stoneskin');
    const foe = foeAt(r, 14);
    r.run(1, press);
    expect(hasStatus(r.s, r.me, 'stoneskin')).toBe(true);
    expect(STATUSES.stoneskin.mods).toContainEqual({
      stat: 'moveSpeed',
      pct: TB.stoneskin.speedPct,
    });
    const hp = r.s.entities.comps.pools[r.me]!.hp;
    blow(r, foe, r.me);
    blow(r, foe, r.me);
    expect(r.s.entities.comps.pools[r.me]!.hp).toBe(hp);
    expect(hasStatus(r.s, r.me, 'stoneskin')).toBe(false);
    blow(r, foe, r.me);
    expect(r.s.entities.comps.pools[r.me]!.hp).toBeLessThan(hp);
  });
});

describe('Cleanse', () => {
  it('removes Bleeding and the other harmful statuses, and heals a little', () => {
    const r = rig();
    slot(r, 'technique.mending_cleanse');
    for (const st of ['bleeding', 'burning', 'poisoned', 'rooted'] as const)
      applyStatus(r.s, r.me, st, -1);
    applyStatus(r.s, r.me, 'warded', r.me);
    const p = r.s.entities.comps.pools[r.me]!;
    p.hp = p.hpMax - 40;
    r.run(1, press);
    for (const st of ['bleeding', 'burning', 'poisoned', 'rooted'] as const)
      expect(hasStatus(r.s, r.me, st), st).toBe(false);
    expect(hasStatus(r.s, r.me, 'warded')).toBe(true);
    expect(p.hp).toBeGreaterThan(p.hpMax - 40);
  });
});

describe('Echo', () => {
  it('marks only a Hexed target, and its next damage lands again at half', () => {
    const r = rig();
    slot(r, 'technique.hexing_echo');
    const foe = foeAt(r, 30);
    r.s.entities.comps.fighter[r.me]!.lock = foe;
    r.run(1, press);
    expect(hasStatus(r.s, foe, 'echoed')).toBe(false);
    applyStatus(r.s, foe, 'hexed', r.me);
    r.s.entities.comps.fighter[r.me]!.cooldowns[1] = 0;
    full(r);
    r.run(1, press);
    expect(hasStatus(r.s, foe, 'echoed')).toBe(true);
    r.s.events.list.length = 0;
    blow(r, r.me, foe, 'blades');
    const first = ofType(r.s.events.list, 'damageDealt')[0]!.amount;
    thirdBandSystem(r.s);
    const echo = ofType(r.s.events.list, 'damageDealt').filter((e) => e.tag === 'echo');
    expect(echo).toHaveLength(1);
    expect(echo[0]!.amount).toBe(Math.max(1, Math.floor((first * TB.echo.pct) / 100)));
    expect(hasStatus(r.s, foe, 'echoed')).toBe(false);
  });
});

describe('Pickpocket', () => {
  it('from Hide, rolls an unaware creature once, and never twice', () => {
    const r = rig();
    slot(r, 'technique.stealth_pickpocket');
    const foe = foeAt(r, 14, 0, true);
    const ai = r.s.entities.comps.ai[foe]!;
    ai.calmUntil = r.s.worldTick + 10_000;
    // Not hidden: refused.
    r.run(1, press);
    expect(ofType(r.events, 'pickpocketed')).toHaveLength(0);
    applyStatus(r.s, r.me, 'hidden', r.me);
    r.s.entities.comps.fighter[r.me]!.cooldowns[1] = 0;
    r.run(1, press);
    expect(ofType(r.events, 'pickpocketed')).toHaveLength(1);
    expect(ai.picked).toBe(true);
    expect(r.s.ledger.picks?.['creature.mossling']).toBe(1);
    r.s.entities.comps.fighter[r.me]!.cooldowns[1] = 0;
    applyStatus(r.s, r.me, 'hidden', r.me);
    r.run(1, press);
    expect(ofType(r.events, 'pickpocketed')).toHaveLength(1);
    expect(r.s.ledger.picks?.['creature.mossling']).toBe(1);
  });
});
