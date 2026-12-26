import type { DayPhase, Weather } from '../balance/time';

/**
 * The tameables: eight in Dawnmeadow (POW-M6-06, design/13 section 5) and 18 in regions 2 to 4
 * (POW-M8-09 part C, design/14 section 8) and six each in Sunken Mire (POW-M9-02), Frostspine
 * (POW-M9-04), the Glass Desert (POW-M9-06) and the Crown (POW-M9-08). Which creature, what it wants, the condition beyond the
 * right food at a calm moment, and what it does as a companion. The conditions are checked in the
 * sim (`sim/taming.ts`). Text is in `strings/taming.ts`.
 */

/** A companion's job. `fight` is a Vanguard or a Striker by `stance`. */
export type CompanionRole = 'fight' | 'carry' | 'gather' | 'ride' | 'sniff';

/** What taming needs beyond the food. */
export type TameCond =
  /** The player has not hurt a creature of this kind today. */
  | { kind: 'notHurtToday' }
  /** Dawn only. */
  | { kind: 'dawn' }
  /** Dusk or night, and the avatar is not sprinting. */
  | { kind: 'duskNotSprinting' }
  /** Below half Health first. */
  | { kind: 'weakened' }
  /** Fog or rain, on the moor. */
  | { kind: 'moorWeather' }
  /** Its mother is not near. */
  | { kind: 'motherAway'; mother: string }
  /** At its burrow at dawn, then fed three times. */
  | { kind: 'burrow' }
  /** Taming 15, clear weather, from a high spot. */
  | { kind: 'highClear' }
  /** Only at these times of day. `why` is the refusal's string key. */
  | { kind: 'phase'; phases: readonly DayPhase[]; why: string }
  /** Only in this weather where the player stands. `why` is the refusal's string key. */
  | { kind: 'weather'; weathers: readonly Weather[]; why: string }
  /** Only while the tide is out. */
  | { kind: 'lowTide' }
  /** A young one at its den (where it was born), with none of its parents' kind near. */
  | { kind: 'den'; mother: string };

export interface TameableDef {
  creature: string;
  /** The favorite food: the item the try spends. */
  food: string;
  cond: TameCond;
  roles: readonly CompanionRole[];
  /** How it fights, if it fights. */
  stance?: 'vanguard' | 'striker';
  /** Rank in Taming it needs, 0 for none. */
  minRank: number;
  /** The node tags a gathering companion lends a hand at (`foraging`, `mining`). */
  gathers?: readonly string[];
  /** A mount: the key into `TAMING.mount`. */
  mount?: true;
  /** A mount that takes a climbing ledge (the goat path's) without the rider's skill check. */
  climbs?: true;
  /** A mount that wades at its full speed (POW-M9-02). */
  wades?: true;
}

