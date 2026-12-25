import { describe, expect, it } from 'vitest';
import { createAvatar, feetAt } from '../../src/sim/avatar';
import { equip } from '../../src/sim/items';
import { createDemoState, type ItemStack } from '../../src/sim/state';
import {
  bestGear,
  gearSheetView,
  magicTotals,
  pieceName,
  upgrades,
  versus,
} from '../../src/ui/menu/gearModel';

function rig(worn: Record<string, ItemStack | null>, bag: ItemStack[]) {
  const s = createDemoState(3, 0, 'slice');
  const me = createAvatar(s, feetAt(30, 30).x, feetAt(30, 30).y, 'Sim_1');
  const inv = s.entities.comps.inventory[me]!;
  inv.slots.fill(null);
  bag.forEach((b, i) => (inv.slots[i] = b));
  Object.assign(inv.equipment, {
    main: null,
    off: null,
    head: null,
    body: null,
    legs: null,
    accessory: null,
    ...worn,
  });
  return { s, me, inv };
}
const it1 = (item: string, extra: Partial<ItemStack> = {}): ItemStack => ({
  item: `item.${item}`,
  qty: 1,
  ...extra,
});

describe('gear against what is worn (POW-M8-29)', () => {
  it('says the change in numbers, and which way it goes', () => {
    expect(versus(it1('sword_steel'), it1('sword_iron')).sign).toBe(1);
    expect(versus(it1('sword_iron'), it1('sword_steel')).sign).toBe(-1);
    expect(versus(it1('sword_iron'), it1('sword_iron'))).toEqual({
      text: 'Same numbers',
      sign: 0,
    });
    expect(versus(it1('shield_iron'), it1('shield_wood'))).toEqual({ text: 'Defense +3', sign: 1 });
    // Another kind of weapon is a choice, not a better sword.
    const maul = versus(it1('maul_iron'), it1('sword_iron'));
    expect(maul.sign).toBe(0);
    expect(maul.text).toContain('another kind');
  });

  it('lists what fits a slot: the kind in hand first, then the strongest', () => {
    const { s, me } = rig({ main: it1('sword_iron') }, [
      it1('maul_iron'),
      it1('dish_bread'),
      it1('sword_bronze'),
      it1('sword_steel', { q: 2 }),
    ]);
    const v = gearSheetView(s, me, 'main');
    expect(v.worn!.name).toBe('Iron Sword');
    expect(v.fits.map((p) => p.item)).toEqual([
      'item.sword_steel',
      'item.sword_bronze',
      'item.maul_iron',
    ]);
    expect(v.fits[0]).toMatchObject({ bag: 3, name: 'Superior Steel Sword', sign: 1 });
    expect(v.better).toBe(1);
    expect(gearSheetView(s, me, 'head')).toMatchObject({ worn: null, fits: [], better: 0 });
  });

  it('marks only plain upgrades in the Bag, never a broken one', () => {
    const { s, me } = rig({ main: it1('sword_iron'), off: null }, [
      it1('sword_steel'),
      it1('sword_steel', { dur: 0 }),
      it1('maul_iron'),
      it1('shield_wood'),
      it1('dish_bread'),
    ]);
    expect([...upgrades(s, me)]).toEqual([0, 3]);
  });

  it('wears the best of the kind in hand, and never swaps a lantern for a shield', () => {
    const { s, me, inv } = rig({ main: it1('sword_iron'), off: it1('lantern') }, [
      it1('maul_anchor'),
      it1('sword_steel'),
      it1('shield_iron'),
      it1('cap_wool'),
      it1('cap_leather'),
    ]);
    const best = bestGear(s, me);
    expect(best).toEqual([1, 4]);
    // Worn one after another, as the button sends them, none moves under the next.
    for (const slot of best) expect(equip(s, me, slot)).toBe(true);
    expect(inv.equipment.main!.item).toBe('item.sword_steel');
    expect(inv.equipment.head!.item).toBe('item.cap_leather');
    expect(inv.equipment.off!.item).toBe('item.lantern');
    expect(inv.slots[1]!.item).toBe('item.sword_iron');
    expect(bestGear(s, me)).toEqual([]);
  });

  it('names a piece with its quality', () => {
    expect(pieceName(it1('sword_iron', { q: 1 }))).toBe('Fine Iron Sword');
    expect(pieceName(it1('sword_iron'))).toBe('Iron Sword');
  });

  it('says what caster gear does, and never calls iron a better silk hood (POW-M9-18)', () => {
    const { s, me } = rig({ main: it1('staff_ash'), head: it1('hood_silk') }, [
      it1('helm_iron'),
      it1('hood_silk', { q: 2 }),
      it1('sword_steel'),
      it1('wand_ash'),
    ]);
    const v = gearSheetView(s, me, 'head');
    expect(v.worn!.stats).toContain('Spells 4% stronger');
    expect(v.worn!.stats).toContain('+7 max Focus');
    expect(v.fits[0]).toMatchObject({ bag: 1, sign: 1 });
    expect(v.fits[0]!.versus).toContain('more for magic');
    expect(v.fits[1]!.versus).toContain('another kind');
    expect(bestGear(s, me)).toEqual([1]);
    expect(magicTotals(s, me).join(' ')).toMatch(/Spells 14% stronger/);
    const wand = gearSheetView(s, me, 'main').fits.find((p) => p.item === 'item.wand_ash');
    expect(wand!.stats).toContain('Spells cost 25% less Focus');
  });
});
