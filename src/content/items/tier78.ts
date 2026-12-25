import { TIER78_CONSUMABLES } from './consumablesTier78';
import { TIER78_GEAR } from './gearTier78';
import { TIER78_MATERIALS } from './materials';
import type { ItemDef } from './types';

/**
 * Every item design/16 adds as shared tier 7 and 8 content (POW-M9-10B). Systems that must not pick
 * them up before their regions are built read this list, as they do `tier56.ts`.
 */
export const TIER78_ITEMS: readonly ItemDef[] = [
  ...TIER78_MATERIALS,
  ...TIER78_GEAR,
  ...TIER78_CONSUMABLES,
];
