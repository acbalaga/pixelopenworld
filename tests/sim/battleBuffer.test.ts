import { describe, expect, it } from 'vitest';
import { COMBAT as C } from '../../src/content/balance/combat';
import { ATTACKS, WEAPONS } from '../../src/content/combat/attacks';
import { createAvatar, feetAt } from '../../src/sim/avatar';
import { spawnCreature } from '../../src/sim/combat/enemy';
import type { Command } from '../../src/sim/kernel/commands';
import type { EntityId } from '../../src/sim/kernel/entities';
import type { SimEvent } from '../../src/sim/kernel/events';
import { SUBPX } from '../../src/sim/kernel/fixed';
import { createDemoState, serializeState, type SimState } from '../../src/sim/state';
import { stepWorld } from '../../src/sim/step';
import { knowQuiet } from '../support/know';

/** Presses made while the body is busy wait for their moment (POW-M8-21, `src/sim/combat/buffer.ts`). */
const OPEN = { solidAt: (x: number, y: number): number => (x < 0 || y < 0 || x > 90 ? 1 : 0) };

function rig(scheme: 'flow' | 'classic'): {
  s: SimState;
  me: EntityId;
  tick: (...c: Command[]) => SimEvent[];
} {
  const s = createDemoState(7, 0, 'slice');
  s.weatherOverride = 'clear';
  s.world = OPEN;
  const f = feetAt(30, 30);
  const me = createAvatar(s, f.x, f.y, 'P');
  knowQuiet(s, me);
  const id = spawnCreature(s, 'creature.training_dummy', 30 * 16 + 24, 30 * 16 + 14, -1);
  const tick = (...commands: Command[]): SimEvent[] => {
    stepWorld(s, me, { commands, worldTick: s.tick + 1 });
    return s.events.list.slice();
  };
  tick({ type: 'scheme', scheme });
  tick({ type: 'move', dir: 2 });
  tick({ type: 'move', dir: null });
  const p = s.entities.comps.pos[id]!;
  tick({ type: 'lock', x: p.x / SUBPX, y: p.y / SUBPX - 4 });
  s.entities.comps.fighter[me]!.slots[1] = 'technique.blades_lunge';
  return { s, me, tick };
}
const press: Command = { type: 'technique', slot: 1, phase: 'press', aim: null };

describe('a technique pressed mid-swing', () => {
  for (const scheme of ['flow', 'classic'] as const)
    it(`fires in ${scheme} at whatever tick of the swing it is pressed`, () => {
      const swing: Command[] = scheme === 'classic' ? [{ type: 'attack' }] : [];
      for (let off = 0; off < 30; off++) {
        const { me, tick } = rig(scheme);
        for (let i = 0; i < 20 + off; i++) tick(...swing);
        let used = tick(press).filter((e) => e.type === 'techniqueUsed' && e.who === me).length;
        for (let i = 0; i < C.pressHold; i++)
          used += tick(...swing).filter((e) => e.type === 'techniqueUsed' && e.who === me).length;
        expect(used, `offset ${off}`).toBe(1);
      }
    });
  it('lets the swing land first: pressing never costs the blow under way', () => {
    const { s, me, tick } = rig('classic');
    tick({ type: 'attack' });
    const f = s.entities.comps.fighter[me]!;
    expect(f.state).toBe('attack');
    const seen: SimEvent[] = [...tick(press)];
    for (let i = 0; i < C.pressHold; i++) seen.push(...tick());
    const hit = seen.findIndex((e) => e.type === 'damageDealt' && e.src === me);
    const used = seen.findIndex((e) => e.type === 'techniqueUsed');
    expect(hit).toBeGreaterThanOrEqual(0);
    expect(used).toBeGreaterThan(hit);
  });
  it('is forgotten after a moment, and only the newest press waits', () => {
    const { s, me, tick } = rig('classic');
    const f = s.entities.comps.fighter[me]!;
    f.cooldowns[1] = C.pressEarly + 3;
    expect(tick(press)).toContainEqual({ type: 'denied', id: me, reason: 'cooldown' });
    expect(s.held).toBeUndefined();
    tick({ type: 'attack' });
    tick(press);
    tick({ type: 'technique', slot: 0, phase: 'press', aim: null });
    expect(s.held?.c).toMatchObject({ type: 'technique', slot: 0 });
    f.hitstop = C.pressHold + 5;
    for (let i = 0; i < C.pressHold + 8; i++) tick();
    expect(s.held).toBeUndefined();
  });
  it('waits out the last moment of a cooldown', () => {
    const { s, me, tick } = rig('classic');
    s.entities.comps.fighter[me]!.cooldowns[1] = 5;
    const seen = [...tick(press)];
    for (let i = 0; i < 8; i++) seen.push(...tick());
    expect(seen.some((e) => e.type === 'denied')).toBe(false);
    expect(seen.some((e) => e.type === 'techniqueUsed')).toBe(true);
  });
  it('is not part of a save', () => {
    const { s, tick } = rig('classic');
    tick({ type: 'attack' });
    tick(press);
    expect(s.held).toBeDefined();
    const text = serializeState(s);
    s.held = undefined;
    expect(serializeState(s)).toBe(text);
  });
});

