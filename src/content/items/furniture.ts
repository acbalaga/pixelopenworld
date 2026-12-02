import { SHOP_BALANCE } from '../balance/shop';
import { PIECES } from '../furniture/pieces';
import { item } from './define';
import type { ItemDef } from './types';

/** Furniture pieces as items (POW-M6-07). They list under the Bag's "other" filter until placed. */
export const FURNITURE_ITEMS: readonly ItemDef[] = PIECES.map((p) =>
  item(p.item, 'misc', { value: p.value, tier: 1 }),
);

/**
 * Pell's pattern books (POW-M6-30). Reading one teaches two of the eight household recipes and
 * uses it up; the other four stay experiment-only. Which recipes is data here: the workbench
 * book teaches two workbench pieces, the loom book the two rugs (the only loom pieces there are).
 */
export const PATTERN_BOOKS = {
  carpenter: {
    item: 'item.pattern_carpenter',
    teaches: ['recipe.furn_small_chest', 'recipe.furn_small_table'],
  },
  weaver: {
    item: 'item.pattern_weaver',
    teaches: ['recipe.furn_rug_red', 'recipe.furn_rug_blue'],
  },
} as const;

export const PATTERN_BOOK_ITEMS: readonly ItemDef[] = Object.entries(PATTERN_BOOKS).map(
  ([who, b]) =>
    item(b.item, 'misc', {
      value: SHOP_BALANCE.patternBookValue[who as keyof typeof PATTERN_BOOKS],
      stack: 1,
      teaches: b.teaches,
    }),
);
