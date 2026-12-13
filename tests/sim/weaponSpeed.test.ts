import { describe, expect, it } from 'vitest';
import { COMBAT } from '../../src/content/balance/combat';
import { ATTACKS } from '../../src/content/combat/attacks';
import { ITEMS } from '../../src/content/items';
import { createAvatar, feetAt } from '../../src/sim/avatar';
import { attackTiming, clampSpeed, scaledTiming, weaponSpeed } from '../../src/sim/combat/timing';
import { give } from '../../src/sim/items';
import { createDemoState } from '../../src/sim/state';
import { stepWorld } from '../../src/sim/step';
import { startAttack } from '../../src/sim/combat/fighter';

/** Weapon speed (POW-M6-31). */
const SLASH = ATTACKS['attack.sword_slash']!;

describe('weapon speed', () => {
  it('scales windup and recover, rounds to whole ticks, and leaves the active frames alone', () => {
    const def = { windup: 10, active: 4, recover: 9 };
    expect(scaledTiming(def, 100)).toEqual(def);
    // Quicker: 125 percent takes a fifth off.
    expect(scaledTiming(def, 125)).toEqual({ windup: 8, active: 4, recover: 7 });
    // Slower: 80 percent adds a quarter. 12.5 rounds up, 11.25 rounds down.
    expect(scaledTiming(def, 80)).toEqual({ windup: 13, active: 4, recover: 11 });
    for (const pct of [80, 90, 100, 110, 125]) {
      const t = scaledTiming(SLASH, pct);
      expect(t.active, `${pct}`).toBe(SLASH.active);
      expect(Number.isInteger(t.windup) && Number.isInteger(t.recover)).toBe(true);
    }
  });

  it('never takes a phase below one tick, and keeps a zero phase at zero', () => {
    expect(scaledTiming({ windup: 1, active: 3, recover: 1 }, 125)).toEqual({
      windup: 1,
      active: 3,
      recover: 1,
    });
    expect(scaledTiming({ windup: 2, active: 3, recover: 0 }, 80).recover).toBe(0);
  });

  it('clamps to the range in the balance data', () => {
    expect(COMBAT.weaponSpeed).toMatchObject({ min: 80, max: 125 });
    expect(clampSpeed(10)).toBe(80);
    expect(clampSpeed(400)).toBe(125);
    expect(scaledTiming(SLASH, 400)).toEqual(scaledTiming(SLASH, 125));
    expect(scaledTiming(SLASH, 1)).toEqual(scaledTiming(SLASH, 80));
  });

  it('every weapon in data sits inside the range, and the speed word follows it', () => {
    for (const def of Object.values(ITEMS)) {
      if (!def.equip?.weapon) continue;
      const s = def.equip.speed ?? 100;
      expect(s, def.id).toBeGreaterThanOrEqual(COMBAT.weaponSpeed.min);
      expect(s, def.id).toBeLessThanOrEqual(COMBAT.weaponSpeed.max);
    }
    expect(ITEMS['item.dagger_wood']!.equip!.speed).toBeGreaterThan(100);
    expect(ITEMS['item.maul_iron']!.equip!.speed).toBeLessThan(90);
    expect(ITEMS['item.sword_iron']!.equip!.speed ?? 100).toBe(100);
  });

  it('an avatar swings at the speed of the weapon in its main hand, and a creature at 100', () => {
    const s = createDemoState(7, 0, 'slice');
    const f = feetAt(20, 20);
    const me = createAvatar(s, f.x, f.y);
    give(s, me, 'item.maul_iron', 1, 'start');
    const inv = s.entities.comps.inventory[me]!;
    expect(weaponSpeed(s, me)).toBe(ITEMS[inv.equipment.main!.item]!.equip!.speed ?? 100);
    const slot = inv.slots.findIndex((x) => x?.item === 'item.maul_iron');
    const held = inv.slots[slot]!;
    inv.slots[slot] = null;
    inv.equipment.main = held;
    expect(weaponSpeed(s, me)).toBe(80);
    expect(attackTiming(s, me, SLASH)).toEqual(scaledTiming(SLASH, 80));
    // A unit with no bag swings as the data says.
    expect(attackTiming(s, 9999, SLASH)).toEqual({
      windup: SLASH.windup,
      active: SLASH.active,
      recover: SLASH.recover,
    });
  });

  it('through the real loop: a swing lasts the scaled number of ticks', () => {
    const swing = (item: string): number => {
      const s = createDemoState(7, 0, 'slice');
      s.world = { solidAt: (): number => 0 };
      const f = feetAt(20, 20);
      const me = createAvatar(s, f.x, f.y);
      give(s, me, item, 1, 'start');
      const inv = s.entities.comps.inventory[me]!;
      const slot = inv.slots.findIndex((x) => x?.item === item);
      inv.equipment.main = inv.slots[slot]!;
      inv.slots[slot] = null;
      stepWorld(s, me, { commands: [{ type: 'scheme', scheme: 'classic' }] });
      startAttack(s, me, 'attack.sword_slash', null);
      let n = 0;
      while (s.entities.comps.fighter[me]!.state === 'attack' && n < 200) {
        stepWorld(s, me, { commands: [] });
        n++;
      }
      return n;
    };
    const base = swing('item.sword_iron');
    const t100 = scaledTiming(SLASH, 100);
    const total = (t: { windup: number; active: number; recover: number }): number =>
      t.windup + t.active + t.recover;
    // The state lasts one tick past the data's total, so the swings are compared with each other.
    expect(base).toBeGreaterThanOrEqual(total(t100));
    const quick = scaledTiming(SLASH, ITEMS['item.dagger_wood']!.equip!.speed!);
    expect(swing('item.dagger_wood') - base).toBe(total(quick) - total(t100));
    expect(swing('item.dagger_wood')).toBeLessThan(base);
    const heavy = scaledTiming(SLASH, ITEMS['item.maul_iron']!.equip!.speed!);
    expect(swing('item.maul_iron') - base).toBe(total(heavy) - total(t100));
    expect(swing('item.maul_iron')).toBeGreaterThan(base);
  });
});
