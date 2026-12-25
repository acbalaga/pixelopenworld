/**
 * Frostspine's cold, climbing, sleds and blizzards (POW-M9-04, regions/06-frostspine section 3).
 * Times are sim ticks at 30 Hz unless a name says otherwise, and distances are tiles or percents.
 */
export const FROST = {
  cold: {
    /** The gauge when it is full. Exposure is points a second, so 10 a second fills it in two minutes. */
    full: 1200,
    /** Ticks between two steps of the gauge. */
    every: 15,
    /** Points a second by how high the ground is: the pasture and pines, the middle ground, the heights. */
    exposure: { a: 10, b: 16, c: 24 },
    night: 6,
    /** While it snows, in a blizzard too. A blizzard then doubles the whole. */
    snow: 6,
    wet: 8,
    blizzardPct: 200,
    /** What a warm place gives back, points a second. */
    warm: 160,
    /** Points a second each worn piece keeps off. A full set covers the lower slopes on a clear day. */
    worn: {
      'item.hood_snowfelt': 3,
      'item.guest_scarf': 2,
      'item.robe_snowfelt': 5,
      'item.skirt_snowfelt': 3,
      'item.cap_rime': 2,
      'item.jerkin_rime': 3,
      'item.chaps_rime': 2,
      'item.helm_froststeel': 1,
      'item.cuirass_froststeel': 2,
      'item.greaves_froststeel': 1,
    } as Readonly<Record<string, number>>,
    /** Points a second while the effect runs: Cold Blood, and a warming tonic just drunk. */
    coldBlood: 6,
    tonic: { keeps: 10, ticks: 30 * 180, gives: 500 },
    /** Points a second a rider's woolly mount keeps off. */
    mount: { 'creature.woolback': 6 } as Readonly<Record<string, number>>,
    /** What a cooked dish gives back at once, and a hand warmer, which then needs time to heat again. */
    dish: 240,
    handWarmer: { gives: 600, restTicks: 30 * 240 },
    /** From half full Stamina comes back at this share, percent. */
    half: 600,
    staPct: 50,
    /** Full: Health lost every `drainEvery` ticks, percent of full Health. Fifty seconds to find a fire. */
    drainEvery: 30,
    drainPct: 2,
    /** The Gentle cold setting: how fast it fills, percent. */
    gentlePct: 50,
  },
  climb: {
    /** Speed on a wall, percent of walk, by Athletics points, and seconds a full bar lasts on it. */
    table: [
      { points: 0, speedPct: 38, barSeconds: 6 },
      { points: 25, speedPct: 44, barSeconds: 9 },
      { points: 50, speedPct: 52, barSeconds: 14 },
      { points: 75, speedPct: 60, barSeconds: 20 },
      { points: 100, speedPct: 68, barSeconds: 28 },
    ],
    /** Holding still on the wall takes this share of the climbing drain, percent. */
    stillPct: 50,
    /** Tiles climbed for each award of Athletics, and the award. */
    tilesPerXp: 6,
    xpPerAward: 6,
    /** The longest stretch of wall between two ledges, tiles: a new climber's bar covers it. */
    maxStretch: 10,
    /** Stamina left after a slip, so the next breath starts at once. */
    slipStamina: 100,
  },
  /** Walking, percent of the usual: through deep snow, and up a run's packed slope. A Woolback minds neither. */
  walk: { deepSnow: 80, uphill: 40 },
  sled: {
    /** Sub-pixels a tick: the run's speed, how fast it builds, and how hard the sled steers. */
    top: 1280,
    accel: 24,
    steer: 640,
    steerAccel: 90,
    /** Off the packed snow it slows by this a tick, and stops being a ride under `min`. */
    drag: 60,
    min: 160,
    /** A rock: ticks sat in the snow before it goes again. */
    spillTicks: 24,
    /** Tiles walked back is no way to earn: Athletics for a run finished, once an in-game day each. */
    xp: 60,
  },
  /** The dungeons' own rules (POW-M9-05, section 8). */
  slide: {
    /** Sub-pixels a tick on slick ice, and how fast a slide finds the middle of its lane. */
    speed: 1024,
    center: 192,
  },
  flame: {
    /** How near a gate made for the flame has to be, px, and points a second a carried flame keeps off. */
    gatePx: 30,
    keeps: 10,
  },
  /** A fire in a room, lit by hand: ticks a brazier in the Whitemane's hall burns. */
  brazierTicks: 30 * 150,
  vigil: {
    /** Minutes into the night by which all five have to burn, and ticks one may lie dark. */
    startMinutes: 1.5,
    graceTicks: 30 * 20,
    /** How near whoever keeps it has to stay, px. */
    roomPx: 420,
  },
  blizzard: {
    /** A snow day brings a blizzard this often, percent. */
    chancePct: 60,
    /** Minutes of the day it may start in (dawn is 0 to 4), and how long it blows. */
    from: 10,
    to: 36,
    minutes: 5,
    /** The bell rings this long before: one in-game hour. */
    warnMinutes: 2,
    /** The tenth bell, in the bag, rings this long before it. */
    charmMinutes: 6,
  },
} as const;

/** The Summit Club's wall of times: a clean ride's ticks a row and to get going, and the members' spread over it. */
export const SUMMIT_WALL = { ticksPerRow: 3.2, pushOff: 27, best: 1.03, spread: 0.6 } as const;
