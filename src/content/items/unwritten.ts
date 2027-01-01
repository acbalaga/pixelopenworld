import type { Mod } from './affixes';
import { item } from './define';
import type { DollGear, EquipSlot, ItemDef } from './types';

/**
 * What the eight trails of the Unwritten end in (POW-M11-04, design/17): one of each, found once. Different,
 * not stronger: each does one small thing, and none guards as well as what a smith makes of its tier. They
 * count toward no tally.
 */
const piece = (id: string, slot: EquipSlot, defense: number, mod: Mod, doll?: DollGear): ItemDef =>
  item(`item.${id}`, 'misc', {
    ...{ value: 0, tier: 8, stack: 1, bag: 'gear', noWear: true },
    equip: { slot, ...(defense > 0 ? { defense } : {}), mods: [mod], ...(doll ? { doll } : {}) },
  });

export const TRAIL_ITEMS: readonly ItemDef[] = [
  piece(
    ...(['boardmans_boots', 'legs', 9] as const),
    { stat: 'sprintPct', pct: -15 },
    { bottom: 'trousers', bottomColor: 'brown' },
  ),
  piece('counters_cap', 'head', 8, { stat: 'glint', add: 1 }),
  piece(
    ...(['cooks_apron', 'body', 11] as const),
    { stat: 'fedTicksPct', pct: 25 },
    { top: 'tunic', topColor: 'ochre' },
  ),
  piece('shared_mitten', 'accessory', 0, { stat: 'chillProof', add: 1 }),
  piece('tall_hat', 'head', 7, { stat: 'noticedPct', pct: -15 }),
  piece('stubborn_handle', 'accessory', 0, { stat: 'durabilityLossPct', pct: -25 }),
  piece('dry_towel', 'accessory', 0, { stat: 'restedPct', pct: 30 }),
  piece('carriers_strap', 'accessory', 0, { stat: 'climbStaPct', pct: -40 }),
];

/** What the six great foes leave the first time they are settled (POW-M11-08): one of each, by the same rule. */
export const FOE_ITEMS: readonly ItemDef[] = [
  piece('sump_stone', 'accessory', 0, { stat: 'swimDrainPct', pct: -40 }),
  piece('hoarmane_collar', 'accessory', 0, { stat: 'songTicksPct', pct: 25 }),
  piece('noon_scale', 'accessory', 0, { stat: 'hideSpeedPct', add: 25 }),
  piece('swathe_whisker', 'accessory', 0, { stat: 'dodgeCost', pct: -12 }),
  piece('green_twig', 'accessory', 0, { stat: 'restedPct', pct: 25 }),
  piece('kettle_lid', 'head', 10, { stat: 'rawFoodPct', pct: 50 }),
];
