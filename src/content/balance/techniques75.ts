/**
 * The rank 75 techniques (POW-M9-10B, design/16 section 5). Ticks at 30 a second, distances px,
 * costs in tenths of a point of Stamina or Focus.
 */
export const T75 = {
  /** Thousand Cuts: Stamina a cut, and how near a foe must be for the next one to come. */
  thousand: { perCut: 70, reachPx: 44, maxTicks: 600 },
  /** Hold the Line: how long the point stays planted, and what a charge takes on top. */
  hold: { ticks: 75, mult: 180, chargePct: 200, stagger: 40 },
  /** Arrowfall: the circle, how long it falls, how often it hits, and the arrows it takes. */
  arrowfall: { radius: 40, ticks: 90, every: 15, arrows: 6, mult: 95, ahead: 90 },
  /** Open Hand: how near the foe must be, how far it flies, what it hits on the way. */
  openHand: { reachPx: 30, findPx: 96, straightPx: 48, mult: 220, stagger: 30, dazedTicks: 45 },
  /** Gatehouse: how far ahead the wall stands, how wide it reaches, for how long. */
  gatehouse: { ahead: 18, radius: 34, ticks: 120 },
  /** Afterimage: how long small foes go for the double, from how far, and how often it comes. */
  afterimage: { ticks: 45, radius: 110, restTicks: 120 },
  /** Falling Star: how long it takes to land, its circle, and the fire it leaves. */
  star: { fallTicks: 36, radius: 44, ahead: 72, mult: 430, stagger: 40, knock: 12, fireTicks: 120 },
  /** Spring Tide: how far out the water is thrown onto fires and what stands about. */
  tide: { radius: 84 },
  /** Skystep: how far a leap goes, the ones it may fall short to, leaps in a row, the time between. */
  skystep: { px: [64, 48, 32], iframes: 10, leaps: 3, windowTicks: 45 },
  /** Standing Stones: how far out they rise, how long they stand, and the burst. */
  stones: { out: 24, ticks: 240, radius: 40, mult: 170, stagger: 40, knock: 16 },
  /** Second Breath: how long it holds, and who near the caster has it too. */
  breath: { ticks: 300, radius: 110 },
  /** Borrowed Shadow: how long it fights, and its Health and power beside the living creature's. */
  shadow: { ticks: 600, hpPct: 60, powerPct: 80, fightPx: 140 },
  /** Vanish: how long the hiding lasts. */
  vanish: { ticks: 180 },
  /** The Whole Room: the lift, how long, how much longer for each Traveler who joins in. */
  room: {
    ticks: 450,
    perTraveler: 90,
    maxTravelers: 5,
    radius: 110,
    staRegenPct: 60,
    focRegenPct: 60,
    critPct: 6,
  },

  // ---- Everything else ----
  /** Deep Ring: how long the ring holds, and how far the veins answer. */
  deepRing: { ticks: 1800, radius: 280 },
  /** Second Bloom, in percent. */
  secondBloomPct: 20,
  /** Good Name: hearts an animal comes with. */
  goodNameHearts: 2,
  /** Nothing Wasted: a plank comes back, in percent. */
  nothingWastedPct: 25,
  /** Lined: points a second one piece you made keeps off, of cold or of heat. */
  linedKeeps: 0.25,
  /** House Dish: how long its meal lasts beside another. */
  houseDishPct: 200,
  /** Two in One: the share of a potion's own strength the second one has. */
  twoInOnePct: 50,
  /** Third Rune: the lowest tier of gear that takes a third. */
  thirdRuneTier: 5,
  /** First Name: friendship points with a keeper, and how much the opening gives, in percent. */
  firstName: { hearts: 2, pct: 5 },
  /** Well Led: Health at which a member falls back, and at which they come forward again. */
  wellLed: { backPct: 25, forwardPct: 50, standOffPx: 72 },
  /** Nothing Out There: how fast weather fills the gauge, in percent. */
  weatherPct: 67,
  /** No Ledge Needed: Stamina a rest on the holds gives back, in percent of the bar. */
  wallRestPct: 60,
  /** Old Hand: tiles from which an inscription is read in passing. */
  oldHandTiles: 4,
} as const;
