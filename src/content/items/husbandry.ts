import { item } from './define';
import type { ItemDef } from './types';

/**
 * Husbandry items (POW-M6-03): the goods animals give that did not exist yet, their feed, and
 * manure. Eggs, milk, goat milk, duck eggs, truffles and wool tufts exist already.
 */
export const HUSBANDRY_ITEMS: readonly ItemDef[] = [
  item('item.egg_large', 'material', { value: 12, quality: true }),
  item('item.duck_feather', 'material', { value: 5 }),
  item('item.rabbit_wool', 'material', { value: 8, quality: true }),
  item('item.goat_milk_large', 'material', { value: 18, tier: 2, quality: true }),
  item('item.milk_large', 'material', { value: 14, quality: true }),
  item('item.silk_floss', 'material', { value: 12, tier: 2, quality: true }),
  item('item.hay', 'material', { value: 2 }),
  item('item.mulberry_leaf', 'material', { value: 3 }),
  item('item.manure', 'material', { value: 2 }),
];
