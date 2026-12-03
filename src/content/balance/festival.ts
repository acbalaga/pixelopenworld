/**
 * The festivals (POW-M6-10, design/13 section 8). Every number the fair rules use is here.
 */
export const FAIR = {
  /** Tokens for 1st, 2nd and 3rd, and for entering and placing lower. At most `perFairMax` a fair. */
  tokens: { place: [5, 3, 2] as readonly number[], enter: 1, perFairMax: 30 },
  /** Rivals in each contest: the player places among `rivals + 1`. */
  rivals: 5,
  /** Cooking: points for a dish's tier and quality, and for each of the three judges who like it. */
  cooking: { perTier: 10, perQuality: 5, perJudge: 8, judges: ['npc.cook', 'npc.reeve'] as const },
  /** Largest crop: a giant always scores above `giantFloor`; a plain crop never reaches it. */
  crop: { perQuality: 8, perTier: 4, giantFloor: 100, giantWeight: [20, 80] as readonly number[] },
  /** Music: points for the rhythm (0 to 1 of the beats) and for the song's tier. */
  music: { perAccuracy: 100, perTier: 10 },
  /** Pit bracket: points a bout won and for health left (0 to 100 percent), three bouts. */
  pit: { bouts: 3, perWin: 100, perHealthPct: 0.3 },
  /** Race: the score is `ceilingTicks` less the lap time in ticks, so a faster lap scores more. */
  race: { ceilingTicks: 3000 },
  /** What the rivals score in each contest, bottom to top, rolled from the world seed and year. */
  rivalRange: {
    cooking: [24, 70],
    crop: [20, 90],
    fishing: [18, 55],
    music: [40, 130],
    pit: [60, 260],
    race: [1500, 2000],
  } as const,
  /** Performance (POW-M6-10): listeners in earshot, the tip each pays at full accuracy, the radius. */
  perform: { listenRadiusPx: 140, tipPerListener: 4, minAccuracy: 0.5, xp: 12 },
  /** The tip a song earns from one listener, and the most that can be earned in an in-game day. */
  tipsPerDayMax: 60,
  /** The fair stall's limited goods, each once per fair, with their price in tokens. */
  stall: {
    'item.seed_pumpkin': 2,
    'item.seed_honeyvine': 3,
    'item.furn_fair_bunting': 3,
    'item.furn_fair_scarecrow': 6,
    'item.furn_fair_wreath': 4,
    'item.furn_fair_lantern_string': 4,
    'item.furn_fair_hay_seat': 3,
    'item.furn_fair_pumpkin_lamp': 5,
    'item.fair_hat': 8,
  } as Readonly<Record<string, number>>,
  /** The pull of the fair on a Traveler's social activity (design/13 section 8). */
  festivalPull: 0.7,
} as const;
