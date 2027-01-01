import type { ItemDef } from './types';
import { ACCESSORY_ITEMS } from './accessories';
import { ARMOR_ITEMS } from './armor';
import { DISH_ITEMS } from './dishes';
import { FARMING_ITEMS } from './farming';
import { HUSBANDRY_ITEMS } from './husbandry';
import { FISH_ITEMS } from './fish';
import { FURNITURE_ITEMS, PATTERN_BOOK_ITEMS } from './furniture';
import { FOOD_ITEMS } from './food';
import { TIER34_GEAR } from './gearTier34';
import { TIER34_POTIONS } from './consumablesTier34';
import { TIER56_CONSUMABLES } from './consumablesTier56';
import { TIER56_GEAR } from './gearTier56';
import { TIER78_CONSUMABLES } from './consumablesTier78';
import { TIER78_GEAR } from './gearTier78';
import { MAGIC_WEAPONS } from './magicGear';
import { MANUAL_ITEMS } from './manuals';
import { MATERIAL_ITEMS } from './materials';
import { AMMO_ITEMS } from './ammo';
import { MISC_ITEMS } from './misc';
import { OFF_HAND_ITEMS } from './offHand';
import { POTION_ITEMS } from './potions';
import { TOOL_ITEMS } from './tools';
import { UNDERCROFT_ITEMS } from './undercroft';
import { FOE_ITEMS, TRAIL_ITEMS } from './unwritten';
import { VENOM_ITEMS } from './venoms';
import { WEAPON_ITEMS } from './weapons';

export * from './types';

/**
 * Every item, tiers 1 to 8. Split by kind in this folder. Quality tiers, durability, affixes and
 * tools are described in `types.ts`. Items with no source yet are fine: reachability is checked
 * by the balance harness (M3-12).
 */
const LIST: readonly ItemDef[] = [
  ...WEAPON_ITEMS,
  ...ARMOR_ITEMS,
  ...TOOL_ITEMS,
  ...MATERIAL_ITEMS,
  ...FOOD_ITEMS,
  ...POTION_ITEMS,
  ...MISC_ITEMS,
  ...AMMO_ITEMS,
  ...MANUAL_ITEMS,
  ...FARMING_ITEMS,
  ...HUSBANDRY_ITEMS,
  ...DISH_ITEMS,
  ...FISH_ITEMS,
  ...FURNITURE_ITEMS,
  ...PATTERN_BOOK_ITEMS,
  ...TIER34_GEAR,
  ...TIER34_POTIONS,
  ...TIER56_GEAR,
  ...TIER56_CONSUMABLES,
  ...TIER78_GEAR,
  ...TIER78_CONSUMABLES,
  ...MAGIC_WEAPONS,
  ...OFF_HAND_ITEMS,
  ...ACCESSORY_ITEMS,
  ...VENOM_ITEMS,
  ...UNDERCROFT_ITEMS,
  ...TRAIL_ITEMS,
  ...FOE_ITEMS,
];

/** Things a crow likes (M4-20). Tagged here so the item tables stay as they were. */
const SHINY = new Set([
  'item.ring_copper',
  'item.ring_silver',
  'item.charm_sun',
  'item.copper_ingot',
  'item.iron_ingot',
  'item.quartz',
  'item.river_pebble',
  'item.bell_charm',
]);

/** Every item by id. */
export const ITEMS: Record<string, ItemDef> = Object.fromEntries(
  LIST.map((d) => [d.id, SHINY.has(d.id) ? { ...d, shiny: true as const } : d]),
);
