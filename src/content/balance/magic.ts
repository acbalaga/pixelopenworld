/**
 * What a mage's gear does (POW-M9-18, owner 2026-12-25). Three weapons, one for each way to make
 * magic worth playing: a staff casts harder, a wand casts cheaper, and a rod's own blows give Focus
 * back. Caster cloth and charms trade defense for a deeper Focus pool, faster Focus and stronger
 * spells. Percents are whole numbers, Focus is in tenths of a point.
 */
export type MagicTier = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8;
type ByTier = Readonly<Record<MagicTier, number>>;

export const MAGIC = {
  /** A wand: what its holder pays for a spell, percent change. */
  wand: { focCostPct: -25 },
  /** A staff: what its holder's spells and bolts do on top of its power, percent. */
  staff: { spellPct: 10 },
  /** A rod: Focus back for each thing its own blow hits, in tenths, and the most from one blow. */
  rod: { focBack: 40, maxTargets: 2 },
  /**
   * A full set of caster cloth (hood, robe, skirt) by tier: Focus added to the pool in tenths, Focus
   * regeneration percent, and spell damage percent. Each piece gives its `share` of the set.
   */
  cloth: {
    focMax: { 1: 200, 2: 300, 3: 380, 4: 460, 5: 540, 6: 620, 7: 700, 8: 780 } as ByTier,
    focRegen: { 1: 20, 2: 40, 3: 48, 4: 56, 5: 64, 6: 72, 7: 80, 8: 88 } as ByTier,
    spellPct: { 1: 8, 2: 16, 3: 18, 4: 20, 5: 22, 6: 24, 7: 26, 8: 28 } as ByTier,
    /** Percent of the set each slot gives. */
    share: { head: 25, body: 50, legs: 25 },
  },
  /** A charm or an amulet, worn as the accessory: Focus added, in tenths, by tier. */
  charm: {
    focMax: { 1: 60, 2: 100, 3: 130, 4: 160, 5: 190, 6: 220, 7: 250, 8: 280 } as ByTier,
  },
} as const;
