/**
 * The Unwritten (POW-M11-02, design/17): the numbers its land is made from. Chunks and tiles are counted
 * from the north west corner of the Continent, whose footprint is cut out of the middle of it.
 */
export const FAR = {
  /** The land's own seed. A constant, never a save's: everyone walks the same land. */
  seed: 0x5_11_4e_d1,
  /**
   * The Continent's footprint, in chunks: four lands across and three down, twelve chunks each. It sits far
   * from the map's corner, so no tile anyone can walk to has a number below zero.
   */
  footprint: { x: 8192, y: 8192, w: 48, h: 36 },
  /** Tiles a land of the Continent is across. */
  cell: 384,
  /** How far the wall round the Continent juts out here and there, and how much of it a way out keeps clear. */
  wall: { jut: 9, scale: 13, clear: 26 },
  /** Where the sea closes the east (north of the Continent) and the rest of the south, tiles; and its shore. */
  sea: { east: 52 * 32, south: 14 * 32, wander: 20, scale: 46, sand: 6 },
  /**
   * The lands lie in rows of cells, each row half a cell off the last, and three kinds of cell never touch
   * their own kind. `top` is the row line the ways out were measured from. Warps are in tiles, either way.
   */
  lands: {
    w: 16 * 32,
    h: 11 * 32,
    top: 3 * 32,
    warp: 86,
    warpScale: 250,
    fray: 7,
    frayScale: 15,
  },
  /** The kinds of ground within a land: how broad a patch is, tiles. */
  patch: { scale: 58, fine: 17 },
  /** Raised ground: how broad, and where along its edge the cliff gives out and can be walked up. */
  rise: { scale: 74, fine: 21, gap: 12, gapAbove: 34000 },
  /** An old track: how long, how far it strays, how broad, and what it keeps clear beside it. Tiles. */
  track: {
    length: 576,
    stray: 14,
    strayScale: 70,
    bend: 3,
    bendScale: 22,
    half: 2,
    clear: 5,
    /** Percent of its tiles still laid, where it starts and where it ends. */
    laid: { from: 96, to: 52 },
  },
  /** Tiles round a landing that hold nothing. */
  landing: 7,
  /**
   * How hard the land is, by chunks from the Continent (design/17, Distance and difficulty): as hard as
   * the land beside it, then up one tier at a time to 8, then two steps past it.
   */
  bands: { climb: 18, eight: 44, nine: 70, ten: 105 },
} as const;
