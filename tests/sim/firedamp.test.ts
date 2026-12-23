import { describe, expect, it } from 'vitest';
import { MINES_BALANCE } from '../../src/content/balance/mines';
import { IRONVALE_MAIN_DUNGEONS } from '../../src/content/world/dungeons/ironvale';
import { createAvatar, feetAt } from '../../src/sim/avatar';
import { spawnCreature } from '../../src/sim/combat/enemy';
import { dealDamage, startAttack } from '../../src/sim/combat/fighter';
import { litFor } from '../../src/sim/systems/dungeon';
import { firedampSystem } from '../../src/sim/systems/firedamp';
import { igniteAt } from '../../src/sim/systems/firedampLight';
import { spawnFixture } from '../../src/sim/systems/fixtures';
import { getComp } from '../../src/sim/kernel/entities';
import { emit } from '../../src/sim/kernel/events';
import { applyStatus } from '../../src/sim/statuses';
import { createDemoState, type SimState } from '../../src/sim/state';
import '../support/content';

/**
 * Firedamp (POW-M8-08 part B1): each open flame sets a pocket off, a guarded lantern does not, the
 * blast clears a rock fall and hurts the units in its radius, and the pocket fills again.
 */

const B = MINES_BALANCE.firedamp;

interface Rig {
  s: SimState;
  me: number;
  gas: number;
}

/** A pocket at tile (20, 20) and the avatar `far` tiles west of it. */
function rig(far = 1): Rig {
  const s = createDemoState(11, 0, 'slice');
  s.world = { solidAt: () => 0 };
  const f = feetAt(20 - far, 20);
  const me = createAvatar(s, f.x, f.y);
  const gas = spawnFixture(s, 'fixture.firedamp', 20, 20);
  s.events.list.length = 0;
  return { s, me, gas };
}

const charged = (r: Rig): boolean => !getComp(r.s.entities, r.gas, 'fixture')!.open;
const hp = (r: Rig, id: number): number => getComp(r.s.entities, id, 'pools')!.hp;
/** Runs the system on a tick it checks. */
function check(r: Rig): void {
  r.s.worldTick += B.everyTicks - (r.s.worldTick % B.everyTicks);
  firedampSystem(r.s);
}
function hold(r: Rig, item: string): void {
  r.s.entities.comps.inventory[r.me]!.equipment.off = { item, qty: 1 } as never;
}

describe('firedamp', () => {
  it('stays charged with no flame near', () => {
    const r = rig();
    check(r);
    expect(charged(r)).toBe(true);
  });

  it('is set off by a lantern with no guard, and not by a guarded one, which still lights the dark', () => {
    const safe = rig();
    hold(safe, 'item.lantern_guarded');
    check(safe);
    expect(charged(safe)).toBe(true);
    expect(
      litFor(safe.s, safe.me, [{ id: 'r', x0: 0, y0: 0, x1: 60, y1: 60, dark: true } as never]),
    ).toBe(true);
    const open = rig();
    hold(open, 'item.lantern');
    check(open);
    expect(charged(open)).toBe(false);
  });

  it('is set off by a lit torch in its radius', () => {
    const r = rig(6);
    const torch = spawnFixture(r.s, 'fixture.torch', 21, 20);
    getComp(r.s.entities, torch, 'fixture')!.open = true;
    check(r);
    expect(charged(r)).toBe(false);
  });

  it('is set off by a fire basket or lamp trolley pushed into its radius', () => {
    const r = rig(6);
    spawnFixture(r.s, 'fixture.nn_trolley', 20, 18);
    check(r);
    expect(charged(r)).toBe(false);
  });

  it('is set off by a burning unit in its radius', () => {
    const r = rig(6);
    const c = spawnCreature(r.s, 'creature.fell_wolf', 20 * 16 + 8, 20 * 16 + 14);
    applyStatus(r.s, c, 'burning', c, { ticks: 600 });
    check(r);
    expect(charged(r)).toBe(false);
  });

  it('is set off by an Ember technique cast inside it, or landing in it', () => {
    const r = rig();
    emit(r.s.events, {
      type: 'techniqueUsed',
      who: r.me,
      technique: 'technique.ember_bolt',
    } as never);
    firedampSystem(r.s);
    expect(charged(r)).toBe(false);
    const far = rig(8);
    expect(igniteAt(far.s, { x: 20 * 16 + 8, y: 20 * 16 + 8 })).toBe(1);
    firedampSystem(far.s);
    expect(charged(far)).toBe(false);
  });

  it('hurts every unit in its radius, clears a rock fall there, and leaves what is outside', () => {
    const r = rig(1);
    const near = spawnCreature(r.s, 'creature.tunnel_rat', 20 * 16 + 8, 21 * 16 + 14);
    const away = spawnCreature(r.s, 'creature.tunnel_rat', 40 * 16 + 8, 20 * 16 + 14);
    const fall = spawnFixture(r.s, 'fixture.rock_fall', 21, 20);
    const heroBefore = hp(r, r.me);
    const nearBefore = hp(r, near);
    const awayBefore = hp(r, away);
    hold(r, 'item.lantern');
    check(r);
    expect(hp(r, r.me)).toBe(heroBefore - B.damage);
    expect(hp(r, near)).toBeLessThan(nearBefore);
    expect(hp(r, away)).toBe(awayBefore);
    expect(getComp(r.s.entities, fall, 'fixture')!.open).toBe(true);
    expect(getComp(r.s.entities, fall, 'body')!.solid).toBe(false);
  });

  it('fills again after its time, and not before', () => {
    const r = rig();
    hold(r, 'item.lantern');
    check(r);
    expect(charged(r)).toBe(false);
    hold(r, 'item.lantern_guarded');
    const at = getComp(r.s.entities, r.gas, 'fixture')!.until!;
    r.s.worldTick = at - 1;
    firedampSystem(r.s);
    expect(charged(r)).toBe(false);
    r.s.worldTick = at;
    firedampSystem(r.s);
    expect(charged(r)).toBe(true);
  });
});

