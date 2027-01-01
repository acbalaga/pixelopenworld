/** Requests, boards and Renown. Starting values for M3-12 to tune. */
export const REQUEST_BALANCE = {
  /** The region of the slice, and the one whose Renown rises when a giver has no region of its own. */
  homeRegion: 'dawnmeadow',
  /** Home Renown at which the far or weighty authored jobs are offered (G4 playtest). */
  knownTownRenown: 2,
  /** Every request board, with the region whose Renown its jobs raise. */
  boards: {
    'board.square': 'dawnmeadow',
    'board.mossgate': 'whisperwood',
    'board.port_brine': 'saltreach',
    'board.stiltwater': 'sunken_mire',
    'board.highhearth': 'frostspine',
    'board.mirage': 'glass_desert',
  } as Readonly<Record<string, string>>,
  /** Requests posted at each board at dawn. */
  boardSize: 3,
  /** The most standing requests a player can hold at once. Jobs people give are never refused. */
  maxActive: 8,
  /** Finished standing requests kept in the journal. Older ones are dropped. */
  keepDoneStanding: 10,
  /** How many dialogue nodes deep the giver mark walks (POW-M4-22D). */
  giverMarkDepth: 8,
  /** Ticks between two looks at the map for a request that wants one of a whole land (POW-M9-25). */
  mapLookTicks: 30,
  /** Pixel length limit of a filled title (design/09). */
  titleMax: 24,

  /** How far past a place's walls a song still counts as sung there, in tiles: an inn's yard is in hearing. */
  songHearTiles: 8,

  renown: {
    /** Each Trial passed raises the region's Renown by this. */
    perTrial: 1,
    /** Every this many coin of sales in a region gives 1 Renown there. */
    tradeCoin: 200,
    /** Renown a standing request gives. */
    standing: 1,
    /** No region's Renown goes past this. */
    max: 1000,
  },

  /** Standing request templates. Quantities are inclusive ranges. Rewards are a share of value. */
  standing: {
    gather: { qty: [4, 8], maxQty: 12, coinPct: 160, minCoin: 8 },
    deliver: { qty: [2, 4], maxQty: 6, coinPct: 190, minCoin: 10 },
    // About what an authored job of the same tier pays for each creature. One for every tier there is.
    defeat: { qty: [3, 6], maxQty: 8, coinPerTier: [0, 12, 16, 20, 24, 45, 65, 90, 140] },
    /** A board rerolls a job naming an item or creature already posted that day, this many times. */
    dedupeTries: 6,
  },
  /**
   * Boards in a land whose goods are worth more: the dearest item a job there asks for, and the most
   * its goods are worth together. Under the two caps below Mirage had one thing to ask for
   * (quest audit, bug 24). A job's pay stays under what a hunt there pays.
   */
  dearBoards: {
    'board.mirage': { ask: 160, job: 200 },
  } as Readonly<Record<string, { ask: number; job: number }>>,
  /** The dearest item a standing request will ask for, by value, so a request stays a small job. */
  maxAskValue: 60,
  /**
   * The most a job's goods are worth together: dearer things are asked for in smaller numbers. It
   * keeps a tier 3 board near the pay of the region's authored jobs (POW-M8-25). Of Dawnmeadow's
   * goods only its better fish and ores reach it.
   */
  maxJobValue: 90,
} as const;
