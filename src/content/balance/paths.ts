/** Path requirements and gifts (M3-08, design/11 "Paths authored in M3"). Starting values for M3-12 to tune. */
export const PATHS_BALANCE = {
  /** Most Paths worn at once. */
  maxWorn: 3,
  duelist: { skill: 15, kills: 60, untouched: 10, critPct: 5 },
  bulwark: { skill: 15, parries: 40, blockStaPct: -30 },
  emberhand: { skill: 15, damage: 3000, emberFocPct: -15 },
  tidecaller: { skill: 15, wet: 150, wetTicksPct: 50 },
  forager: { skill: 15, gathered: 300, yield: 1 },
  prospector: { skill: 15, gathered: 200, durabilityLossPct: -50 },
  anvilHand: { skill: 15, crafted: 25, repairs: 20 },
  quickNeedle: { skill: 15, crafted: 25, dodgeRecoverTicks: 2 },
  hearthCook: { skill: 15, dishes: 40, recipes: 10, fedTicksPct: 25 },
  wildEater: { skill: 15, raw: 40, rawFoodPct: 100 },
  haggler: { skill: 15, won: 30, buyPct: -5 },
  fairDealer: { sales: 60, purseRegenPct: 100 },
  busker: { skill: 15, songs: 30, songTicksPct: 50 },
  shadow: { skill: 15, sneaks: 60, hideSpeedPct: 20 },
  /** Mossfriend: meetings counted since the last Mossling kill, over this many in-game days with none. */
  mossfriend: { meets: 30, days: 3, radiusPx: 48, leavePx: 72 },
  pestward: { kills: 200, tierDamagePct: 20 },
  // The M8 Paths (POW-M8-09 part D, design/14 section 6). Times are real play time at 30 ticks a
  // second ("hours" in the design read as hours of play), distances in tiles (one tile is a metre).
  /** Sea Legs: three hours aboard and moving, and a Cutter built. */
  seaLegs: { sailTicks: 3 * 3600 * 30, cutters: 1, boatSpeedPct: 10 },
  /** Deep Delver: the lowest level of this many mines reached. */
  deepDelver: { mines: 3 },
  /** Tidewatcher: on the flats at the week's lowest tide in this many different weeks. */
  tidewatcher: { weeks: 4, forecast: 2 },
  /** Stormchaser: two hours outdoors in storms, one of them aboard at sea. */
  stormchaser: { stormTicks: 2 * 3600 * 30, seaTicks: 3600 * 30 },
  /** Shaftmaster: three Ironvale shafts claimed and 500 ore from Routines. */
  shaftmaster: { shafts: 3, ore: 500, crateSlots: 10 },
  /** Hand Miner: 2,000 ore mined by hand with no Routine running; the sweet window on veins widens. */
  handMiner: { ore: 2000, sweetTicks: 2 },
  /** Oathsworn: musters answered with the Iron Oath. */
  oathsworn: { musters: 10, raidPayPct: 20 },
  /** Union Hand: quality commissions finished with the Brass Union. A score point is 2.5 points of chance. */
  unionHand: { commissions: 10, fineScore: 2 },
  /** Market Maker: Traveler buy orders filled. */
  marketMaker: { orders: 50, premiumPct: 10 },
  /** Hard Bargainer: own buy orders filled under the going price. */
  hardBargainer: { orders: 20 },
  /** Fogwalker: crossings of the deep wood in fog, each at least `chunks` chunks from where it began. */
  fogwalker: { crossings: 10, chunks: 2 },
  /** Lamplighter: lanterns hung over time. */
  lamplighter: { hung: 50, radiusPct: 100 },
  /** Bossbreaker and Peacemaker: the three M8 regional bosses, by fight or without one. */
  bossbreaker: { bosses: 3, telegraphTicks: 6 },
  peacemaker: { bosses: 3, keeperFriendPct: 100 },
  /** Strong Stroke: tiles swum. */
  strongStroke: { tiles: 5000, swimDrainPct: -50 },
  /** Cragfoot: ledges climbed. */
  cragfoot: { ledges: 50, climbStaPct: -50 },
  /** The last 28 Paths (POW-M9-10 part C, `content/paths/last.ts`): how many of each deed, and the gifts that are not percents. */
  last: {
    /** Blows with a blade within `spellWindow` ticks of a spell on the same foe. */
    spellStrikes: 200,
    spellWindow: 60,
    /** Tenths of a point of Focus a weapon's blow gives back. */
    strikeFocus: 5,
    duels: 25,
    campMeals: 40,
    harvests: 400,
    kindsTamed: 12,
    nightsOut: 20,
    coinEarned: 100_000,
    gifts: 100,
    blocks: 20_000,
    revealBlocks: 2,
    goodFriends: 20,
    tablets: 60,
    focus: 100,
    songsPlayed: 100,
    dungeons: 20,
    waystones: 36,
    brews: 150,
    bombs: 100,
    fishKinds: 60,
    sledRuns: 40,
    /** Pacifist: Waystones attuned since the last kill, over this many days with none. */
    quietWaystones: 8,
    quietDays: 7,
    kills: 3000,
    falls: 50,
    untouched: 150,
    failedCrafts: 60,
    masterworks: 60,
    chests: 120,
    boughtBack: 25,
    straysFed: 100,
    lockedDoors: 40,
  },
} as const;

/** The three M8 regional bosses (design/14 section 6). The Gatekeeper arrives with POW-M8-08 B1. */
export const M8_REGIONAL_BOSSES: readonly string[] = [
  'boss.veiled_stag',
  'boss.old_coil',
  'boss.gatekeeper',
];
