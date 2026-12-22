import { describe, expect, it } from 'vitest';
import { ARCHETYPE as AR } from '../../src/content/balance/archetypes';
import { COMBAT as C } from '../../src/content/balance/combat';
import { ATTACKS } from '../../src/content/combat/attacks';
import { createAvatar, feetAt } from '../../src/sim/avatar';
import { spawnCreature } from '../../src/sim/combat/enemy';
import { centerPx, dealDamage } from '../../src/sim/combat/fighter';
import type { Command } from '../../src/sim/kernel/commands';
import type { EntityId } from '../../src/sim/kernel/entities';
import type { SimEvent } from '../../src/sim/kernel/events';
import { SUBPX } from '../../src/sim/kernel/fixed';
import { createDemoState, type SimState } from '../../src/sim/state';
import { stepWorld } from '../../src/sim/step';
import { knowQuiet } from '../support/know';

/** Creatures that fight in their own way, and packs that cannot hold you helpless (POW-M8-22). */
const OPEN = { solidAt: (x: number, y: number): number => (x < 0 || y < 0 || x > 90 ? 1 : 0) };

function rig(): { s: SimState; me: EntityId; tick: (...c: Command[]) => SimEvent[] } {
  const s = createDemoState(7, 0, 'slice');
  s.weatherOverride = 'clear';
  s.world = OPEN;
  const f = feetAt(40, 40);
  const me = createAvatar(s, f.x, f.y, 'P');
  const tick = (...commands: Command[]): SimEvent[] => {
    const p = s.entities.comps.pools[me]!;
    p.hp = p.hpMax;
    stepWorld(s, me, { commands, worldTick: s.tick + 1 });
    return s.events.list.slice();
  };
  tick({ type: 'scheme', scheme: 'classic' });
  return { s, me, tick };
}

function angry(s: SimState, me: EntityId, kind: string, dx: number, dy = 0): EntityId {
  const id = spawnCreature(s, kind, 40 * 16 + 8 + dx, 40 * 16 + 14 + dy, -1);
  const ai = s.entities.comps.ai[id]!;
  ai.provoked = true;
  ai.target = me;
  return id;
}
const dist = (s: SimState, a: EntityId, b: EntityId): number => {
  const p = centerPx(s, a)!;
  const q = centerPx(s, b)!;
  return Math.hypot(p.x - q.x, p.y - q.y);
};

describe('archetypes', () => {
  it('a flyer that pecks wheels away after each strike instead of sitting on the player', () => {
    const { s, me, tick } = rig();
    const id = angry(s, me, 'creature.hedge_sparrow', 30);
    let far = 0;
    let strikes = 0;
    for (let i = 0; i < 300; i++) {
      strikes += tick().filter((e) => e.type === 'attackStarted' && e.id === id).length;
      if (strikes > 0) far = Math.max(far, dist(s, me, id));
    }
    expect(strikes).toBeGreaterThan(2);
    expect(far).toBeGreaterThan(34);
  });
  it('a flyer that shoots gives ground when the player closes in', () => {
    const { s, me, tick } = rig();
    const id = angry(s, me, 'creature.moor_wisp', 14);
    for (let i = 0; i < 150; i++) tick();
    expect(dist(s, me, id)).toBeGreaterThan(30);
  });
  it('a charger backs off to its lane before it charges', () => {
    const { s, me, tick } = rig();
    const id = angry(s, me, 'creature.bramble_boar', 20);
    const from: number[] = [];
    let gored = false;
    for (let i = 0; i < 900; i++)
      for (const e of tick()) {
        if (e.type !== 'attackStarted' || e.id !== id) continue;
        if (ATTACKS[e.attack]?.dash) {
          if (gored) from.push(dist(s, me, id));
          gored = false;
        } else gored = true;
      }
    expect(from.length).toBeGreaterThan(1);
    const avg = from.reduce((a, b) => a + b, 0) / from.length;
    expect(avg).toBeGreaterThan(40);
  });
  it(`a swarm strikes ${AR.swarm.attackers} at a time`, () => {
    const { s, me, tick } = rig();
    const ids = [0, 1, 2, 3, 4, 5].map((k) =>
      angry(s, me, 'creature.grain_rat', 24 * Math.cos(k), 24 * Math.sin(k)),
    );
    let most = 0;
    let strikes = 0;
    for (let i = 0; i < 300; i++) {
      strikes += tick().filter((e) => e.type === 'attackStarted' && ids.includes(e.id)).length;
      const now = ids.filter((id) => s.entities.comps.fighter[id]?.state === 'attack').length;
      most = Math.max(most, now);
    }
    expect(strikes).toBeGreaterThan(5);
    expect(most).toBeLessThanOrEqual(AR.swarm.attackers);
  });
});

