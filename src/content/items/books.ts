import { SHOP_BALANCE } from '../balance/shop';
import { item } from './define';
import type { ItemDef } from './types';

/**
 * Pell's pattern books (POW-M6-30). Reading one teaches the two household recipes named on it
 * (the data is `teaches`), and a recipe already known is skipped. The other four of the eight
 * household recipes stay experiment-only.
 */
export const PATTERN_BOOKS = {
  carpenter: 'item.pattern_carpenter',
  weaver: 'item.pattern_weaver',
} as const;

const book = (id: string, teaches: readonly string[]): ItemDef =>
  item(id, 'misc', { value: SHOP_BALANCE.patternBookValue, stack: 1, teaches });

export const BOOK_ITEMS: readonly ItemDef[] = [
  // Two workbench pieces.
  book(PATTERN_BOOKS.carpenter, ['recipe.furn_stool', 'recipe.furn_small_table']),
  // Two loom pieces.
  book(PATTERN_BOOKS.weaver, ['recipe.furn_rug_red', 'recipe.furn_rug_blue']),
];
