import type { ItemDef } from './types';
import { TIER34_GEAR } from './gearTier34';
import { TIER34_MATERIALS } from './materials';
import { TIER34_POTIONS } from './consumablesTier34';

/**
 * Every item design/14 adds as shared tier 3 and 4 content (POW-M8-09 part A): materials, gear and
 * consumables. Systems that must not pick them up yet (the Travelers' activity pools, until
 * POW-M8-10 part B) read this list.
 */
export const TIER34_ITEMS: readonly ItemDef[] = [
  ...TIER34_MATERIALS,
  ...TIER34_GEAR,
  ...TIER34_POTIONS,
];
