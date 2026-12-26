/**
 * What the off hand does besides holding a shield (POW-M9-23, owner 2026-12-26). Five kinds of
 * support piece, one of each at every tier: an orb and a tome for whoever casts, a sideblade, a
 * quiver and a bracer for whoever fights. A shield keeps the most defense and the only guard. Percents
 * are whole numbers, Focus is in tenths of a point, Health in points.
 */
export type OffHandTier = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8;
type ByTier = Readonly<Record<OffHandTier, number>>;

export const OFF_HAND = {
  /** An orb: spells, and a magic weapon's own blows, hit harder. Percent. */
  orb: {
    spellPct: { 1: 6, 2: 7, 3: 8, 4: 9, 5: 10, 6: 11, 7: 12, 8: 13 } as ByTier,
  },
  /** A tome: a deeper Focus pool that fills faster, and a ward on its first page (Health). */
  tome: {
    focMax: { 1: 80, 2: 120, 3: 150, 4: 190, 5: 220, 6: 250, 7: 280, 8: 320 } as ByTier,
    focRegen: { 1: 10, 2: 15, 3: 18, 4: 21, 5: 24, 6: 27, 7: 30, 8: 33 } as ByTier,
    hpMax: { 1: 8, 2: 12, 3: 16, 4: 20, 5: 24, 6: 28, 7: 32, 8: 36 } as ByTier,
  },
  /** A sideblade: more critical hits, and a dodge costs less Stamina (percent change). */
  sideblade: {
    critPct: { 1: 6, 2: 7, 3: 8, 4: 9, 5: 10, 6: 11, 7: 12, 8: 13 } as ByTier,
    dodgeCost: { 1: -10, 2: -12, 3: -14, 4: -16, 5: -18, 6: -20, 7: -22, 8: -24 } as ByTier,
  },
  /** A quiver: arrows hit harder, and some come back to it (chance of keeping each, percent). */
  quiver: {
    arrowPct: { 1: 3, 2: 3, 3: 4, 4: 4, 5: 5, 6: 5, 7: 6, 8: 6 } as ByTier,
    arrowSavePct: { 1: 20, 2: 22, 3: 24, 4: 26, 5: 28, 6: 30, 7: 32, 8: 35 } as ByTier,
  },
  /** A bracer: blows of a held weapon fill a creature's stagger bar faster, and more Health. */
  bracer: {
    staggerPct: { 1: 20, 2: 22, 3: 24, 4: 26, 5: 28, 6: 30, 7: 32, 8: 35 } as ByTier,
    hpMax: { 1: 6, 2: 9, 3: 12, 4: 15, 5: 18, 6: 21, 7: 24, 8: 27 } as ByTier,
  },
  /**
   * Defense of a piece at tier 2, moved along the gear curve as a shield's is. An iron shield has 6
   * and a tower shield 8, and only a shield can block.
   */
  defense: { orb: 0, tome: 1, sideblade: 1, quiver: 1, bracer: 3 },
  /** Coin value at tier 1 and tier 2. The tiers above follow the gear curve. */
  value: { 1: 28, 2: 60 },
  /** Durability at tier 1 and tier 2, likewise. */
  durability: { 1: 60, 2: 100 },
} as const;

/** The five kinds, in the order lists show them. */
export type OffHandKind = keyof typeof OFF_HAND.defense;
