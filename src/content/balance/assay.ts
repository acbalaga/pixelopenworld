/**
 * The assay office on Assay Row (POW-M8-08 part C2, regions/04-ironvale section 4): Marta grades ore
 * by its quality and buys it. Graded ore pays better than at any counter: the grade replaces the
 * counter's quality step, and the office adds its premium. Paid from Marta's purse; ledger entry
 * `assay`, bounded with shop sales.
 */
export const ASSAY = {
  /** The ores the office grades and buys. */
  ores: [
    'item.copper_ore',
    'item.iron_ore',
    'item.cobalt_ore',
    'item.deepiron_ore',
  ] as readonly string[],
  /** Percent of a counter's sale price (`SHOP_BALANCE.sellPct`) paid for Common ore. */
  premiumPct: 120,
  /** Percent by grade: Common, Fine, Superior, Masterwork. */
  gradePct: [100, 140, 190, 280] as readonly number[],
} as const;