describe('the player is never held helpless', () => {
  it('a blow inside the guard after a stun hurts but does not stun again', () => {
    const { s, me, tick } = rig();
    for (let k = 0; k < 4; k++)
      angry(s, me, 'creature.dune_jackal', 20 * Math.cos(k * 1.6), 20 * Math.sin(k * 1.6));
    let last = -Infinity;
    let was = 'idle';
    let hits = 0;
    let stuns = 0;
    for (let i = 0; i < 600; i++) {
      hits += tick().filter((e) => e.type === 'damageDealt' && e.dst === me).length;
      const now = s.entities.comps.fighter[me]!.state;
      if (now === 'hurt' && was !== 'hurt') {
        stuns++;
        expect(s.tick - last).toBeGreaterThanOrEqual(C.stunGuard);
        last = s.tick;
      }
      was = now;
    }
    expect(stuns).toBeGreaterThan(2);
    expect(hits).toBeGreaterThan(stuns);
  });
});

describe('a dodge with the stick at rest', () => {
  const gapAfter = (lock: boolean): number => {
    const { s, me, tick } = rig();
    tick({ type: 'move', dir: 2 });
    tick({ type: 'move', dir: null });
    const id = spawnCreature(s, 'creature.training_dummy', 40 * 16 + 48, 40 * 16 + 14, -1);
    const p = s.entities.comps.pos[id]!;
    if (lock) tick({ type: 'lock', x: p.x / SUBPX, y: p.y / SUBPX - 4 });
    const before = dist(s, me, id);
    tick({ type: 'dodge', dir: null });
    for (let i = 0; i < C.dodge.ticks + 2; i++) tick();
    return dist(s, me, id) - before;
  };
  it('goes back from a locked target, and the way the avatar faces with no lock', () => {
    expect(gapAfter(true)).toBeGreaterThan(30);
    expect(gapAfter(false)).toBeLessThan(0);
  });
});

describe('Light Feet', () => {
  it('Light Feet makes the perfect window two ticks longer', () => {
    const latest = (light: boolean): number => {
      let best = -1;
      for (let late = 0; late < C.dodge.iframes + 4; late++) {
        const r = rig();
        const foe = spawnCreature(r.s, 'creature.training_dummy', 40 * 16 + 200, 40 * 16, -1);
        if (light) knowQuiet(r.s, r.me, ['technique.evasion_light_feet']);
        r.tick({ type: 'dodge', dir: 6 });
        for (let i = 0; i < late; i++) r.tick();
        r.s.events.list.length = 0;
        dealDamage(r.s, r.me, {
          src: foe,
          from: { x: 0, y: 0 },
          power: 5,
          rank: 0,
          mult: 100,
          stagger: 0,
          knock: 0,
          element: 100,
          heavy: false,
          tag: 'creature',
        });
        if (r.s.events.list.some((e) => e.type === 'perfectDodge')) best = late;
      }
      return best;
    };
    expect(latest(true)).toBe(latest(false) + 2);
  });
});
