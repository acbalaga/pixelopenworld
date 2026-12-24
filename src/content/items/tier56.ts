import { TIER56_CONSUMABLES } from './consumablesTier56';
import { TIER56_GEAR } from './gearTier56';
import { FROST_MATERIALS, MIRE_MATERIALS, TIER56_MATERIALS } from './materials';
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

/** The regions that bring the tier 5 and 6 sources, until their maps are built. */
export const COMING_REGIONS: readonly string[] = [];

/**
 * Items no one in the world has yet: tier 5 until Sunken Mire is built, tier 6 until Frostspine is.
 * Travelers have none to sell, so the market does not trade them, or a full purse would buy the
 * gear of two regions before either opens. The ticket that builds a region takes it off the list
 * above, and its tier goes on sale.
 */
export const NOT_YET: ReadonlySet<string> = new Set(
  TIER56_ITEMS.filter((i) =>
    COMING_REGIONS.includes(i.tier === 5 ? 'sunken_mire' : 'frostspine'),
  ).map((i) => i.id),
);
