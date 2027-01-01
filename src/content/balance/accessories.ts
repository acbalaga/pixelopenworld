/**
 * What an accessory does for its wearer (POW-M12-20, owner 2027-01-01). Two are worn at once, never
 * two of a kind, so a character picks a pair. Ten kinds, one of each at every tier, each for one way
 * to play: different, not stronger. Percents are whole numbers, Focus is in tenths of a point,
 * Health in points, windows in ticks.
 */
export type AccessoryTier = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8;
type ByTier = Readonly<Record<AccessoryTier, number>>;

export const ACCESSORIES = {
  /** A ring: more critical hits. */
  ring: { critPct: { 1: 2, 2: 2, 3: 3, 4: 3, 5: 4, 6: 4, 7: 5, 8: 6 } as ByTier },
  /** A belt or a band: the most defense of any, and more Health. */
  belt: { hpMax: { 1: 6, 2: 9, 3: 12, 4: 15, 5: 18, 6: 21, 7: 24, 8: 27 } as ByTier },
  // A charm or an amulet: Focus, in `MAGIC.charm` (`balance/magic.ts`).
  /** A clasp, for whoever holds a shield: what a block costs in Stamina, percent change. */
  clasp: {
    blockStaPct: { 1: -10, 2: -12, 3: -14, 4: -16, 5: -18, 6: -20, 7: -22, 8: -24 } as ByTier,
  },
  /** A feather, for quick feet: Health a perfect dodge gives back. */
  feather: { dodgeHp: { 1: 2, 2: 3, 3: 4, 4: 5, 5: 6, 6: 7, 7: 8, 8: 9 } as ByTier },
  /** A thorn: what burns, bleeding and poison of the wearer's do, percent more. */
  thorn: { dotPct: { 1: 20, 2: 25, 3: 30, 4: 35, 5: 40, 6: 45, 7: 50, 8: 60 } as ByTier },
  /** A bell: songs last longer, and what the wearer heals with Mending is worth more. Percent. */
  bell: {
    songTicksPct: { 1: 10, 2: 12, 3: 14, 4: 16, 5: 18, 6: 20, 7: 22, 8: 24 } as ByTier,
    healPct: { 1: 5, 2: 6, 3: 7, 4: 8, 5: 9, 6: 10, 7: 11, 8: 12 } as ByTier,
  },
  /** A whistle: a tamed companion's blows are worth more. Percent. */
  whistle: { companionPct: { 1: 6, 2: 8, 3: 10, 4: 12, 5: 14, 6: 16, 7: 18, 8: 20 } as ByTier },
  /** A veil pin: how far off creatures notice the wearer, percent change. */
  veil: { noticedPct: { 1: -8, 2: -10, 3: -12, 4: -14, 5: -16, 6: -18, 7: -20, 8: -22 } as ByTier },
  /** A loupe: a wider sweet window when gathering, and points toward Fine when crafting. */
  loupe: {
    sweetWindowTicks: { 1: 1, 2: 1, 3: 1, 4: 2, 5: 2, 6: 2, 7: 3, 8: 3 } as ByTier,
    fineScore: { 1: 1, 2: 1, 3: 2, 4: 2, 5: 3, 6: 3, 7: 4, 8: 5 } as ByTier,
  },
  /** The seven new kinds guard a little, as an off-hand piece does: defense at tier 2. */
  defense: 1,
  /** Coin value at tier 1 and tier 2. The tiers above follow the gear curve. */
  value: { 1: 22, 2: 50 },
  /** Durability at tier 1 and tier 2, likewise. */
  durability: { 1: 40, 2: 60 },
} as const;

/** The kinds added by POW-M12-20, in the order lists show them. */
export const NEW_ACCESSORY_KINDS = [
  'clasp',
  'feather',
  'thorn',
  'bell',
  'whistle',
  'veil',
  'loupe',
] as const;
export type NewAccessoryKind = (typeof NEW_ACCESSORY_KINDS)[number];
/** Every kind a character wears one of at most. A hat or a cloak found once is a kind of its own. */
export type AccessoryKind = 'ring' | 'belt' | 'charm' | NewAccessoryKind;
