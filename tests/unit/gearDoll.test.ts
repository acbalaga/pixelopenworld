import { describe, expect, it } from 'vitest';
import { randomDoll } from '../../src/content/dolls/parts';
import { dollWithGear, wornIn } from '../../src/render/gearDoll';
import { createAvatar, feetAt } from '../../src/sim/avatar';
import { equip, give, newInventory } from '../../src/sim/items';
import { createDemoState, deserializeState, serializeState } from '../../src/sim/state';

describe('equipment on the paper doll', () => {
  it('changes the paper doll layers', () => {
    const base = randomDoll(() => 0.3);
    const none = {
      main: null,
      off: null,
      head: null,
      body: null,
      legs: null,
      accessory: null,
      accessory2: null,
    };
    expect(dollWithGear(base, none)).toMatchObject({ mainHand: 'none', offHand: 'none' });
    const worn = dollWithGear(base, {
      ...none,
      main: { item: 'item.sword_iron' },
      off: { item: 'item.shield_wood' },
      body: { item: 'item.outfit_scholar' },
    });
    expect(worn).toMatchObject({
      mainHand: 'sword',
      offHand: 'shield',
      top: 'robe',
      topColor: 'violet',
      skin: base.skin,
    });
    expect(dollWithGear(base, { ...none, body: { item: 'item.outfit_leather' } })).toMatchObject({
      top: 'vest',
      topColor: 'brown',
    });
  });
});

describe('the look a continued game starts with (playtest, 2026-12-25)', () => {
  const fresh = newInventory().equipment;
  const base = randomDoll(() => 0.3);

  it('is what the character wore when it was saved, with its numbers', () => {
    const s = createDemoState(3, 0, 'slice');
    const me = createAvatar(s, feetAt(20, 20).x, feetAt(20, 20).y);
    for (const id of ['item.staff_ash', 'item.robe_silk', 'item.skirt_silk']) {
      give(s, me, id, 1, 'start');
      const inv = s.entities.comps.inventory[me]!;
      equip(
        s,
        me,
        inv.slots.findIndex((x) => x?.item === id),
      );
    }
    const back = deserializeState(serializeState(s));
    expect(dollWithGear(base, wornIn(back, fresh))).toMatchObject({
      mainHand: 'staff',
      top: 'robe',
      topColor: 'rose',
      bottom: 'skirt',
    });
    expect(back.entities.comps.combatant[me]).toEqual(s.entities.comps.combatant[me]);
    expect(back.entities.comps.pools[me]).toEqual(s.entities.comps.pools[me]);
  });

  it("is a new character's clothes with no save", () => {
    expect(wornIn(null, fresh)).toBe(fresh);
  });
});
