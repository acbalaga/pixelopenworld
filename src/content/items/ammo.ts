import { item } from './define';
import type { ArrowTier, ItemDef } from './types';

/**
 * Arrows (POW-M6-32). They are items so recipes, the shop and the ledger can name them, but they
 * are never held in the Bag: `give` puts them in the avatar's quiver, `per` arrows to the item.
 * A bundle is what Brin sells. Slings keep no ammunition.
 */
const arrow = (id: string, tier: ArrowTier, per: number, value: number): ItemDef =>
  // Arrow tiers 0 to 2 are item tiers 1 to 3; the four above are made of tier 5 to 8 metal.
  item(id, 'misc', { value, tier: tier < 3 ? tier + 1 : tier + 2, ammo: { tier, per } });

export const AMMO_ITEMS: readonly ItemDef[] = [
  arrow('item.arrow_t0', 0, 1, 1),
  arrow('item.arrow_t1', 1, 1, 3),
  arrow('item.arrow_t2', 2, 1, 6),
  // Tier 5 and 6 heads (POW-M9-10A).
  arrow('item.arrow_t3', 3, 1, 11),
  arrow('item.arrow_t4', 4, 1, 17),
  // Tier 7 and 8 heads (POW-M9-10B).
  arrow('item.arrow_t5', 5, 1, 25),
  arrow('item.arrow_t6', 6, 1, 37),
  arrow('item.arrow_bundle', 0, 50, 33),
];

/** Every arrow tier, plain first. The quiver keeps a count for each. */
export const ARROW_TIERS: readonly ArrowTier[] = [0, 1, 2, 3, 4, 5, 6];
