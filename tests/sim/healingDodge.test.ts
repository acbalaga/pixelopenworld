import { describe, expect, it } from 'vitest';
import { COMBAT as C } from '../../src/content/balance/combat';
import { createAvatar, feetAt } from '../../src/sim/avatar';
import { spawnCreature } from '../../src/sim/combat/enemy';
import { dealDamage } from '../../src/sim/combat/fighter';
import { countItem, give, mealWait } from '../../src/sim/items';
import type { Command } from '../../src/sim/kernel/commands';
import type { EntityId } from '../../src/sim/kernel/entities';
import type { SimEvent } from '../../src/sim/kernel/events';
import { createDemoState, serializeState, type SimState } from '../../src/sim/state';
import { stepWorld } from '../../src/sim/step';
import { decide, newTacticsMemory } from '../../src/sim/tactics/decide';
import { knowQuiet } from '../support/know';

/** One meal every 3 seconds in a fight, and a perfect dodge that has to be late (POW-M8-23). */
const BREAD = 'item.dish_bread';
const POTION = 'item.potion_focus';
const OPEN = { solidAt: (x: number, y: number): number => (x < 0 || y < 0 || x > 90 ? 1 : 0) };

interface Rig {
  s: SimState;
  me: EntityId;
  foe: EntityId;
  tick: (...c: Command[]) => SimEvent[];
  use: (item: string) => SimEvent[];
  have: (item: string) => number;
  hit: (power?: number) => void;
  /** Puts the avatar in a fight, as a blow this tick would. */
  fighting: () => void;
}

function rig(): Rig {
  const s = createDemoState(7, 0, 'slice');
  s.weatherOverride = 'clear';
  s.world = OPEN;
  const f = feetAt(40, 40);
  const me = createAvatar(s, f.x, f.y, 'P');
  const inv = s.entities.comps.inventory[me]!;
  inv.slots = inv.slots.map(() => null);
  give(s, me, BREAD, 5, 'start');
  give(s, me, POTION, 5, 'start');
  const foe = spawnCreature(s, 'creature.training_dummy', 40 * 16 + 200, 40 * 16, -1);
  const tick = (...commands: Command[]): SimEvent[] => {
    stepWorld(s, me, { commands, worldTick: s.tick + 1 });
    return s.events.list.slice();
  };
  tick({ type: 'scheme', scheme: 'classic' });
  return {
    s,
    me,
    foe,
    tick,
    use: (item) => tick({ type: 'use', slot: inv.slots.findIndex((x) => x?.item === item) }),
    have: (item) => countItem(inv, item),
    fighting: () => {
      s.entities.comps.skills[me]!.fight.last = s.tick;
    },
    hit: (power = 5) =>
      dealDamage(s, me, {
        src: foe,
        from: { x: 0, y: 0 },
        power,
        rank: 0,
        mult: 100,
        stagger: 0,
        knock: 0,
        element: 100,
        heavy: false,
        tag: 'creature',
      }),
  };
}
const denied = (e: SimEvent[]): boolean =>
  e.some((x) => x.type === 'denied' && x.reason === 'meal');

describe('one meal every 3 seconds in a fight', () => {
  it('a second bite waits, is not used up, and says so', () => {
    const r = rig();
    r.fighting();
    r.use(BREAD);
    expect(r.have(BREAD)).toBe(4);
    expect(denied(r.use(BREAD))).toBe(true);
    expect(r.have(BREAD)).toBe(4);
    for (let i = 0; i < C.mealGap; i++) r.tick();
    expect(denied(r.use(BREAD))).toBe(false);
    expect(r.have(BREAD)).toBe(3);
  });

  it('food and potions share the wait', () => {
    const r = rig();
    r.fighting();
    r.use(BREAD);
    expect(denied(r.use(POTION))).toBe(true);
    expect(r.have(POTION)).toBe(5);
  });

  it('outside a fight there is no wait', () => {
    const r = rig();
    for (let i = 0; i < 4; i++) expect(denied(r.use(BREAD))).toBe(false);
    expect(r.have(BREAD)).toBe(1);
  });

  it('a meal just before a fight counts', () => {
    const r = rig();
    r.use(BREAD);
    r.fighting();
    expect(mealWait(r.s, r.me)).toBeGreaterThan(0);
  });

  it('neither timer is part of a save', () => {
    const r = rig();
    r.use(BREAD);
    r.tick({ type: 'dodge', dir: 6 });
    expect(r.s.ate).toBeDefined();
    expect(r.s.dodgeSpent).toBeDefined();
    const text = serializeState(r.s);
    r.s.ate = undefined;
    r.s.dodgeSpent = undefined;
    expect(serializeState(r.s)).toBe(text);
  });

  it('Tactics skips its eat rule while the last meal goes down', () => {
    const r = rig();
    r.fighting();
    r.use(BREAD);
    for (let i = 0; i < 40; i++) r.tick();
    r.fighting();
    const rules = [{ when: 'always', act: 'eat' }] as const;
    const uses = (): boolean =>
      decide(r.s, r.me, rules, newTacticsMemory(1)).some((c) => c.type === 'use');
    expect(uses()).toBe(false);
    for (let i = 0; i < C.mealGap; i++) r.tick();
    expect(uses()).toBe(true);
  });
});

describe('the perfect dodge', () => {
  /** Dodges, waits `late` ticks, takes a blow. */
  function dodgeThen(
    late: number,
    light = false,
  ): { perfect: boolean; hurt: boolean; back: number } {
    const r = rig();
    if (light) knowQuiet(r.s, r.me, ['technique.evasion_light_feet']);
    const p = r.s.entities.comps.pools[r.me]!;
    r.tick({ type: 'dodge', dir: 6 });
    for (let i = 0; i < late; i++) r.tick();
    const [hp, sta] = [p.hp, p.sta];
    r.s.events.list.length = 0;
    r.hit();
    return {
      perfect: r.s.events.list.some((e) => e.type === 'perfectDodge'),
      hurt: p.hp < hp,
      back: p.sta - sta,
    };
  }

  it('is a late one: an early dodge still avoids the blow, but earns nothing', () => {
    // The cover runs out on the last of its ticks, so the last blow it stops is at iframes - 2.
    expect(C.dodge.perfectWindow).toBeLessThan(C.dodge.iframes - 2);
    const early = dodgeThen(C.dodge.iframes - 2);
    expect(early).toEqual({ perfect: false, hurt: false, back: 0 });
    expect(dodgeThen(1).perfect).toBe(true);
    expect(dodgeThen(C.dodge.iframes + 1).hurt).toBe(true);
  });

  it('gives its Stamina back', () => {
    expect(dodgeThen(1).back).toBe(C.dodge.cost);
  });

  it('gives it back once, however many blows it slips', () => {
    const r = rig();
    const p = r.s.entities.comps.pools[r.me]!;
    r.tick({ type: 'dodge', dir: 6 });
    const sta = p.sta;
    r.hit();
    r.hit();
    r.hit();
    expect(p.sta - sta).toBe(C.dodge.cost);
  });

  it('Light Feet makes the whole of the base cover perfect', () => {
    expect(dodgeThen(C.dodge.iframes - 2, true).perfect).toBe(true);
  });
});
