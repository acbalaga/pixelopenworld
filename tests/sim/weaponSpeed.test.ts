import { describe, expect, it } from 'vitest';
import { COMBAT as C } from '../../src/content/balance/combat';
import { ATTACKS, WEAPONS } from '../../src/content/combat/attacks';
import { ITEMS } from '../../src/content/items';
import { createAvatar, feetAt } from '../../src/sim/avatar';
import { clampSpeed, scaleFrames, swingTimes } from '../../src/sim/combat/timing';
import { equip, give } from '../../src/sim/items';
import { createDemoState } from '../../src/sim/state';
import { stepWorld } from '../../src/sim/step';
import { swingWord } from '../../src/ui/menu/model';
import { WEAPON_IDS, comboDps } from '../../tools/weapon-dps';

/** Damage per second of each weapon's combo before POW-M6-31 (speed 100, the old powers). */
const BEFORE: Record<string, number> = {
  'item.dagger_wood': 15.88,
  'item.maul_iron': 39.55,
  'item.bow_long': 40.42,
  'item.wraps_leather': 60.97,
  'item.maul_oak': 31.64,
  'item.bow_short': 26.94,
  'item.wraps_cloth': 35.56,
  'item.sword_rusty': 31.76,
  'item.sword_bronze': 34.94,
  'item.sword_iron': 44.47,
  'item.sword_steel': 50.82,
  'item.spear_ash': 33.75,
  'item.spear_hunter': 40.5,
  'item.spear_iron': 50.63,
  'item.spear_steel': 57.38,
};
const median = (xs: number[]): number => {
  const s = [...xs].sort((a, b) => a - b);
  const m = s.length >> 1;
  return s.length % 2 ? s[m]! : (s[m - 1]! + s[m]!) / 2;
};

describe('weapon speed (POW-M6-31)', () => {
  it('windup and recover scale and round, active does not change, and the clamp holds', () => {
    expect(scaleFrames(10, 100)).toBe(10);
    expect(scaleFrames(10, 125)).toBe(8);
    expect(scaleFrames(10, 80)).toBe(13);
    expect(scaleFrames(7, 125)).toBe(6);
    expect(scaleFrames(0, 125)).toBe(0);
    expect(scaleFrames(1, 125)).toBe(1);
    // Past the clamp is held to it.
    expect(clampSpeed(300)).toBe(C.weaponSpeed.max);
    expect(clampSpeed(1)).toBe(C.weaponSpeed.min);
    expect(clampSpeed(undefined)).toBe(100);
    expect(scaleFrames(10, 300)).toBe(scaleFrames(10, C.weaponSpeed.max));
    const s = createDemoState(1, 0);
    const me = createAvatar(s, feetAt(20, 20).x, feetAt(20, 20).y);
    const def = ATTACKS['attack.sword_slash']!;
    s.entities.comps.combatant[me]!.speed = 125;
    const t = swingTimes(s, me, def);
    expect(t.active).toBe(def.active);
    expect(t.windup).toBe(scaleFrames(def.windup, 125));
    expect(t.recover).toBe(scaleFrames(def.recover, 125));
    delete s.entities.comps.combatant[me]!.speed;
    expect(swingTimes(s, me, def)).toEqual(def);
  });

  it('every weapon has a speed inside the clamp, and the swing word follows it', () => {
    for (const id of WEAPON_IDS) {
      const sp = ITEMS[id]!.equip!.speed ?? 100;
      expect(sp, id).toBeGreaterThanOrEqual(C.weaponSpeed.min);
      expect(sp, id).toBeLessThanOrEqual(C.weaponSpeed.max);
    }
    expect(swingWord(112)).toBe('Quick');
    expect(swingWord(undefined)).toBe('Steady');
    expect(swingWord(90)).toBe('Heavy');
  });

  it('no family median damage per second moves more than 10%, and every weapon is in BEFORE', () => {
    const families: Record<string, { before: number[]; after: number[] }> = {};
    for (const id of WEAPON_IDS) {
      expect(BEFORE[id], id).toBeDefined();
      const r = comboDps(id);
      const f = (families[r.family] ??= { before: [], after: [] });
      f.before.push(BEFORE[id]!);
      f.after.push(r.dps);
    }
    for (const [fam, v] of Object.entries(families)) {
      const ratio = median(v.after) / median(v.before);
      expect(ratio, fam).toBeGreaterThan(0.9);
      expect(ratio, fam).toBeLessThan(1.1);
    }
  });

  it('a quick weapon finishes its swing sooner than a steady one, in the real sim', () => {
    const swingTicks = (item: string): number => {
      const s = createDemoState(5, 0);
      s.world = { solidAt: (): number => 0 };
      const me = createAvatar(s, feetAt(20, 20).x, feetAt(20, 20).y);
      give(s, me, item, 1, 'seed');
      const inv = s.entities.comps.inventory[me]!;
      equip(
        s,
        me,
        inv.slots.findIndex((x) => x?.item === item),
      );
      stepWorld(s, me, { commands: [{ type: 'scheme', scheme: 'classic' }] });
      stepWorld(s, me, { commands: [{ type: 'attack' }] });
      let n = 1;
      while (s.entities.comps.fighter[me]!.state === 'attack' && n < 200) {
        stepWorld(s, me, { commands: [] });
        n++;
      }
      return n;
    };
    expect(WEAPONS.sword).toBeDefined();
    expect(swingTicks('item.dagger_wood')).toBeLessThan(swingTicks('item.sword_bronze'));
    expect(swingTicks('item.maul_oak')).toBeGreaterThan(
      scaleFrames(ATTACKS[WEAPONS.maul!.combo[0]!]!.windup, 100),
    );
  });
});
