import { item } from './define';
import type { ItemDef } from './types';

/**
 * Arrows (POW-M6-32). They are items so recipes, the shop and the ledger can name them, but they
 * are never held in the Bag: `give` puts them in the avatar's quiver, `per` arrows to the item.
 * A bundle is what Brin sells. Slings keep no ammunition.
 */
const arrow = (id: string, tier: 0 | 1 | 2, per: number, value: number): ItemDef =>
  item(id, 'misc', { value, tier: tier + 1, ammo: { tier, per } });

export const AMMO_ITEMS: readonly ItemDef[] = [
  arrow('item.arrow_t0', 0, 1, 1),
  arrow('item.arrow_t1', 1, 1, 3),
  arrow('item.arrow_t2', 2, 1, 6),
  arrow('item.arrow_bundle', 0, 50, 33),
];
