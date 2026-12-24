/**
 * Trainers (POW-M8-30, owner 2026-12-23: "Trainers for skills with cap and at a cost", and "Stop at
 * each Trial"). Whoever gives a skill's Trials teaches that skill for coin, one point a lesson, up
 * to the highest Trial they set and never past a Trial not yet passed.
 *
 * The price is a share of the XP the lesson pays, set against what an hour by hand earns. A fighter
 * makes about 800 coin and 8,900 XP an hour (reports/housing-pricing.md, reports/xp-rate.md), so an
 * hour's XP is worth about 9 coin in 100. The first band asks about twice that: the coin takes
 * longer to earn than the points do, so a lesson suits a skill the player would rather not grind,
 * paid with coin they already have. Later bands ask more, as later regions pay more.
 */
export const TRAINERS = {
  /** Coin for each 100 XP, by the points the pupil has. The last band whose `from` is reached holds. */
  coinPer100Xp: [
    { from: 0, coin: 20 },
    { from: 15, coin: 35 },
    { from: 30, coin: 50 },
    { from: 50, coin: 70 },
    { from: 75, coin: 100 },
  ],
  /** No trainer teaches past this, whatever Trials they set. */
  maxPoints: 100,
} as const;
