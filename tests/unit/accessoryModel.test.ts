import { describe, expect, it } from 'vitest';
import { ITEMS } from '../../src/content/items';
import { RECIPES } from '../../src/content/items/recipes';
import { UI_STRINGS } from '../../src/content/strings/ui';
import { createAvatar, feetAt } from '../../src/sim/avatar';
import { equip, give } from '../../src/sim/items';
import { createDemoState } from '../../src/sim/state';
import { bestGear, gearSheetView, upgrades } from '../../src/ui/menu/gearModel';

/** The gear screen with two accessory slots (POW-M12-20). */
function rig(...bag: string[]) {
  const s = createDemoState(5, 0, 'slice');
  const f = feetAt(20, 20);
  const me = createAvatar(s, f.x, f.y);
  const inv = s.entities.comps.inventory[me]!;
  inv.slots.fill(null);
  for (const id of bag) give(s, me, id, 1, 'start');
  const at = (id: string): number => inv.slots.findIndex((x) => x?.item === id);
  const names = (slots: Iterable<number>): string[] =>
    [...slots].map((i) => inv.slots[i]!.item).sort();
  return { s, me, inv, at, names };
}

describe('two accessories on the gear screen', () => {
  it('offers every accessory for either empty slot', () => {
    const r = rig('item.ring_copper', 'item.belt_leather', 'item.helm_iron');
    for (const slot of ['accessory', 'accessory2'] as const)
      expect(gearSheetView(r.s, r.me, slot).fits).toHaveLength(2);
  });

  it('does not offer a second ring for the slot beside a worn ring, but does for the ring itself', () => {
    const r = rig('item.ring_copper', 'item.ring_silver', 'item.belt_leather');
    equip(r.s, r.me, r.at('item.ring_copper'));
    expect(gearSheetView(r.s, r.me, 'accessory').fits).toHaveLength(2);
    expect(gearSheetView(r.s, r.me, 'accessory2').fits).toHaveLength(1);
  });

  it('Wear best fills both slots with two kinds, and the better of each', () => {
    const r = rig('item.ring_copper', 'item.ring_silver', 'item.belt_leather');
    const best = bestGear(r.s, r.me);
    const kinds = best
      .map((i) => ITEMS[r.inv.slots[i]!.item]!.equip!)
      .filter((e) => e.slot === 'accessory')
      .map((e) => e.kind)
      .sort();
    expect(new Set(kinds).size).toBe(kinds.length);
    for (const i of best) expect(equip(r.s, r.me, i)).toBe(true);
    const worn = [r.inv.equipment.accessory!.item, r.inv.equipment.accessory2!.item].sort();
    expect(worn).toEqual(['item.belt_leather', 'item.ring_silver']);
    expect(bestGear(r.s, r.me)).toEqual([]);
  });

  it('calls neither of two kinds the better one', () => {
    const r = rig('item.ring_copper', 'item.belt_leather');
    equip(r.s, r.me, r.at('item.ring_copper'));
    const belt = gearSheetView(r.s, r.me, 'accessory').fits[0]!;
    expect(belt.versus).toContain('another kind, for another way to play');
    expect(belt.versus).not.toMatch(/stronger|weaker/);
    expect(belt.sign).toBe(0);
    expect(gearSheetView(r.s, r.me, 'accessory2').fits[0]!.versus).toContain('a stronger effect');
  });

  it('marks a better ring as an upgrade whichever slot the ring is in', () => {
    const r = rig('item.belt_leather', 'item.ring_copper', 'item.ring_silver');
    equip(r.s, r.me, r.at('item.belt_leather'));
    equip(r.s, r.me, r.at('item.ring_copper'));
    expect(r.names(upgrades(r.s, r.me))).toContain('item.ring_silver');
  });

  it('names both slots and the Trinkets tab, and the tinker bench makes every accessory', () => {
    expect(UI_STRINGS.craft.viewTrinkets).toBe('Trinkets');
    const made = Object.values(RECIPES).filter(
      (x) => ITEMS[x.result]?.equip?.slot === 'accessory' && ITEMS[x.result]!.equip!.kind,
    );
    expect(made.length).toBeGreaterThanOrEqual(80);
    expect(new Set(made.map((x) => x.station))).toEqual(new Set(['fixture.tinker_bench']));
  });
});
