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
  bands: {
    climb: 18,
    eight: 44,
    nine: 70,
    ten: 105,
    /** The tier from which the fells' cold and the waste's heat are at their worst. */
    harsh: 8,
  },
} as const;

/** What a creature out here is worth at a tier, percent of a tier 8 one: the middle of the Continent's commons. */
export const FAR_PAR: Readonly<Record<number, { hp: number; power: number; defense: number }>> = {
  5: { hp: 58, power: 61, defense: 59 },
  6: { hp: 66, power: 68, defense: 76 },
  7: { hp: 75, power: 83, defense: 82 },
  8: { hp: 100, power: 100, defense: 100 },
  // Two steps past the last tier. Nothing gets harder than the second, however far out.
  9: { hp: 125, power: 125, defense: 125 },
  10: { hp: 156, power: 156, defense: 156 },
};

/** How many live out here, and where (POW-M11-03). */
export const FAR_LIFE = {
  /** Percent of chunks with a second spawner beside the first. */
  second: 42,
  /** Percent of spawners that are a small shy thing. */
  shy: 26,
  /** The most of a creature that start a fight at one spawner, by band. Shy ones come in twos. */
  group: { near: 1, nine: 2, ten: 3, shy: 2 },
  /** Percent of the groups past chunk 69 that are as big as they can be; the rest are one fewer. */
  full: 45,
  /** Percent of the Continent's creatures that have a twist, by band; and of those past 105, two. */
  twist: { climb: 22, eight: 34, ten: 56, two: 34 },
  respawn: 900,
  radius: 40,
  /** Tiles a spawner keeps from a landing or a track, one that never starts a fight, and from another. */
  clear: 12,
  calmClear: 4,
  apart: 14,
  /** Tiles in from the edge of the chunk that a spawner stands. */
  inset: 6,
  /** Things to gather in a chunk: at least, and up to this many more. */
  nodes: { least: 2, more: 2 },
  /**
   * Percent of the chests and the dropped packs that are still there: most places have been found before.
   * Packs are dropped more often where it is harder.
   */
  finds: { chest: 45, pack: 45, packFar: 70 },
  /** How much likelier a tier 7 or 8 thing to gather is once the land is tier 8, and past it. */
  rich: { eight: 2, nine: 3, ten: 4 },
} as const;

/** The land warns before it kills (POW-M11-03). */
export const FAR_WARN = {
  /** The first creatures met at each new tier on a trip out that hold their ground first. */
  holders: 2,
  radius: 105,
  warnTicks: 78,
  /** Tiers past where the player is now whose warnings are forgotten, so the next trip has them again. */
  forget: 2,
} as const;

/** What the lands do to whoever walks them (POW-M11-02). */
export const FAR_GROUND = {
  /** How far off somebody in the tall grass is noticed, percent. */
  grassNotice: 45,
  /** Tiles of grass a save remembers as cut, the oldest forgotten first. Each grows back in a day. */
  cutKept: 400,
} as const;

/** The vents of the Warm Ground. Whatever stands on one when it blows is scalded, a creature too. */
export const FAR_VENT = {
  /** In a chunk of it: at least, and up to this many more. */
  least: 1,
  more: 3,
  apart: 7,
  /** Tiles round one that are warm at any time. */
  warm: 3,
  /** Three seconds and a half to a beat, of which the ground swells for one. */
  blow: { radius: 22, telegraph: 30, active: 24, period: 105, damage: 60 },
} as const;

/** The wind of the White Fells. */
export const FAR_WIND = {
  /** Percent of its chunks with a lane. */
  pct: 62,
  /** Tiles along a lane and across it. */
  long: 16,
  wide: 7,
  /** Percent of a lane that has to be open ground. */
  bare: 78,
  /** Chunks on a side over which it blows one way. */
  stretch: 6,
} as const;

/** Where outposts and places lie (POW-M11-04 and 06, design/17, Outposts and Never empty). */
export const FAR_SITES = {
  /** Outposts: one to a cell this many chunks across, moved off its middle by up to `jitter` either way. */
  cell: 22,
  jitter: 7,
  /** Chunks an outpost keeps from the wall round the Continent, and tiles from the shore. */
  fromWall: 2,
  fromShore: 48,
  /** Tiles an outpost and a place keep from an old track they do not belong to. */
  fromTrack: 22,
  /** Chunks across a block that holds one place. */
  block: 3,
  /** One block in each group of this many, across and down, has rooms under it. */
  under: { w: 4, h: 2 },
  /** How far a path runs from a place toward the next one, tiles; how broad, and how it wanders. */
  path: { long: 40, half: 1, stray: 3, scale: 11 },
} as const;

