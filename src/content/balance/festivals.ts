/**
 * The harvest fair and Performance (POW-M6-10, design/13 section 8, design/05). Every number is
 * data. Times are sim ticks (30 a second), distances tiles, scores plain numbers where more wins.
 */
// New contests go last, so the rivals' hashes of the older ones are unchanged: the boat race
// (POW-M8-06 C2e), then the winter festival's three (POW-M9-05 part B).
export const CONTESTS = [
  'cooking',
  'crop',
  'fishing',
  'music',
  'pit',
  'race',
  'boatRace',
  'sledRace',
  'soup',
  'lanterns',
] as const;
export type Contest = (typeof CONTESTS)[number];

/** How a contest is entered: now, with something from the Bag, or by playing it out. */
export const FAIR = {
  /** Hearthford's tiles: its top left and its side. A test checks it against the baked town. */
  hub: { x: 164, y: 164, size: 56 },
  /** Chance a Traveler's social stretch is spent at the fair, while it is on (POW-M5-27's hook). */
  festivalPull: 0.7,
  /** The fountain, its wishing tile to the south, and the stage beside it, in region tiles. */
  fountain: { x: 189, y: 196 },
  wishSpot: { x: 189, y: 198 },
  stage: { x: 191, y: 195, w: 6, h: 3 },
  /** Where the player stands to play the stage: the tile in front of it. */
  stageSpot: { x: 194, y: 198 },
  /** Fair day dressing, as region tiles of the square (drawn on the day only, never saved). */
  dressing: {
    bunting: [
      [180, 187],
      [186, 187],
      [197, 187],
      [203, 187],
      [180, 199],
      [203, 199],
    ],
    stalls: [
      [183, 192],
      [185, 192],
      [187, 192],
    ],
    hay: [
      [198, 196],
      [199, 196],
    ],
  } as { bunting: number[][]; stalls: number[][]; hay: number[][] },
  /** Hearthford's square, in region tiles: where a song earns tips. */
  square: { x: 180, y: 187, w: 24, h: 13 },
  /** The stall keeper: the tile you buy from. */
  stallSpot: { x: 185, y: 194 },
  /** Tokens: 1st, 2nd, 3rd, and for the rest of the field. The fair's cap is every first place. */
  tokens: { place: [5, 3, 2] as readonly number[], enter: 1, perFair: 30 },
  /** The field a score is ranked against: Travelers entered in each contest. */
  rivals: 5,
  /** How the fair is seen from afar by the calendar. */
  season: 'autumn',
  day: 4,
  /** Fair goods bought per fair, at most, by kind. */
  limit: { seed: 6, furniture: 1, hat: 1 },
  /** The ribbon each first place pins on the trophy stand. */
  ribbons: { place: 1 },
} as const;

/**
 * The summer festival at Port Brine (POW-M8-06 C2e, design/13 section 8). One in-game day on the
 * same footing as the harvest fair: a hub, dressing and two contests, the fishing derby (the sea
 * table counts) and the boat race. Its tokens are the fair's tokens, within the same cap, and are
 * spent at the harvest fair's stall.
 */
export const SUMMER = {
  /** Port Brine and its piers, in region tiles. */
  hub: { x: 128, y: 96, w: 128, h: 96 },
  /** Dressing, as region tiles of the harbor square (drawn on the day only, never saved). */
  dressing: {
    bunting: [
      [180, 133],
      [188, 133],
      [196, 133],
      [204, 133],
      [180, 154],
      [204, 154],
    ],
  } as { bunting: number[][] },
} as const;

/**
 * The Long Night at Highhearth (POW-M9-05 part B, regions/06-frostspine section 9): one in-game day in
 * winter. A soup contest, a sled race on the Long White against Travelers' times, and after dark the
 * lanterns, carried from the Great Hearth round the court's braziers and up to the bell tower. Its
 * tokens are the fair's, within the same cap, and are spent at the harvest fair's stall.
 */
export const WINTER = {
  /** Highhearth, in region tiles. */
  hub: { x: 160, y: 160, w: 96, h: 96 },
  /** The square the crowd gathers in. */
  place: 'highhearth.hearth_court',
  /** Dressing, as region tiles of the Hearth Court (drawn on the day only, never saved). */
  dressing: {
    bunting: [
      [190, 198],
      [198, 198],
      [208, 194],
      [225, 196],
      [190, 210],
      [225, 210],
    ],
  } as { bunting: number[][] },
} as const;