describe('the Firedamp, a body of living gas', () => {
  /** The Firedamp at tile (20, 20), over water when `wet`, and the avatar beside it. */
  function gasRig(wet: boolean): { s: SimState; me: number; gas: number } {
    const s = createDemoState(13, 0, 'slice');
    s.world = { solidAt: (x: number, y: number) => (wet && x === 20 && y === 20 ? 2 : 0) };
    const f = feetAt(19, 20);
    const me = createAvatar(s, f.x, f.y);
    const gas = spawnCreature(s, 'creature.firedamp', 20 * 16 + 8, 20 * 16 + 14);
    return { s, me, gas };
  }

  it('cannot catch over water, and can over dry ground', () => {
    const wet = gasRig(true);
    expect(startAttack(wet.s, wet.gas, 'attack.firedamp_ignite', { x: 19 * 16, y: 20 * 16 })).toBe(
      false,
    );
    const dry = gasRig(false);
    expect(startAttack(dry.s, dry.gas, 'attack.firedamp_ignite', { x: 19 * 16, y: 20 * 16 })).toBe(
      true,
    );
  });

  it('takes an Ember hit as fuel, and any other as a hurt', () => {
    const r = gasRig(false);
    const pools = getComp(r.s.entities, r.gas, 'pools')!;
    pools.hp = pools.hpMax - 300;
    const hit = {
      src: r.me,
      from: { x: 19 * 16 + 8, y: 20 * 16 + 8 },
      power: 40,
      rank: 10,
      mult: 100,
      stagger: 0,
      knock: 0,
      element: 100,
      heavy: false,
      tag: 'skill.ember',
    };
    dealDamage(r.s, r.gas, { ...hit, elem: 'ember' });
    const fed = pools.hp;
    expect(fed).toBeGreaterThan(pools.hpMax - 300);
    dealDamage(r.s, r.gas, { ...hit, elem: 'tide', tag: 'skill.tide' });
    expect(pools.hp).toBeLessThan(fed);
  });
});

describe("Ironvale's rock falls (POW-M8-08 part B1)", () => {
  it('each lie within a blast of a firedamp pocket in the same room', () => {
    for (const d of IRONVALE_MAIN_DUNGEONS)
      for (const st of d.stamps) {
        const defs = new Map(d.parts().map((p) => [p.kind, p]));
        const fixtures = (st.objects ?? []).map((o) => ({ ...o, def: defs.get(o.kind) }));
        const pockets = fixtures.filter((o) => o.def?.type === 'firedamp');
        for (const f of fixtures.filter((o) => o.def?.breaksBy?.includes('blast'))) {
          const reach = MINES_BALANCE.firedamp.radius + (f.def?.size ?? 16) / 2;
          const near = pockets.some((p) => Math.hypot((p.x - f.x) * 16, (p.y - f.y) * 16) <= reach);
          expect(near, `${f.kind} in ${st.id}`).toBe(true);
        }
      }
  });
});
