import { MAGIC } from '../balance/magic';
import type { Mod } from './affixes';
import { item } from './define';
import type { ItemDef } from './types';

/**
 * The magic weapons of tiers 1 and 2 (POW-M9-18, owner 2026-12-25). A wand casts cheaper, a staff
 * casts harder, and a rod gives Focus back for what it strikes. Tiers above are made from the tier 2
 * ones by `gearKit.ts`, as every weapon is.
 */
const MODS: Readonly<Record<'wand' | 'staff' | 'rod', readonly Mod[] | undefined>> = {
  wand: [{ stat: 'focCostPct', pct: MAGIC.wand.focCostPct }],
  staff: [{ stat: 'spellPct', pct: MAGIC.staff.spellPct }],
  rod: undefined,
};

const magic = (
  id: string,
  value: number,
  tier: 1 | 2,
  power: number,
  weapon: 'wand' | 'staff' | 'rod',
): ItemDef => {
  const mods = MODS[weapon];
  return item(id, 'weapon', {
    value,
    tier,
    quality: true,
    durability: tier === 1 ? 60 : 100,
    affixSlots: 2,
    equip: {
      slot: 'main',
      weapon,
      power,
      speed: 100,
      ...(mods ? { mods } : {}),
      doll: { mainHand: weapon },
    },
  });
};

export const MAGIC_BASE: readonly ItemDef[] = [
  magic('item.wand_oak', 26, 1, 11, 'wand'),
  magic('item.staff_oak', 40, 1, 12, 'staff'),
  // `item.rod_ash` and its line are fishing rods, so these are spell rods in id and in name.
  magic('item.spell_rod_copper', 36, 1, 11, 'rod'),
  magic('item.wand_ash', 62, 2, 14, 'wand'),
  magic('item.staff_ash', 90, 2, 16, 'staff'),
  magic('item.spell_rod_iron', 84, 2, 15, 'rod'),
];