/** Contest scoring. All higher-is-better. */
export const SCORING = {
  cooking: {
    /** A dish scores from its tier and quality, then the three judges. */
    tier: 20,
    quality: 10,
    judge: { loved: 15, liked: 8, neutral: 0, disliked: -8 } as Record<string, number>,
    /** The Traveler judge likes a dish by a roll: this chance, for this many points. */
    travelerLikes: 0.5,
    travelerPoints: 8,
    judges: ['npc.cook', 'npc.reeve'] as readonly string[],
  },
  crop: {
    /** A giant is above every ordinary crop: its base is higher than any ordinary score. */
    giant: 1000,
    /** A giant's weight, 60 to 100, grows with the soil and the roll. */
    weightBase: 60,
    weightSoil: 8,
    weightRoll: 16,
    quality: 20,
    soil: 10,
    tier: 5,
  },
  fishing: {
    /** The biggest fish, in cm, is the score. */
    perCm: 1,
  },
  music: {
    /** Rhythm out of 100, plus the song's tier. */
    tier: 10,
  },
  pit: {
    /** Three bouts, each win this many points. */
    bouts: 3,
    perWin: 100,
  },
  race: {
    /** Score is `cap` minus the ticks the lap took, never below 0. */
    cap: 3000,
    /** The lap, in region tiles: start and finish, then each corner to pass in order. */
    start: { x: 166, y: 166 },
    corners: [
      { x: 217, y: 166 },
      { x: 217, y: 217 },
      { x: 166, y: 217 },
    ],
    /** A checkpoint counts within this many tiles. */
    near: 3,
    /** A run is dropped if it takes longer than this (ticks). */
    maxTicks: 2400,
  },
  /**
   * The boat race: a buoy course in the harbor, sailed aboard any boat. `start` is the line (the
   * first and last buoy), `corners` the buoys to round in order. Score is `cap` less the ticks.
   */
  boatRace: {
    cap: 5400,
    start: { x: 246, y: 138 },
    corners: [
      { x: 292, y: 126 },
      { x: 312, y: 146 },
      { x: 292, y: 172 },
    ],
    near: 4,
    maxTicks: 4500,
  },
  /**
   * The sled race: the best clean ride down this run before dark. Score is `cap` less the ticks. A
   * clean ride takes about 250.
   */
  sledRace: { cap: 1000, run: 'long_white' },
  /** The soup contest: judged like the cooking contest, but only a dish from the pot may enter. */
  soup: { station: 'pot', judges: ['npc.ursel', 'npc.magnus'] as readonly string[] },
  /**
   * The lanterns, after dark only: from the Great Hearth past the court's two south braziers and up to
   * the foot of the bell tower. Score is `cap` less the ticks.
   */
  lanterns: {
    cap: 1800,
    start: { x: 217, y: 206 },
    corners: [
      { x: 223, y: 217 },
      { x: 193, y: 217 },
    ],
    finish: { x: 182, y: 180 },
    near: 3,
    maxTicks: 1700,
  },
  /** What a Traveler scores, as a spread around a mean, by contest. */
  rival: {
    cooking: { mean: 55, spread: 40 },
    crop: { mean: 45, spread: 40, giantChance: 0.12 },
    fishing: { mean: 30, spread: 24 },
    music: { mean: 55, spread: 40 },
    pit: { mean: 150, spread: 200 },
    race: { mean: 1900, spread: 600 },
    boatRace: { mean: 2900, spread: 900 },
    sledRace: { mean: 690, spread: 110 },
    soup: { mean: 115, spread: 70 },
    lanterns: { mean: 780, spread: 300 },
  } as Record<string, { mean: number; spread: number; giantChance?: number }>,
} as const;

/** Songs and the stage. */
export const PERFORM = {
  /** Most tips a song earns in a town in one in-game day, in coin. */
  tipsPerDayMax: 60,
  /** Coin per tip at tier 1, by tier, before the rhythm scales it. */
  tipByTier: [2, 4, 7, 10] as readonly number[],
  /** Ticks between song beats at the start, and the window a tap counts in, each side. */
  beatTicks: 15,
  windowTicks: 5,
  /** A song is played for this many beats at tier 1, plus one per tier. */
  beatsBase: 8,
  beatsPerTier: 2,
  /** Rhythm needed for the song's effect (percent), and the least that counts as played. */
  passPct: 50,
  /** Focus a song costs, tenths. */
  focusCost: 100,
  /** Cooldown between songs, ticks. */
  cooldown: 90,
  /** Ticks before the first beat of a song, to get ready. */
  leadTicks: 45,
  /** Most Travelers and people who count as listeners for a tip. */
  listenersMax: 5,
  /** Travelers within this many px of the player listen, when the song is at the stage or square. */
  listenPx: 160,
  /** Hum of Courage reaches party members within this many px. */
  partyPx: 200,
  /** Stamina restored by a party song, tenths, for the singer and each member. */
  staminaTenths: 400,
  /** Creatures of at most this tier calm for this many ticks. */
  calmTier: 3,
  calmTicks: 300,
  calmRadiusPx: 120,
} as const;
