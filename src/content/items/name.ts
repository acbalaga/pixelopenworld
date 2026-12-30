import { ITEMS } from './index';
import { ITEM_STRINGS } from '../strings/items';

/** What an item is called, or its id if it has no name. */
export const itemName = (id: string): string => ITEM_STRINGS[ITEMS[id]?.nameKey ?? ''] ?? id;