export const TAMEABLES: Readonly<Record<string, TameableDef>> = Object.fromEntries(
  (
    [
      {
        creature: 'creature.meadow_hare',
        food: 'item.carrot',
        cond: { kind: 'notHurtToday' },
        roles: ['sniff'],
        minRank: 0,
      },
      {
        creature: 'creature.hedge_sparrow',
        food: 'item.seed_pod',
        cond: { kind: 'dawn' },
        roles: ['sniff'],
        minRank: 0,
      },
      {
        creature: 'creature.fox',
        food: 'item.roast_meat',
        cond: { kind: 'duskNotSprinting' },
        roles: ['sniff', 'fight'],
        stance: 'striker',
        minRank: 0,
      },
      {
        creature: 'creature.downs_ram',
        food: 'item.hay',
        cond: { kind: 'weakened' },
        roles: ['ride', 'carry'],
        mount: true,
        minRank: 0,
      },
      {
        creature: 'creature.moorhound',
        food: 'item.raw_meat',
        cond: { kind: 'moorWeather' },
        roles: ['fight', 'ride'],
        stance: 'vanguard',
        mount: true,
        minRank: 0,
      },
      {
        creature: 'creature.boarlet',
        food: 'item.berry_red',
        cond: { kind: 'motherAway', mother: 'creature.bramble_boar' },
        roles: ['gather'],
        gathers: ['foraging'],
        minRank: 0,
      },
      {
        creature: 'creature.burrow_mole',
        food: 'item.grub',
        cond: { kind: 'burrow' },
        roles: ['gather'],
        gathers: ['mining'],
        minRank: 0,
      },
      {
        creature: 'creature.crag_hawk',
        food: 'item.fish_river',
        cond: { kind: 'highClear' },
        roles: ['fight'],
        stance: 'striker',
        minRank: 15,
      },
      // ---- Whisperwood (tier 2). Taming is a signature skill here, so these start the climb.
      {
        creature: 'creature.moss_deer',
        food: 'item.moss_cake',
        // The White Fawn secret asks for deer fed on days no deer was hurt: the same rule.
        cond: { kind: 'notHurtToday' },
        roles: ['ride', 'carry'],
        mount: true,
        minRank: 15,
      },
      {
        creature: 'creature.root_weasel',
        food: 'item.grub',
        cond: { kind: 'duskNotSprinting' },
        roles: ['sniff', 'fight'],
        stance: 'striker',
        minRank: 10,
      },
      {
        creature: 'creature.nutcache_squirrel',
        food: 'item.seed_pod',
        cond: { kind: 'dawn' },
        roles: ['gather', 'sniff'],
        gathers: ['foraging'],
        minRank: 10,
      },
      {
        creature: 'creature.mire_toad',
        food: 'item.grub',
        cond: { kind: 'weather', weathers: ['rain', 'fog'], why: 'notWet' },
        roles: ['gather'],
        gathers: ['fishing'],
        minRank: 10,
      },
      {
        creature: 'creature.hollow_owl',
        food: 'item.raw_meat',
        cond: { kind: 'phase', phases: ['night'], why: 'notNight' },
        roles: ['fight', 'sniff'],
        stance: 'striker',
        minRank: 20,
      },
      {
        creature: 'creature.willow_wisp',
        food: 'item.glowcap',
        cond: { kind: 'weather', weathers: ['fog'], why: 'notFog' },
        roles: ['sniff'],
        minRank: 25,
      },
      {
        creature: 'creature.barkback_beetle',
        food: 'item.pine_resin',
        cond: { kind: 'weakened' },
        roles: ['carry', 'fight'],
        stance: 'vanguard',
        minRank: 15,
      },
      {
        creature: 'creature.fog_wolf_pup',
        food: 'item.raw_meat',
        cond: { kind: 'den', mother: 'creature.fog_wolf' },
        roles: ['fight', 'sniff'],
        stance: 'vanguard',
        minRank: 20,
      },
      // ---- Saltreach (tier 3).
      {
        creature: 'creature.shore_otter',
        food: 'item.fish_shrimp',
        cond: { kind: 'lowTide' },
        roles: ['gather', 'sniff'],
        gathers: ['fishing'],
        minRank: 20,
      },
      {
        creature: 'creature.cliff_goat',
        food: 'item.kale',
        cond: { kind: 'notHurtToday' },
        roles: ['ride', 'carry'],
        mount: true,
        climbs: true,
        minRank: 25,
      },
      {
        creature: 'creature.storm_petrel',
        food: 'item.fish_sardine',
        cond: { kind: 'weather', weathers: ['rain', 'storm'], why: 'notStorm' },
        roles: ['fight'],
        stance: 'striker',
        minRank: 25,
      },
      {
        creature: 'creature.shellback_tortoise',
        food: 'item.cabbage',
        cond: { kind: 'dawn' },
        roles: ['carry', 'fight'],
        stance: 'vanguard',
        minRank: 20,
      },
      {
        creature: 'creature.saltwisp',
        food: 'item.salt',
        cond: { kind: 'phase', phases: ['dusk', 'night'], why: 'notDusk' },
        roles: ['sniff'],
        minRank: 30,
      },
      // ---- Ironvale (tier 4).
      {
        creature: 'creature.hill_pony',
        food: 'item.barley',
        cond: { kind: 'notHurtToday' },
        roles: ['ride', 'carry'],
        mount: true,
        minRank: 30,
      },
      {
        creature: 'creature.ore_hound',
        food: 'item.raw_meat',
        cond: { kind: 'weakened' },
        roles: ['gather', 'fight'],
        gathers: ['mining'],
        stance: 'vanguard',
        minRank: 30,
      },
      {
        creature: 'creature.fell_ibex',
        food: 'item.frostroot',
        cond: { kind: 'weather', weathers: ['clear'], why: 'notClear' },
        roles: ['ride'],
        mount: true,
        minRank: 35,
      },
      {
        creature: 'creature.glowworm_grub',
        food: 'item.glowcap',
        cond: { kind: 'notHurtToday' },
        roles: ['sniff'],
        minRank: 30,
      },
      {
        creature: 'creature.furnace_toad',
        food: 'item.ember_coal',
        cond: { kind: 'weakened' },
        roles: ['fight'],
        stance: 'striker',
        minRank: 35,
      },
      // Sunken Mire (POW-M9-02, regions/05 section 9).
      {
        creature: 'creature.reedbuck',
        food: 'item.cattail_root',
        cond: { kind: 'notHurtToday' },
        roles: ['sniff'],
        minRank: 35,
      },
      {
        creature: 'creature.fen_ox',
        food: 'item.hay',
        cond: { kind: 'phase', phases: ['day'], why: 'notDay' },
        roles: ['ride', 'carry'],
        mount: true,
        wades: true,
        minRank: 45,
      },
      {
        creature: 'creature.stilt_crane',
        food: 'item.fish_loach',
        cond: { kind: 'dawn' },
        roles: ['gather'],
        gathers: ['foraging'],
        minRank: 40,
      },
      {
        creature: 'creature.snapback',
        food: 'item.fish_mudfish',
        cond: { kind: 'weakened' },
        roles: ['fight'],
        stance: 'vanguard',
        minRank: 40,
      },
      {
        creature: 'creature.candlefly',
        food: 'item.cloudberry',
        cond: { kind: 'phase', phases: ['night'], why: 'notNight' },
        roles: ['sniff'],
        minRank: 35,
      },
      {
        creature: 'creature.mire_hound',
        food: 'item.peat_smoked_eel',
        cond: { kind: 'weakened' },
        roles: ['fight', 'sniff'],
        stance: 'striker',
        minRank: 45,
      },
      // Frostspine (POW-M9-04, regions/06 section 9). The Woolback keeps its rider warm (`FROST.cold`).
      {
        creature: 'creature.woolback',
        food: 'item.hay',
        cond: { kind: 'phase', phases: ['day'], why: 'notDay' },
        roles: ['ride', 'carry'],
        mount: true,
        minRank: 55,
      },
      {
        creature: 'creature.snow_hare',
        food: 'item.frostberry',
        cond: { kind: 'dawn' },
        roles: ['sniff'],
        minRank: 45,
      },
      {
        creature: 'creature.pine_marten',
        food: 'item.egg',
        cond: { kind: 'notHurtToday' },
        roles: ['gather'],
        gathers: ['foraging'],
        minRank: 50,
      },
      {
        creature: 'creature.frost_fox',
        food: 'item.fish_snow_smelt',
        cond: { kind: 'phase', phases: ['night'], why: 'notNight' },
        roles: ['fight', 'sniff'],
        stance: 'striker',
        minRank: 50,
      },
      {
        creature: 'creature.snow_ape',
        food: 'item.snowcap_buns',
        cond: { kind: 'weakened' },
        roles: ['fight'],
        stance: 'vanguard',
        minRank: 55,
      },
      {
        creature: 'creature.ice_moth',
        food: 'item.spark_dust',
        cond: { kind: 'phase', phases: ['night'], why: 'notNight' },
        roles: ['sniff'],
        minRank: 45,
      },
      // The Glass Desert (POW-M9-06, regions/07 section 9). The camel keeps the sun off its rider
      // (`DESERT.sun.mount`), and sand does not slow it.
      {
        creature: 'creature.saltback_camel',
        food: 'item.dune_date',
        cond: { kind: 'phase', phases: ['day'], why: 'notDay' },
        roles: ['ride', 'carry'],
        mount: true,
        minRank: 60,
      },
      {
        creature: 'creature.dune_hopper',
        food: 'item.cactus_fig',
        cond: { kind: 'dawn' },
        roles: ['sniff'],
        minRank: 55,
      },
      {
        creature: 'creature.fennec',
        food: 'item.fish_pan_pupfish',
        cond: { kind: 'phase', phases: ['night'], why: 'notNight' },
        roles: ['sniff', 'gather'],
        gathers: ['foraging'],
        minRank: 55,
      },
      {
        creature: 'creature.sand_skink',
        food: 'item.egg',
        cond: { kind: 'notHurtToday' },
        roles: ['fight'],
        stance: 'striker',
        minRank: 55,
      },
      {
        creature: 'creature.mirrorfly',
        food: 'item.night_bloom',
        cond: { kind: 'phase', phases: ['dusk', 'night'], why: 'notNight' },
        roles: ['sniff'],
        minRank: 55,
      },
      {
        creature: 'creature.sunray_lizard',
        food: 'item.barb_skewers',
        cond: { kind: 'weakened' },
        roles: ['fight'],
        stance: 'vanguard',
        minRank: 60,
      },
      // The Crown (POW-M9-08, regions/08 "Creatures"). The Skimmer leaps two tiles of open air with its
      // rider (`CROWN.drift.skimmer`).
      {
        creature: 'creature.skimmer',
        food: 'item.fish_gilt_minnow',
        cond: { kind: 'notHurtToday' },
        roles: ['ride', 'sniff'],
        mount: true,
        minRank: 65,
      },
      {
        creature: 'creature.thunder_elk',
        food: 'item.cloudcress',
        cond: { kind: 'weather', weathers: ['storm', 'rain'], why: 'notStorm' },
        roles: ['ride', 'carry'],
        mount: true,
        minRank: 65,
      },
      {
        creature: 'creature.gilt_pheasant',
        food: 'item.sky_pear',
        cond: { kind: 'dawn' },
        roles: ['sniff'],
        minRank: 60,
      },
      {
        creature: 'creature.cloudling',
        food: 'item.pear_cordial',
        cond: { kind: 'weather', weathers: ['fog'], why: 'notFog' },
        roles: ['gather'],
        gathers: ['foraging'],
        minRank: 60,
      },
      {
        creature: 'creature.lantern_owl',
        food: 'item.fish_lamp_eel',
        cond: { kind: 'phase', phases: ['night'], why: 'notNight' },
        roles: ['sniff', 'fight'],
        stance: 'striker',
        minRank: 65,
      },
      {
        creature: 'creature.topiary_stag',
        food: 'item.cloudflax',
        cond: { kind: 'weakened' },
        roles: ['fight'],
        stance: 'vanguard',
        minRank: 70,
      },
      // The Undercroft's one (POW-M9-09). It knows where every lamp is, lit or not.
      {
        creature: 'creature.cellar_cat',
        food: 'item.fish_carp',
        cond: { kind: 'notHurtToday' },
        roles: ['sniff'],
        minRank: 25,
      },
    ] satisfies TameableDef[]
  ).map((d) => [d.creature, d]),
);

/** Names a tamed creature starts with, by pick. The player can rename it. */
export const COMPANION_NAMES = [
  'Pip',
  'Burr',
  'Tansy',
  'Moss',
  'Clover',
  'Rook',
  'Nettle',
  'Bramble',
  'Sorrel',
  'Dunnock',
  'Fennel',
  'Thistle',
] as const;