describe('a tap on a technique with a target locked', () => {
  it('goes to the target, wherever the stick points', () => {
    const { s, me, tick } = rig('classic');
    // The dummy stands east. The stick is held west as the tap lands.
    const seen = [...tick({ type: 'technique', slot: 1, phase: 'press', aim: 6 })];
    expect(s.entities.comps.fighter[me]!.aim.x).toBeGreaterThan(0);
    for (let i = 0; i < 12; i++) seen.push(...tick());
    expect(seen.some((e) => e.type === 'damageDealt' && e.src === me)).toBe(true);
  });
  it('a held button still aims with the stick', () => {
    const { s, me, tick } = rig('classic');
    tick({ type: 'technique', slot: 1, phase: 'aim', aim: 6 });
    if (s.entities.comps.fighter[me]!.aiming === 1)
      tick({ type: 'technique', slot: 1, phase: 'release', aim: 6 });
    expect(s.entities.comps.fighter[me]!.aim.x).toBeLessThan(0);
  });
  it('an aimed release that has to wait keeps its direction', () => {
    const { s, me, tick } = rig('classic');
    const f = s.entities.comps.fighter[me]!;
    tick({ type: 'attack' });
    tick({ type: 'technique', slot: 1, phase: 'aim', aim: 6 });
    if (f.aiming === 1) tick({ type: 'technique', slot: 1, phase: 'release', aim: 6 });
    expect(s.held?.c).toMatchObject({ aim: 6 });
    for (let i = 0; i < C.pressHold && f.casting === null; i++) tick();
    expect(f.casting).toBe('technique.blades_lunge');
    expect(f.aim.x).toBeLessThan(0);
  });
});

describe('a dodge pressed while reeling', () => {
  it('comes out as soon as the stun ends', () => {
    const { s, me, tick } = rig('classic');
    const f = s.entities.comps.fighter[me]!;
    f.state = 'hurt';
    f.t = 0;
    const seen = [...tick({ type: 'dodge', dir: 6 })];
    expect(seen.some((e) => e.type === 'dodgeStarted')).toBe(false);
    for (let i = 0; i < C.hurtTicks.player + 1; i++) seen.push(...tick());
    expect(seen.filter((e) => e.type === 'dodgeStarted')).toHaveLength(1);
  });
});

describe('a dodge pressed mid-dodge', () => {
  it('is a mash, and never queues a second roll', () => {
    const { me, tick } = rig('classic');
    const seen: SimEvent[] = [];
    for (let i = 0; i < 6; i++) seen.push(...tick({ type: 'dodge', dir: 6 }));
    for (let i = 0; i < C.pressHold + 4; i++) seen.push(...tick());
    expect(seen.filter((e) => e.type === 'dodgeStarted' && e.id === me)).toHaveLength(1);
  });
});

describe('the wait covers every basic swing', () => {
  it('is longer than any weapon takes to land, at the slowest speed', () => {
    for (const w of Object.values(WEAPONS)) {
      if (w.auto.startsWith('attack.creature')) continue;
      for (const id of [w.auto, ...w.combo]) {
        const a = ATTACKS[id];
        if (!a || a.family === 'creature') continue;
        const slow = Math.round((a.windup * 100) / C.weaponSpeed.min) + a.active;
        expect(slow + C.hitstop.attacker + C.hitstop.heavyBonus, id).toBeLessThanOrEqual(
          C.pressHold,
        );
      }
    }
  });
});