/** What is found in places, by tier (POW-M11-04). It is the goods of the land, and pocket money. */
export const FAR_FINDS = {
  /** Coin in a chest, a pack and the chest at the end of the rooms below: this much for each tier;
   * and in the chest at the end of a trail. */
  coin: { chest: 9, pack: 3, hoard: 34, trail: 260 },
  /** How many of the land's best thing, and of the next. */
  chest: [3, 2],
  hoard: [6, 4],
  pack: [1],
} as const;

/**
 * Where the rooms below lie on the map (POW-M11-04): far south of any land, one place to a group of blocks,
 * so far apart that only one is ever loaded. In chunks: the row the first is in, how far apart they are,
 * and the row from which everything is below ground.
 */
export const FAR_BELOW = { top: 2 ** 20, apart: 8, from: 2 ** 19 } as const;

/** Mending a Waystone out there (POW-M11-06): things of tier 5, all of which grow or lie in that land. */
export const FAR_STONE = {
  mends: [
    { item: 'item.bog_iron_ore', qty: 8 },
    { item: 'item.moonwort', qty: 4 },
  ],
  /** Tiles round a mended one that nothing hostile comes into. */
  ring: 7,
  /** Tiles from its Waystone that an outpost counts as found. */
  found: 9,
  /** Percent of the broken ones that something lives at. */
  kept: 50,
} as const;

/** The six great foes (POW-M11-08). */
export const FAR_FOE = {
  /** Chunks from the Continent their dens lie between: tier 8 and 9. */
  from: 46,
  to: 100,
  /** In-game days until one that was settled is met again, somewhere else. */
  days: 7,
  /** Chunks round a den that hold signs, and percent of them that do. */
  signs: 8,
  signPct: 55,
  /** Tiles round where it lies that it has walked flat. */
  trampled: 9,
  /** Chunks off that a mended Waystone still hears one. */
  heard: 46,
  /** How near is near enough for its other way, px. */
  near: 150,
  /** How far off a song carries to one, px: further than it guards, so there is time to play it out. */
  hears: 260,
  /** Percent of its Health one still has that has only been scratched. Flow swings by itself. */
  scratched: 90,
  /** How long it takes to go, once it has been settled without a fight, ticks. */
  leave: 75,
  /** Ticks nobody has stirred before one that sees only what moves loses them. */
  unseen: 20,
} as const;

/** Bounties on the boards nearest the ways out (POW-M11-08, design/17, Reasons to go). */
export const FAR_BOUNTY = {
  /** The boards that post them, and the way out each measures from until a nearer Waystone is mended. */
  boards: {
    'board.stiltwater': 'peatcut',
    'board.highhearth': 'the_white',
    'board.mirage': 'salt_pan',
  } as Readonly<Record<string, string>>,
  /** One of each a day: chunks from the Continent it is met between. */
  reach: [
    [20, 40],
    [46, 68],
    [72, 118],
  ] as readonly (readonly [number, number])[],
  /** Coin for one, by how hard the land it is met in is. */
  coin: { 5: 180, 6: 220, 7: 280, 8: 380, 9: 520, 10: 700 } as Readonly<Record<number, number>>,
  renown: 2,
  /** Chunks from a mended Waystone within which a bounty is told from it. */
  fromStone: 60,
  /** Tries at a spot that will do. */
  tries: 60,
  /** Steps are told to the nearest this many: it is a rough direction. */
  round: 50,
} as const;

/** A few odd spots (POW-M11-05). */
export const FAR_ODD = {
  /** Chunks across a block that holds one at most, and percent of them that do. */
  block: 24,
  pct: 85,
  tries: 12,
  /** Chunks from the Continent they begin at. */
  from: 44,
  leafOneIn: 3,
  /** Percent of days somebody stops by one, and how near it is looked for, chunks. */
  passPct: 14,
  passReach: 2,
  /** How near somebody has to be to be spoken to, px. */
  heard: 110,
} as const;
