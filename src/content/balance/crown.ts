/**
 * The Crown's numbers (POW-M9-08, regions/08-the-crown): the drift, falls, storms, the harder ways in,
 * and the camp. The owner set what a fall costs on December 25, 2026: a tenth of Health, and it can't
 * kill you.
 */
export const CROWN = {
  drift: {
    /** What a fall costs, percent of full Health. Never the last point of it. */
    fallPct: 10,
    /** The dancing shoes, worn: the share of a fall that is left. */
    shoes: { item: 'item.dancing_shoes', pct: 50 },
    /** Ticks of leaning on the edge of the land before you go over it on purpose. */
    pushTicks: 15,
    /** How far a step reaches over open air, tiles, and with feather boots on or on a Skimmer. */
    step: 1,
    leap: 2,
    /** Spare reach, px: a step that starts a little back from the edge still lands. */
    slack: 10,
    /** Ticks nobody stands on nothing for longer than. */
    airTicks: 24,
    /** Ticks of the fall itself, before the streets come up. */
    fallTicks: 26,
    boots: 'item.boots_feather',
    skimmer: 'creature.skimmer',
    /** The stone caller: how far off a stone hears it (tiles), its rest, and how fast a called one flies. */
    caller: { hears: 40, restTicks: 60 * 30, speed: 7 },
    /** The stones run on their own clock and take the world's again when it is this far off, in ticks. */
    resync: 60,
  },
  /** A storm: a strike somewhere near this often, what draws it, and what it does to whoever it finds. */
  storm: {
    everyTicks: 7 * 30,
    chancePct: 70,
    /** Something tall within this many tiles takes the strike. */
    draws: 9,
    /** Ticks the ground shows where it is coming down, and how near is too near, px. */
    warnTicks: 34,
    radius: 22,
    hurtPct: 14,
    dazeTicks: 24,
    /** In the bag, it drinks a strike that was meant for whoever carries it. */
    jar: 'item.weather_jar',
  },
  /** What the harder ways in ask for: skill and points. */
  ways: {
    climb: { skill: 'skill.athletics', points: 65 },
    read: { skill: 'skill.deciphering', points: 60 },
    rope: { skill: 'skill.athletics', points: 60 },
    tunnel: { skill: 'skill.delving', points: 60 },
    soar: { skill: 'skill.gale', points: 60 },
    /** Either opens the iron door, once and for good, from the Crown's side. */
    iron: [
      { skill: 'skill.tinkering', points: 60 },
      { skill: 'skill.heavy_arms', points: 65 },
    ],
  },
} as const;

/** The journal flag of the Cold Forge, once it burns. It never goes out. */
export const FORGE_FLAG = 'crown:forge_lit';
/** The journal flag of the iron door, once somebody has turned its handle. */
export const IRON_DOOR_FLAG = 'crown:iron_door';
