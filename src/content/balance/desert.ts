/**
 * The Glass Desert's sun, shade, storms and sand (POW-M9-06, regions/07 "Rules of the desert"). It fills
 * the same gauge Frostspine's cold does (`FROST.cold`), so full, half and what they take are there.
 * Times are minutes of the 48 minute day unless a name says otherwise, and distances are tiles.
 */
export const DESERT = {
  sun: {
    /** Points a second at noon by ground: the dunes, the salt and the canyons, the glass. */
    exposure: { a: 11, b: 16, c: 23 },
    /** The sun is up from `from` to `to`; at either end it has this share of its noon strength. */
    from: 4,
    to: 34,
    lowPct: 40,
    /** What the sky does to it, percent. */
    sky: { heat: 145, fog: 55, sandstorm: 70, rain: 0, clear: 100 } as Readonly<
      Record<string, number>
    >,
    /** After dark the sand gives back all it had: points a second of cold, by the same ground. */
    night: { a: 8, b: 10, c: 12 },
    /** Points a second each worn piece keeps off by day. The silk set or a shade cloak covers the dunes. */
    worn: {
      'item.cloak_shade': 9,
      'item.paper_parasol': 2,
      'item.hood_sunweave': 3,
      'item.robe_sunweave': 5,
      'item.skirt_sunweave': 3,
      'item.cap_viper': 2,
      'item.jerkin_viper': 3,
      'item.chaps_viper': 2,
      'item.robe_silk': 2,
      'item.hood_silk': 1,
      'item.skirt_silk': 1,
    } as Readonly<Record<string, number>>,
    /** Points a second a rider's camel keeps off: it is a long way up from the sand. */
    mount: { 'creature.saltback_camel': 5 } as Readonly<Record<string, number>>,
    /** What a drink from a water skin or a well gives back, and how many drinks a skin holds. */
    drink: 500,
    skinDrinks: 4,
  },
  shade: {
    /** How far east or west a shadow falls for each tile of height, at sunrise and sunset. */
    long: 2.4,
    /** How far north it falls, always: the sun stands in the south. */
    north: 0.55,
    /** No shadow is looked for from higher than this. */
    maxHeight: 8,
  },
  storm: {
    /** A dry day brings a sandstorm this often, percent. */
    chancePct: 38,
    from: 8,
    to: 40,
    minutes: 4,
    /** The wall of dust shows on the horizon this long before it. */
    warnMinutes: 2,
    /** The camel bell, in the bag, rings this long before it. */
    charmMinutes: 6,
    /** Sub-pixels a tick it moves whoever is out in it: about a sixth of a walk, to the west. */
    push: 100,
  },
  /** Walking, percent of the usual, in soft sand. A camel does not mind it. */
  duneWalk: 88,
  /** How much farther everything hears somebody running on glass, percent. */
  glassNotice: 220,
  /** How near a mirage lets anybody come before it is gone, and where it starts to go. */
  mirage: { gone: 3, fades: 6 },
  /** The dungeons' own rules (POW-M9-07). */
  rooms: {
    /** How long arms stay wet from the trough in the Salt Maze. */
    wetTicks: 30 * 20,
    /** Every so many ticks a burning beam takes this much of maximum Health, from you or a creature. */
    beam: { every: 15, heroPct: 4, creaturePct: 7, bossPct: 1 },
    /** Points a second the sun does in a room with no roof, and in front of a furnace. */
    sun: 95,
    furnace: 60,
  },
  /** What the ways that are not roads ask: the ford an ox and a dry day, the long glide Gale and wind. */
  ways: {
    ford: { mount: 'creature.fen_ox', taming: 50 },
    glide: { gale: 50 },
  },
} as const;
