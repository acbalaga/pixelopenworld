import { TIER56_CONSUMABLES } from './consumablesTier56';
import { TIER56_GEAR } from './gearTier56';
import { FROST_MATERIALS, MIRE_MATERIALS, TIER56_MATERIALS } from './materials';
import { TIER78_ITEMS } from './tier78';
import type { ItemDef } from './types';

/**
 * Every item design/15 adds as shared tier 5 and 6 content (POW-M9-10A). Systems that must not
 * pick them up before their regions are built (what Travelers make and talk about) read this list.
 */
export const TIER56_ITEMS: readonly ItemDef[] = [
  ...TIER56_MATERIALS,
  ...MIRE_MATERIALS,
  ...FROST_MATERIALS,
  ...TIER56_GEAR,
  ...TIER56_CONSUMABLES,
];

/** The region each tier's sources come with. */
const REGION_OF: Readonly<Record<number, string>> = {
  5: 'sunken_mire',
  6: 'frostspine',
  7: 'glass_desert',
  8: 'crown',
};

/** The regions that bring the tier 5 to 8 sources, until their maps are built. */
export const COMING_REGIONS: readonly string[] = ['glass_desert', 'crown'];

/**
 * Items no one in the world has yet: a tier waits until its region is built. Travelers have none to
 * sell, so the market does not trade them, or a full purse would buy the gear of two regions before
 * either opens. The ticket that builds a region takes it off the list above, and its tier goes on
 * sale. Arrows are not in the shared lists and are named here.
 */
export const NOT_YET: ReadonlySet<string> = new Set([
  ...[...TIER56_ITEMS, ...TIER78_ITEMS]
    .filter((i) => COMING_REGIONS.includes(REGION_OF[i.tier] ?? ''))
    .map((i) => i.id),
  ...(COMING_REGIONS.includes('glass_desert') ? ['item.arrow_t5'] : []),
  ...(COMING_REGIONS.includes('crown') ? ['item.arrow_t6'] : []),
]);
