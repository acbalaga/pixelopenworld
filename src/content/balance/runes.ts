/**
 * Runes above tier 2, and what old gear is worth at the tinker bench (POW-M9-23). Powers and pools
 * stay near what two of the old runes on one piece gave: a piece now holds one of a kind. In the
 * fight simulator the best kit ends a boss up to a tenth sooner than the best one before.
 */
export const RUNES = {
  /** What each rune adds, by its tier. Pools in tenths, the critical chance in percent. */
  power: { 3: 5, 4: 6, 5: 7, 6: 8, 7: 9, 8: 10 },
  defense: { 3: 3, 5: 4, 7: 5, 8: 6 },
  stamina: { 3: 140, 5: 180, 7: 240 },
  focus: { 3: 140, 5: 180, 7: 240 },
  crit: { 4: 4, 6: 5, 8: 6 },
  /** A rune goes on a piece of its own tier or better. Those up to this tier go on anything. */
  anyTier: 2,
  /** Dust in each rune above tier 2, and the tier from which it is the bright kind. */
  dust: 2,
  brightFrom: 5,
  /** Gear broken down at the tinker bench: this share of each ingredient comes back, percent. */
  backPct: 50,
  /** Dust from a piece, by its tier, and more for each rune on it. */
  dustOf: { 1: 1, 2: 1, 3: 2, 4: 2, 5: 1, 6: 1, 7: 2, 8: 2 } as Readonly<Record<number, number>>,
  dustPerRune: 1,
} as const;
